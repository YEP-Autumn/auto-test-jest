#!/usr/bin/env node
/**
 * 测试用例设计门禁。
 *
 * 目标：把诊断报告中“能静态判定”的设计问题变成可回归的检查，
 * 防止新增用例继续出现假通过、无 checker、零断言负向等问题。
 *
 * 用法：
 *   node script/check-test-design.js                 # 检查，存在新增违规时退出码 1
 *   node script/check-test-design.js --write-allowlist  # 把当前违规写入允许清单
 *
 * 规则：
 *   1. feature/misc/examples 下禁止 .only；
 *   2. afterAll 中调用 destroy() 必须有 testHelper 空值保护；
 *   3. traffic/ 必须有 addPktChecker；
 *   4. expected_count: 0 必须同一个 test() 内存在正向 baseline（>0 / GreaterThan / Between）；
 *   5. neg/ 不能只匹配 /Invalid input/，至少要有残留检查或具体错误原因。
 *
 * 已有违规记录在 config/test-design-allowlist.json；修复后应从清单删除，
 * 清单中的条目不再违规时会提示“已过期”，避免长期挂着不处理。
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const TEST_DIR = path.join(ROOT, "test");
const DOCS_ROOT = path.join(ROOT, "docs", "test-cases", "feature");
const ALLOWLIST_FILE = path.join(
  ROOT,
  "config",
  "test-design-allowlist.json",
);

const args = process.argv.slice(2);
const WRITE_ALLOWLIST = args.includes("--write-allowlist");
const KNOWN = new Set(["--write-allowlist", "--help", "-h"]);
const unknown = args.filter((a) => a.startsWith("-") && !KNOWN.has(a));
if (unknown.length > 0) {
  console.error(`未知参数：${unknown.join(" ")}`);
  process.exit(2);
}

function walk(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && entry.name.endsWith(".test.ts")) out.push(full);
  }
}

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

function readAllowlist() {
  if (!fs.existsSync(ALLOWLIST_FILE)) return {};
  return JSON.parse(fs.readFileSync(ALLOWLIST_FILE, "utf8"));
}

const files = [];
walk(TEST_DIR, files);
files.sort();

const violations = {
  only: [],
  afterAllGuard: [],
  trafficWithoutChecker: [],
  expectedZeroWithoutPositive: [],
  negInvalidOnly: [],
  docIdMismatch: [],
  docTitleMismatch: [],
};
const warnings = [];

for (const file of files) {
  const name = rel(file);
  const text = fs.readFileSync(file, "utf8");

  // test/demo.test.ts 是 jest.config.cjs 的演示入口，允许保留 only。
  if (
    name !== "test/demo.test.ts" &&
    /\b(?:test|it|describe)\.(?:only|concurrent\.only)\s*\(/.test(text)
  ) {
    violations.only.push(name);
  }

  for (const match of text.matchAll(
    /afterAll\(async \(\) => \{([\s\S]*?)\}\);/g,
  )) {
    const body = match[1];
    if (
      body.includes("destroy()") &&
      !body.includes("if (testHelper)") &&
      !body.includes("testHelper?.destroy")
    ) {
      violations.afterAllGuard.push(name);
      break;
    }
  }

  /**
   * 纯 skip 文件不执行，不纳入 traffic/neg/baseline 的设计债统计；
   * 但仍保留 afterAll 保护检查（skip 文件的 afterAll 也可能被调用）。
   */
  const skippedOnly =
    /^\s*(?:test|it)\.skip\s*\(/m.test(text) &&
    !/^\s*(?:test|it)(?:\.(?:failing|each|concurrent))?\s*\(/m.test(text);
  if (skippedOnly) continue;

  /**
   * traffic 类型允许两种判据：
   *   1) addPktChecker：报文级 checker；
   *   2) design:counter-baseline：发送前后计数器增量（用于上送 CPU、DDoS 拦截等无转发报文场景）；
   *   3) clear counters + Transmitted unicast 解析：清零后读取增量（MPLS 负载分担场景）。
   */
  const hasCounterBaseline =
    text.includes("design:counter-baseline") ||
    (text.includes("clear counters") &&
      text.includes("Transmitted") &&
      text.includes("unicast"));
  if (
    name.includes("/traffic/") &&
    !text.includes("addPktChecker") &&
    !hasCounterBaseline
  ) {
    violations.trafficWithoutChecker.push(name);
  }

  /**
   * expected_count: 0 必须与正向 baseline 在同一个 test() 内。
   *
   * 只检查整个文件会漏掉“文件里另一个用例有正向 baseline、当前 drop 用例仍然
   * 空捕获也通过”的情况；这里按顶层 test()/it() 分块检查。skip 用例不执行，
   * 不纳入该规则。
   */
  const testStarts = [
    ...text.matchAll(
      /^(?:test|it)(?:\.(?:skip|failing|each|concurrent))?\s*\(/gm,
    ),
  ].map((m) => m.index);
  testStarts.push(text.length);
  for (let i = 0; i < testStarts.length - 1; i += 1) {
    const block = text.slice(testStarts[i], testStarts[i + 1]);
    if (!/expected_count\s*:\s*0\b/.test(block)) continue;
    if (/^(?:test|it)\.skip\s*\(/.test(block)) continue;

    const hasPositiveBaseline =
      /expected_count\s*:\s*(?:[1-9]\d*|GreaterThan\s*\(|Between\s*\()/.test(
        block,
      ) || /expected_count\s*:\s*EqualTo\s*\(\s*[1-9]/.test(block);
    if (!hasPositiveBaseline) {
      violations.expectedZeroWithoutPositive.push(name);
      break;
    }
  }

  if (
    name.includes("/neg/") &&
    /\/Invalid input\//.test(text) &&
    !/(?:show\s|CleanConfig|safeExec\(\s*["`]no |not found|Incomplete|Ambiguous|already|conflict|超出|拒绝|不匹配)/.test(
      text,
    )
  ) {
    violations.negInvalidOnly.push(name);
  }

  if (name.startsWith("test/feature/") && /test\.failing\s*\(/.test(text)) {
    const blocks = [
      ...text.matchAll(
        /test\.failing\s*\(\s*["`][\s\S]*?=>\s*\{([\s\S]*?)\n\s*\},?\s*\);/g,
      ),
    ];
    const swallowsSetup = blocks.some((m) =>
      /testHelper\.|ExecConfig|ReadyCheck|addPkt|startTest/.test(m[1]),
    );
    if (swallowsSetup || blocks.length === 0) {
      warnings.push(
        `${name} -> test.failing 包住了 setup/连接/流量步骤；请只包住已测量的性能断言`,
      );
    }
  }
}

/**
 * 文档用例编号必须与文件名前缀一致（允许 0010.1 这种同一脚本多子用例）。
 * 报告指出 500+ 文档的编号与文件名不一致，这里把它变成门禁。
 */
function walkDocs(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkDocs(full, out);
    else if (entry.isFile() && entry.name.endsWith(".md") && entry.name !== "README.md") {
      out.push(full);
    }
  }
}
const docs = [];
walkDocs(DOCS_ROOT, docs);
for (const file of docs) {
  const name = rel(file);
  const num = path.basename(file).split("-")[0];
  const text = fs.readFileSync(file, "utf8");
  const m = text.match(/用例编号[：:]\s*`?([0-9A-Za-z_.-]+)/);
  if (m && !m[1].startsWith(num)) {
    violations.docIdMismatch.push(name);
  }

  const scriptRel = path
    .relative(DOCS_ROOT, file)
    .replace(/\.md$/, ".test.ts");
  const scriptFile = path.join(ROOT, "test", "feature", scriptRel);
  if (fs.existsSync(scriptFile)) {
    const scriptText = fs.readFileSync(scriptFile, "utf8");
    const h1 = text.match(/^# (.+)$/m);
    const testTitle = scriptText.match(
      /^\s*(?:test|it)(?:\.skip|\.failing)?\s*\(\s*["`](.+?)["`]/m,
    );
    const testCount = (
      scriptText.match(
        /^\s*(?:test|it)(?:\.(?:skip|failing|each|concurrent))?\s*\(/gm,
      ) || []
    ).length;
    if (
      h1 &&
      testTitle &&
      h1[1].trim() !== testTitle[1].trim() &&
      testCount === 1
    ) {
      // 多子用例脚本允许使用组标题；单用例脚本才要求标题与 test() 一致。
      violations.docTitleMismatch.push(name);
    }
  }
}

const allowlist = readAllowlist();

if (WRITE_ALLOWLIST) {
  const out = {};
  for (const [rule, list] of Object.entries(violations)) {
    if (list.length > 0) out[rule] = list;
  }
  fs.writeFileSync(ALLOWLIST_FILE, `${JSON.stringify(out, null, 2)}\n`);
  console.log(
    `[check-test-design] 已写入允许清单 ${rel(ALLOWLIST_FILE)}（${Object.values(out).reduce((n, l) => n + l.length, 0)} 条）`,
  );
  process.exit(0);
}

const errors = [];
const expired = [];

for (const [rule, list] of Object.entries(violations)) {
  const allowed = new Set(allowlist[rule] || []);
  const current = new Set(list);
  for (const item of list) {
    if (!allowed.has(item)) {
      errors.push(`[${rule}] ${item}`);
    }
  }
  for (const item of allowed) {
    if (!current.has(item)) expired.push(`[${rule}] ${item}`);
  }
}

if (warnings.length > 0) {
  console.warn(`[check-test-design] 提示 ${warnings.length} 项：`);
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (expired.length > 0) {
  console.error(
    `[check-test-design] 允许清单已过期 ${expired.length} 项（对应问题已修复，请从 config/test-design-allowlist.json 删除）：`,
  );
  for (const e of expired) console.error(`  - ${e}`);
}

if (errors.length > 0) {
  console.error(`[check-test-design] 新增设计违规 ${errors.length} 项：`);
  for (const e of errors) console.error(`  - ${e}`);
}

if (errors.length > 0 || expired.length > 0) {
  process.exit(1);
}

const allowedCount = Object.values(allowlist).reduce(
  (n, list) => n + list.length,
  0,
);
console.log(
  `[check-test-design] 通过：${files.length} 个测试文件，${allowedCount} 条历史违规已在允许清单中。`,
);
