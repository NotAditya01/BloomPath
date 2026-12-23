import assert from "node:assert/strict";
import { test } from "node:test";
import { FieldValue } from "firebase-admin/firestore";
import { onUserCreated } from "../lib/index.js";
import {
  buildStreakPayload,
  buildUserProfilePayload,
  initializeUserDocuments,
} from "../lib/triggers/onUserCreated.js";

function createFakeFirestore(initialDocs = {}) {
  const store = new Map(Object.entries(initialDocs));

  const makeRef = (path) => ({
    path,
    collection(subcollection) {
      return {
        doc(id) {
          return makeRef(`${path}/${subcollection}/${id}`);
        },
      };
    },
  });

  return {
    store,
    collection(name) {
      return {
        doc(id) {
          return makeRef(`${name}/${id}`);
        },
      };
    },
    async runTransaction(callback) {
      const tx = {
        async get(ref) {
          return {
            exists: store.has(ref.path),
            data: () => store.get(ref.path),
          };
        },
        set(ref, data) {
          store.set(ref.path, data);
        },
      };
      return callback(tx);
    },
  };
}

test("buildUserProfilePayload sets expected defaults and handles missing profile fields", () => {
  const fixedDate = new Date("2026-12-23T18:45:00.000Z");

  const fullProfile = buildUserProfilePayload(
    {
      uid: "user-1",
      displayName: "Sameer",
      email: "sameer@example.com",
    },
    fixedDate,
  );

  assert.deepEqual(fullProfile, {
    displayName: "Sameer",
    email: "sameer@example.com",
    dailyGenerationsCount: 0,
    dailyAdaptationsCount: 0,
    lastQuotaResetDate: "2026-12-23",
    hasCompletedOnboarding: false,
    createdAt: FieldValue.serverTimestamp(),
  });

  const minimalProfile = buildUserProfilePayload({ uid: "user-2" }, fixedDate);
  assert.equal(minimalProfile.displayName, "");
  assert.equal(minimalProfile.email, null);
  assert.equal(minimalProfile.hasCompletedOnboarding, false);
  assert.equal(minimalProfile.lastQuotaResetDate, "2026-12-23");
});

test("buildStreakPayload returns zeroed streak counters", () => {
  assert.deepEqual(buildStreakPayload(), {
    currentStreak: 0,
    longestStreak: 0,
    dailyCompletionCounts: {},
  });
});

test("initializeUserDocuments creates user profile and streak doc on first signup", async () => {
  const db = createFakeFirestore();
  const fixedDate = new Date("2026-12-23T10:00:00.000Z");

  const initialized = await initializeUserDocuments(
    { uid: "alice", displayName: "Alice", email: "alice@example.com" },
    db,
    fixedDate,
  );

  assert.equal(initialized, true);
  assert.deepEqual(db.store.get("users/alice"), {
    displayName: "Alice",
    email: "alice@example.com",
    dailyGenerationsCount: 0,
    dailyAdaptationsCount: 0,
    lastQuotaResetDate: "2026-12-23",
    hasCompletedOnboarding: false,
    createdAt: FieldValue.serverTimestamp(),
  });
  assert.deepEqual(db.store.get("users/alice/streaks/current"), {
    currentStreak: 0,
    longestStreak: 0,
    dailyCompletionCounts: {},
  });
});

test("initializeUserDocuments does not overwrite existing documents on retry", async () => {
  const existingProfile = {
    displayName: "Alice",
    email: "alice@example.com",
    dailyGenerationsCount: 3,
    dailyAdaptationsCount: 1,
    lastQuotaResetDate: "2026-12-22",
    hasCompletedOnboarding: true,
    createdAt: "existing-timestamp",
  };
  const existingStreak = {
    currentStreak: 4,
    longestStreak: 7,
    dailyCompletionCounts: { "2026-12-22": 2 },
  };
  const db = createFakeFirestore({
    "users/alice": existingProfile,
    "users/alice/streaks/current": existingStreak,
  });

  await initializeUserDocuments(
    { uid: "alice", displayName: "New Name", email: "new@example.com" },
    db,
  );

  assert.deepEqual(db.store.get("users/alice"), existingProfile);
  assert.deepEqual(db.store.get("users/alice/streaks/current"), existingStreak);
});

test("initializeUserDocuments skips cleanly when uid is missing", async () => {
  const db = createFakeFirestore();
  const initialized = await initializeUserDocuments({ uid: "" }, db);

  assert.equal(initialized, false);
  assert.equal(db.store.size, 0);
});

test("onUserCreated is exported from the functions entrypoint", () => {
  assert.equal(typeof onUserCreated, "function");
});
