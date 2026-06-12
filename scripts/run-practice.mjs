#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const topicDirs = {
  basics: "01-basics",
  functions: "02-functions",
  objects: "03-objects",
  oop: "04-oop",
  generics: "05-generics",
  modules: "06-modules",
  advanced: "07-advanced",
  async: "08-async",
  decorators: "09-decorators",
  node: "10-nodejs-examples",
};

const rootDir = process.cwd();
const srcDir = path.join(rootDir, "src");
const tsxLoader = "tsx";

function collectTsFiles(dir) {
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        return collectTsFiles(fullPath);
      }

      if (!entry.isFile()) {
        return [];
      }

      if (!entry.name.endsWith(".ts")) {
        return [];
      }

      return [fullPath];
    });
}

function runFile(filePath) {
  const relative = path.relative(rootDir, filePath);
  console.log(`\n>>> Running ${relative}`);

  const result = spawnSync(process.execPath, ["--import", tsxLoader, filePath], {
    stdio: "inherit",
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function runTopic(topicName) {
  const topicDir = topicDirs[topicName];
  if (!topicDir) {
    console.error(`Unknown topic: ${topicName}`);
    console.error(`Available topics: ${Object.keys(topicDirs).join(", ")}`);
    process.exit(1);
  }

  const dir = path.join(srcDir, topicDir);
  const files = collectTsFiles(dir);

  if (files.length === 0) {
    console.log(`No TypeScript files found in ${path.relative(rootDir, dir)}`);
    return;
  }

  files.forEach(runFile);
}

function runAllTopics() {
  Object.keys(topicDirs).forEach(runTopic);
}

if (!fs.existsSync(path.join(rootDir, "node_modules", "tsx"))) {
  console.error("tsx package not found. Run: npm install");
  process.exit(1);
}

const [mode, arg] = process.argv.slice(2);

if (mode === "all") {
  runAllTopics();
  process.exit(0);
}

if (mode === "topic") {
  if (!arg) {
    console.error("Usage: node scripts/run-practice.mjs topic <topic-name>");
    process.exit(1);
  }

  runTopic(arg);
  process.exit(0);
}

console.error("Usage:");
console.error("  npm run all");
console.error("  npm run <topic>   (e.g. npm run basics)");
console.error("  npm run file -- src/01-basics/01-types.ts");
process.exit(1);
