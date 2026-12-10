#!/usr/bin/env node
/**
 * 校验 test/ 目录下的目录与文件命名是否符合《测试用例命名规范》
 * （见 docs/spec/naming-convention.md）。
 *
 * 用法：
 *   node script/check-test-names.js
 *
 * 设计原则：命名规范是推荐与最佳实践，脚本只强校验关键规则：
 *   1. test/ 下只允许 feature/、misc/、examples/；
 *   2. 一级特性目录 NN-UPPER_SNAKE；
 *   3. feature 下各级子目录 NN-lower_snake[_type]；
 *   4. 用例文件名 NNNN-<模块>[-<子功能>].test.ts，且以顶层模块名开头；
 *   5. misc 目录/文件命名。
 *
 * 层级深度、类型变体基号、空目录只作为提示（warning），不影响退出码。
 * 违规时打印明细并以退出码 1 结束，可直接接入 CI / pre-commit。
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const TEST_DIR = path.join(ROOT, "test");

// 推荐的最大层级：feature/<NN-MODULE>/<NN-UG-section>/<NN-子模块>
// 采用类型子目录布局时允许第四层 <type>/（func/cli/neg/spec/perf/traffic）。
const RECOMMENDED_MAX_DEPTH = 4;

// 顶层特性目录：NN-UPPER_SNAKE
const RE_FEATURE_DIR = /^\d{2}-[A-Z][A-Z0-9_]*$/;
// 二级及以下子目录：NN-lower_snake（可带 _cli / _neg / _spec / _perf 等类型后缀）
const RE_SUBFEATURE_DIR = /^\d{2}-[a-z0-9]+(_[a-z0-9]+)*$/;
// 类型子目录布局：叶子目录下的固定类型目录
const TYPE_DIRS = new Set(["func", "cli", "neg", "spec", "perf", "traffic"]);
const TYPE_DIR_SUFFIX = {
  func: "_FUN.test.ts",
  cli: "_CLI.test.ts",
  neg: "_NEG.test.ts",
  spec: "_SPEC.test.ts",
  perf: "_PERF.test.ts",
  traffic: "_TRAFFIC.test.ts",
};
// misc 目录：小写单词（可含连字符）或纯数字缺陷号
const RE_MISC_DIR = /^(\d+|[a-z0-9]+(-[a-z0-9]+)*)$/;
// feature 用例文件：NNNN-MODULE[-SUBJECT].test.ts
const RE_FEATURE_FILE = /^(\d{4})-([A-Z][A-Z0-9_-]*)\.test\.ts$/;
// misc 用例文件：可带 NNNN- 前缀，词由 _ 或 - 连接
const RE_MISC_FILE = /^(\d{4}-)?[A-Za-z0-9]+([_-][A-Za-z0-9]+)*\.test\.ts$/;
// 根级用例文件
const RE_ROOT_FILE = /^[a-z0-9_-]+\.test\.ts$/;

const violations = [];
const warnings = [];
function bad(target, reason) {
  violations.push(`${path.relative(ROOT, target)}  ->  ${reason}`);
}
function warn(target, reason) {
  warnings.push(`${path.relative(ROOT, target)}  ->  ${reason}`);
}

function listDirs(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
}
function listTestFiles(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".test.ts"))
    .map((e) => e.name);
}

// ---- test/ 根 ----
for (const name of listDirs(TEST_DIR)) {
  if (!["feature", "misc", "examples"].includes(name)) {
    bad(
      path.join(TEST_DIR, name),
      "test/ 下只允许 feature/、misc/、examples/ 三类目录",
    );
  }
}
for (const name of listTestFiles(TEST_DIR)) {
  if (!RE_ROOT_FILE.test(name)) bad(path.join(TEST_DIR, name), "根级用例文件名不合法");
}

// ---- test/feature ----
const featureDir = path.join(TEST_DIR, "feature");
if (fs.existsSync(featureDir)) {
  for (const feature of listDirs(featureDir)) {
    const featurePath = path.join(featureDir, feature);
    if (!RE_FEATURE_DIR.test(feature)) {
      bad(featurePath, "一级特性目录应为 NN-UPPER_SNAKE");
      continue;
    }
    const featureToken = feature.replace(/^\d+-/, ""); // 05-IP_ROUTE -> IP_ROUTE
    validateFeatureTree(featurePath, featureToken, 1);
  }
}

function validateFeatureTree(dir, featureToken, depth, inTypeDir = false) {
  const childNames = listDirs(dir);
  const directFiles = listTestFiles(dir);

  // 特性用例必须放在固定类型子目录
  if (!inTypeDir && directFiles.length > 0) {
    bad(dir, "特性用例必须放在 func/cli/neg/spec/perf/traffic 类型子目录");
  }

  // 当前目录直属用例：NNNN-<模块>[-<子功能>].test.ts
  for (const file of directFiles) {
    const m = file.match(RE_FEATURE_FILE);
    if (!m) bad(path.join(dir, file), "用例文件应为 NNNN-MODULE[-SUBJECT].test.ts");
    else if (m[2] !== featureToken && !m[2].startsWith(`${featureToken}-`))
      bad(
        path.join(dir, file),
        `文件后缀应以特性名 ${featureToken} 开头（如 ${featureToken}-OSPF_LFA）`,
      );
  }

  // 子目录：NN-lower_snake；所有特性用例固定放在类型子目录
  for (const name of childNames) {
    const p = path.join(dir, name);
    if (/_(cli|neg|spec|perf)$/.test(name)) {
      bad(p, "不再使用 _cli/_neg/_spec/_perf 后缀目录，请改用类型子目录");
      continue;
    }
    if (TYPE_DIRS.has(name)) {
      const nested = listDirs(p);
      if (nested.length > 0) {
        warn(p, `类型子目录 ${name}/ 下不应再创建子目录`);
      }
      validateFeatureTree(p, featureToken, depth + 1, true);

      const files = listTestFiles(p);
      const suffix = TYPE_DIR_SUFFIX[name];
      for (const file of files) {
        if (!file.endsWith(suffix)) {
          bad(p, `类型子目录 ${name}/ 下文件应以 ${suffix} 结尾`);
        }
      }
      const numbers = files
        .map((file) => Number(file.slice(0, 4)))
        .filter((n) => Number.isInteger(n))
        .sort((a, b) => a - b);
      const expected = numbers.map((_, index) => (index + 1) * 10);
      if (numbers.join(",") !== expected.join(",")) {
        bad(p, `类型子目录 ${name}/ 内序号应从 0010 开始按 10 递增`);
      }
      continue;
    }
    if (!RE_SUBFEATURE_DIR.test(name)) {
      bad(p, "子目录应为 NN-lower_snake[_type] 或类型目录 func/cli/neg/spec/perf/traffic");
      continue;
    }
    if (depth >= RECOMMENDED_MAX_DEPTH) {
      warn(p, `目录层级超过建议上限 ${RECOMMENDED_MAX_DEPTH}，确认是否确有分组必要`);
    }
    validateFeatureTree(p, featureToken, depth + 1);
  }
}

// ---- test/misc ----
const miscDir = path.join(TEST_DIR, "misc");
if (fs.existsSync(miscDir)) {
  const walkMisc = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!RE_MISC_DIR.test(entry.name)) bad(p, "misc 目录命名应为小写单词或缺陷号");
        walkMisc(p);
      } else if (entry.name.endsWith(".test.ts")) {
        if (!RE_MISC_FILE.test(entry.name)) bad(p, "misc 用例文件名不合法");
      }
    }
  };
  walkMisc(miscDir);
}

// ---- 空目录（.gitkeep 视为占位，仅提示） ----
const walkDirs = (dir) => {
  for (const name of listDirs(dir)) {
    const p = path.join(dir, name);
    if (fs.readdirSync(p).length === 0) warn(p, "空目录，建议补用例或添加 .gitkeep 占位");
    walkDirs(p);
  }
};
walkDirs(TEST_DIR);

// ---- 输出 ----
if (warnings.length > 0) {
  console.warn(`[check-test-names] ${warnings.length} 处提示：`);
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (violations.length > 0) {
  console.error(`[check-test-names] 发现 ${violations.length} 处命名违规：`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log("[check-test-names] 命名检查通过。");
