#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const args = process.argv.slice(2);
const options = {
  targetRoot: process.env.CODEX_HOME
    ? path.join(process.env.CODEX_HOME, "skills")
    : path.join(os.homedir(), ".codex", "skills"),
  force: false,
};

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];

  if (arg === "--force") {
    options.force = true;
    continue;
  }

  if (arg === "--target") {
    const value = args[i + 1];
    if (!value) {
      exitWithUsage("--target 需要一个目录参数。");
    }
    options.targetRoot = path.resolve(value);
    i += 1;
    continue;
  }

  if (arg === "--help" || arg === "-h") {
    printUsage();
    process.exit(0);
  }

  exitWithUsage(`未知参数: ${arg}`);
}

const repoRoot = path.resolve(__dirname, "..");
const sourceDir = path.join(repoRoot, "codex-harness");
const destinationDir = path.join(options.targetRoot, "codex-harness");

if (!fs.existsSync(sourceDir)) {
  console.error(`未找到技能目录: ${sourceDir}`);
  process.exit(1);
}

fs.mkdirSync(options.targetRoot, { recursive: true });

if (fs.existsSync(destinationDir)) {
  if (!options.force) {
    console.error(
      [
        `目标目录已存在: ${destinationDir}`,
        "如果你要覆盖安装，请追加 --force。",
      ].join("\n"),
    );
    process.exit(1);
  }

  fs.rmSync(destinationDir, { recursive: true, force: true });
}

copyDirectory(sourceDir, destinationDir);

console.log("Codex Harness 安装完成。");
console.log(`安装位置: ${destinationDir}`);
console.log("");
console.log("建议下一步：");
console.log("1. 在 Codex 中确认 skills 目录已被加载");
console.log("2. 在复杂任务开始时触发 codex-harness");
console.log("3. 对于 L2 / L3 任务，在项目根目录建立 .planning/");

function copyDirectory(from, to) {
  fs.mkdirSync(to, { recursive: true });

  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const sourcePath = path.join(from, entry.name);
    const destinationPath = path.join(to, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
      continue;
    }

    if (entry.isSymbolicLink()) {
      const linkTarget = fs.readlinkSync(sourcePath);
      fs.symlinkSync(linkTarget, destinationPath);
      continue;
    }

    fs.copyFileSync(sourcePath, destinationPath);
  }
}

function printUsage() {
  console.log("用法: codex-harness [--target <skills目录>] [--force]");
  console.log("");
  console.log("默认安装到:");
  console.log("  $CODEX_HOME/skills");
  console.log("或");
  console.log("  ~/.codex/skills");
}

function exitWithUsage(message) {
  console.error(message);
  console.error("");
  printUsage();
  process.exit(1);
}
