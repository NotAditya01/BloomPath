import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { roadmapSchema } from "../lib/schemas/roadmapSchema.js";
import { taskSchema } from "../lib/schemas/taskSchema.js";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, "..", "..", "..");
const validatorPath = path.join(repoRoot, "scripts", "validate-templates.js");
const jsonSchemaPath = path.join(repoRoot, "schemas", "roadmap.schema.json");

const sampleTask = {
  taskId: "t-1",
  title: "Morning stretch",
  description: "Light shoulder and neck rolls.",
  durationMinutes: 5,
  frequency: "daily",
  dayOfWeek: ["Mon", "Wed", "Fri"],
  equipmentNeeded: [],
};

const sampleRoadmap = {
  id: "sample_stretch",
  title: "Sample Stretch Plan",
  category: "wellness",
  description: "Short daily stretch routine.",
  targetAudience: "Beginners",
  estimatedDurationWeeks: 2,
  safetyDisclaimer: "General wellness guidance only, not medical advice.",
  milestones: [
    {
      weekNumber: 1,
      title: "First week done",
      rewardBadge: "Starter",
    },
  ],
  phases: [
    {
      phaseNumber: 1,
      title: "Warm up",
      weeks: "1-2",
      tasks: [sampleTask],
    },
  ],
};

test("taskSchema accepts valid tasks including legacy id and safetyNotes aliases", () => {
  assert.equal(taskSchema.safeParse(sampleTask).success, true);

  const aliasTask = {
    id: "legacy-1",
    title: "Screen break",
    durationMinutes: 1,
    safetyNotes: "Look at something far away.",
  };
  assert.equal(taskSchema.safeParse(aliasTask).success, true);
});

test("taskSchema rejects missing id, bad day names, negative duration, and unknown keys", () => {
  const missingId = { title: "No id here" };
  assert.equal(taskSchema.safeParse(missingId).success, false);

  const badDay = { ...sampleTask, dayOfWeek: ["Monday"] };
  assert.equal(taskSchema.safeParse(badDay).success, false);

  const negativeDuration = { ...sampleTask, durationMinutes: -5 };
  assert.equal(taskSchema.safeParse(negativeDuration).success, false);

  const unknownField = { ...sampleTask, surprise: true };
  assert.equal(taskSchema.safeParse(unknownField).success, false);
});

test("roadmapSchema accepts valid roadmap and legacy milestone week alias", () => {
  assert.equal(roadmapSchema.safeParse(sampleRoadmap).success, true);

  const aliasRoadmap = {
    ...sampleRoadmap,
    milestones: [{ week: 1, goal: "Finish week 1" }],
  };
  assert.equal(roadmapSchema.safeParse(aliasRoadmap).success, true);
});

test("roadmapSchema rejects invalid category, missing safetyDisclaimer, and empty phases", () => {
  assert.equal(
    roadmapSchema.safeParse({ ...sampleRoadmap, category: "unknown" }).success,
    false,
  );
  const withoutDisclaimer = { ...sampleRoadmap };
  delete withoutDisclaimer.safetyDisclaimer;
  assert.equal(roadmapSchema.safeParse(withoutDisclaimer).success, false);
  assert.equal(
    roadmapSchema.safeParse({ ...sampleRoadmap, phases: [] }).success,
    false,
  );
});

test("schemas/roadmap.schema.json is valid Draft 2020-12 JSON Schema", () => {
  const schema = JSON.parse(fs.readFileSync(jsonSchemaPath, "utf8"));
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.ok(schema.required.includes("safetyDisclaimer"));
  assert.ok(schema.$defs.task);
  assert.ok(schema.$defs.phase);
  assert.ok(schema.$defs.milestone);
});

test("validate-templates.js passes on all 22 real templates", () => {
  const run = spawnSync(execPath, [validatorPath], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  assert.equal(run.status, 0, run.stderr || run.stdout);
  assert.match(run.stdout, /Validated 22 templates: 22 passed, 0 failed\./);
});

test("validate-templates.js fails cleanly on malformed and invalid JSON", (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bloompath-val-"));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  fs.writeFileSync(path.join(tmpDir, "broken.json"), "{ not json", "utf8");
  fs.writeFileSync(
    path.join(tmpDir, "missing-fields.json"),
    JSON.stringify({ id: "bad", title: "Bad" }),
    "utf8",
  );

  const run = spawnSync(execPath, [validatorPath, "--dir", tmpDir], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /FAIL broken\.json: invalid JSON/);
  assert.match(run.stderr, /FAIL missing-fields\.json:/);
  assert.match(run.stderr, /category/);

  const missingArg = spawnSync(execPath, [validatorPath, "--dir"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  assert.notEqual(missingArg.status, 0);
  assert.match(missingArg.stderr, /Missing path after --dir/);
});
