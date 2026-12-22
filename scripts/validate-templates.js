#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const compiledSchemaPath = path.join(
  repoRoot,
  "backend",
  "functions",
  "lib",
  "schemas",
  "roadmapSchema.js",
);
const jsonSchemaPath = path.join(repoRoot, "schemas", "roadmap.schema.json");

function parseTargetDir(argv) {
  const dirFlagIndex = argv.indexOf("--dir");
  if (dirFlagIndex !== -1) {
    const value = argv[dirFlagIndex + 1];
    if (!value || value.startsWith("-")) {
      console.error("Missing path after --dir.");
      process.exit(1);
    }
    return path.resolve(value);
  }
  return path.join(repoRoot, "content", "templates");
}

function loadRoadmapSchema() {
  if (!fs.existsSync(compiledSchemaPath)) {
    console.error(
      "Missing compiled schema at backend/functions/lib/schemas/roadmapSchema.js.\n" +
        "Run `npm run build` inside backend/functions/ first.",
    );
    process.exit(1);
  }
  return require(compiledSchemaPath).roadmapSchema;
}

function checkJsonSchemaFile() {
  try {
    const raw = fs.readFileSync(jsonSchemaPath, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.properties) {
      console.error("schemas/roadmap.schema.json is missing expected properties.");
      process.exit(1);
    }
  } catch (err) {
    console.error(`Failed to read schemas/roadmap.schema.json: ${err.message}`);
    process.exit(1);
  }
}

function formatIssue(issue) {
  const loc = issue.path.length > 0 ? issue.path.join(".") : "<root>";
  return `  - ${loc}: ${issue.message}`;
}

function main() {
  const targetDir = parseTargetDir(process.argv.slice(2));
  if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
    console.error(`Template directory not found: ${targetDir}`);
    process.exit(1);
  }

  checkJsonSchemaFile();
  const roadmapSchema = loadRoadmapSchema();

  const files = fs
    .readdirSync(targetDir)
    .filter((name) => name.endsWith(".json"))
    .sort();

  if (files.length === 0) {
    console.error(`No .json templates found in ${targetDir}`);
    process.exit(1);
  }

  let failed = 0;
  for (const name of files) {
    const filePath = path.join(targetDir, name);
    let data;
    try {
      data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (err) {
      failed += 1;
      console.error(`FAIL ${name}: invalid JSON (${err.message})`);
      continue;
    }

    const result = roadmapSchema.safeParse(data);
    if (!result.success) {
      failed += 1;
      console.error(`FAIL ${name}:`);
      for (const issue of result.error.issues) {
        console.error(formatIssue(issue));
      }
      continue;
    }

    console.log(`PASS ${name}`);
  }

  const passed = files.length - failed;
  console.log(`\nValidated ${files.length} templates: ${passed} passed, ${failed} failed.`);
  if (failed > 0) {
    process.exit(1);
  }
}

main();
