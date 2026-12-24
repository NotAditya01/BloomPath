import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { env } from "node:process";
import { after, before, beforeEach, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, "..", "..", "..");
const rulesPath = path.join(repoRoot, "firestore.rules");

function parseEmulatorHost() {
  const raw = env.FIRESTORE_EMULATOR_HOST?.trim();
  if (!raw) {
    return { host: "127.0.0.1", port: 8080 };
  }
  const lastColon = raw.lastIndexOf(":");
  const host = lastColon > 0 ? raw.slice(0, lastColon) : raw;
  const port = lastColon > 0 ? Number(raw.slice(lastColon + 1)) : 8080;
  if (!host || !Number.isInteger(port) || port <= 0) {
    throw new Error(`Invalid FIRESTORE_EMULATOR_HOST: ${raw}`);
  }
  return { host, port };
}

function isEmulatorReachable(host, port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    const finish = (reachable) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(reachable);
    };
    socket.setTimeout(300);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
  });
}

async function assertPermissionDenied(promise) {
  const error = await assertFails(promise);
  assert.match(String(error?.code ?? error?.message ?? error), /permission[-_]denied/i);
}

const { host, port } = parseEmulatorHost();
const emulatorRunning = await isEmulatorReachable(host, port);

describe(
  "Firestore security rules",
  {
    skip: emulatorRunning
      ? false
      : "Firestore emulator is not running (run `npm run test:rules`)",
  },
  () => {
    let testEnv;

    before(async () => {
      testEnv = await initializeTestEnvironment({
        projectId: "demo-bloompath",
        firestore: {
          host,
          port,
          rules: fs.readFileSync(rulesPath, "utf8"),
        },
      });
    });

    beforeEach(async () => {
      await testEnv.clearFirestore();
      await testEnv.withSecurityRulesDisabled(async (context) => {
        const db = context.firestore();
        await db.collection("users").doc("alice").set({
          displayName: "Alice",
          hasCompletedOnboarding: false,
        });
        await db
          .collection("users")
          .doc("alice")
          .collection("streaks")
          .doc("current")
          .set({
            currentStreak: 2,
            longestStreak: 5,
          });
        await db.collection("templates").doc("sleep-reset").set({
          title: "Sleep Reset",
          category: "sleep",
        });
        await db.collection("usage_logs").doc("log-1").set({
          uid: "alice",
          action: "generate",
        });
      });
    });

    after(async () => {
      await testEnv?.cleanup();
    });

    test("unauthenticated clients are denied on users, templates, and usage_logs", async () => {
      const db = testEnv.unauthenticatedContext().firestore();

      await assertPermissionDenied(db.collection("users").doc("alice").get());
      await assertPermissionDenied(
        db.collection("users").doc("alice").set({ displayName: "Anon" }),
      );
      await assertPermissionDenied(
        db
          .collection("users")
          .doc("alice")
          .collection("streaks")
          .doc("current")
          .get(),
      );
      await assertPermissionDenied(
        db.collection("templates").doc("sleep-reset").get(),
      );
      await assertPermissionDenied(
        db.collection("usage_logs").doc("log-1").get(),
      );
    });

    test("users can read and write their own profile and subcollections", async () => {
      const db = testEnv.authenticatedContext("alice").firestore();

      await assertSucceeds(db.collection("users").doc("alice").get());
      await assertSucceeds(
        db
          .collection("users")
          .doc("alice")
          .set({ hasCompletedOnboarding: true }, { merge: true }),
      );
      await assertSucceeds(
        db
          .collection("users")
          .doc("alice")
          .collection("streaks")
          .doc("current")
          .get(),
      );
      await assertSucceeds(
        db
          .collection("users")
          .doc("alice")
          .collection("streaks")
          .doc("current")
          .set({ currentStreak: 3 }, { merge: true }),
      );
      await assertSucceeds(
        db
          .collection("users")
          .doc("alice")
          .collection("roadmaps")
          .doc("plan-1")
          .set({ title: "Morning Stretch" }),
      );
    });

    test("cross-user reads and writes fail with PERMISSION_DENIED", async () => {
      const bobDb = testEnv.authenticatedContext("bob").firestore();

      await assertPermissionDenied(bobDb.collection("users").get());
      await assertPermissionDenied(
        bobDb.collection("users").doc("alice").get(),
      );
      await assertPermissionDenied(
        bobDb.collection("users").doc("alice").set({ displayName: "Hijacked" }),
      );
      await assertPermissionDenied(
        bobDb.collection("users").doc("alice").delete(),
      );
      await assertPermissionDenied(
        bobDb
          .collection("users")
          .doc("alice")
          .collection("streaks")
          .doc("current")
          .get(),
      );
      await assertPermissionDenied(
        bobDb
          .collection("users")
          .doc("alice")
          .collection("streaks")
          .doc("current")
          .set({ currentStreak: 999 }),
      );
      await assertPermissionDenied(
        bobDb
          .collection("users")
          .doc("alice")
          .collection("roadmaps")
          .doc("plan-1")
          .set({ title: "Injected" }),
      );
    });

    test("templates allow authenticated read-only access and deny client writes", async () => {
      const bobDb = testEnv.authenticatedContext("bob").firestore();

      await assertSucceeds(bobDb.collection("templates").get());
      await assertSucceeds(
        bobDb.collection("templates").doc("sleep-reset").get(),
      );
      await assertPermissionDenied(
        bobDb.collection("templates").doc("sleep-reset").set({ title: "Edit" }),
      );
      await assertPermissionDenied(
        bobDb.collection("templates").doc("new-tpl").set({ title: "New" }),
      );
      await assertPermissionDenied(
        bobDb.collection("templates").doc("sleep-reset").delete(),
      );
    });

    test("usage_logs deny all authenticated client reads and writes", async () => {
      const aliceDb = testEnv.authenticatedContext("alice").firestore();

      await assertPermissionDenied(
        aliceDb.collection("usage_logs").doc("log-1").get(),
      );
      await assertPermissionDenied(
        aliceDb.collection("usage_logs").doc("log-2").set({ uid: "alice" }),
      );
      await assertPermissionDenied(
        aliceDb.collection("usage_logs").doc("log-1").delete(),
      );
    });
  },
);
