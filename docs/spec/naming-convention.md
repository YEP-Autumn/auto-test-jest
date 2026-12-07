# 测试用例命名规范

本文约定 `test/` 目录下目录与文件的命名规则。目标：

- 从路径即可定位特性、子特性和用例序号；
- 便于 Jest 按路径组织套件（`config/jest.<profile>-<suite>.config.cjs`，范围由 glob 驱动）；
- 便于 CI 脚本自动校验，保持命名风格一致。

校验脚本：[`script/check-test-names.js`](../../script/check-test-names.js)

```shell
node script/check-test-names.js   # 或 npm run check:test-names
```

## 1. 目录结构

```
test/
├── demo.test.ts                          # 根级示例（允许）
├── feature/                              # 特性用例
│   └── <NN-MODULE>/                      # 一级：UG 章节（如 05-IP_ROUTE）
│       ├── <NN-section>/                 # 二级：UG 小节（如 07-bgp）
│       │   ├── <NNNN>-<MODULE>.test.ts   #   小节直属用例（无子功能时）
│       │   ├── <NN-sub_function>/        #   三级：子功能（如 01-bgp_multiple_instance）
│       │   │   └── <NNNN>-<MODULE>-<SUBJECT>.test.ts
│       │   └── <NN-sub_function>_<type>/ #   三级：同一子功能的类型变体（如 _cli）
│       │       └── <NNNN>-<MODULE>-<SUBJECT>.test.ts
│       └── <NN-section>_<type>/          # 小节无子功能时的类型变体（如 03-ospf_cli）
│           └── <NNNN>-<MODULE>.test.ts
├── misc/                                 # 非特性用例
│   ├── bugfix/<缺陷号>/                  # 缺陷回归
│   └── stack/<模块>/                     # 其它归类
└── examples/                # 教程示例
    └── example-NNNN[-subject].test.ts    # 可独立运行的教程
```

约束：

- `test/` 下仅允许 `feature/`、`misc/`、`examples/` 三类目录（外加根级 `demo.test.ts`）。
- `feature/` **建议最多三层**：模块 → UG 小节 → 子功能；脚本对更深层级给出提示，不中断校验。
- **容器目录仅用于分组**：包含子目录的目录（如 `07-bgp/`）承担分组职责，用例放置在叶子目录。
- **类型后缀添加在叶子目录上**：`_cli` / `_neg` / `_spec` / `_perf` 与其功能主体同级、共用基号（见 §3）。
- 空目录建议用 `.gitkeep` 占位（`.gitignore` 已放行）；脚本给出提示，不中断校验。

## 2. 命名规则

| 对象 | 规则 | 正则 | 示例 |
|---|---|---|---|
| 一级特性目录 | `NN-UPPER_SNAKE` | `^\d{2}-[A-Z][A-Z0-9_]*$` | `03-ETHERNET`、`19-MPLS` |
| 二级小节目录 | `NN-lower_snake[_type]` | `^\d{2}-[a-z0-9]+(_[a-z0-9]+)*$` | `07-bgp`、`03-ospf_cli` |
| 三级子功能目录 | `NN-lower_snake[_type]` | 同上 | `01-bgp_multiple_instance`、`05-mpls_bpdu_ac_spec` |
| misc 目录 | 小写单词（可连字符）或缺陷号 | `^(\d+\|[a-z0-9]+(-[a-z0-9]+)*)$` | `bugfix`、`class-map`、`3162` |
| feature 用例文件 | `NNNN-<模块>[-<子功能>].test.ts` | `^(\d{4})-([A-Z][A-Z0-9_-]*)\.test\.ts$` | `0010-IP_ROUTE-OSPF_LFA.test.ts` |
| bugfix 用例文件 | `bug_<缺陷号>[_<序号>].test.ts` | — | `bug_3162_1.test.ts` |
| misc 其它用例文件 | `[NNNN-]lower/hyphen.test.ts` | `^(\d{4}-)?[A-Za-z0-9]+([_-][A-Za-z0-9]+)*\.test\.ts$` | `0010-STACK_STANDBY_SYNC_ACL.test.ts` |
| 教程示例文件 | `example-NNNN[-subject].test.ts` | `^example-\d{4}(-[a-z0-9-]+)?\.test\.ts$` | `example-0001.test.ts`、`example-0003.test.ts` |

要点：

1. **序号为 4 位、步长 10**：`0010`、`0020`…；插入用例可用区间补号（如 `0051`），同目录内唯一即可，允许留空档。
2. **文件名 = `NNNN-<模块>[-<子功能>]`**，使用 `-` 分隔，`.` 不作为分隔符：
   - ✅ `test/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE.test.ts`
   - ✅ `test/feature/19-MPLS/02-mpls/05-mpls_bpdu_ac/0010-MPLS-BPDU_AC.test.ts`（子功能名与模块重名时去掉模块前缀）
   - ❌ `.../0010-BGP-Multiple-Instance.test.ts`（大小写/分隔符不规范）
   - 模块名保证可读，子功能名让日志与报告能脱离路径看懂。
3. **编号沿用《XXX 配置指导》**：一级模块号 = UG 章号（`02`…`20`），二级小节目号 = UG 小节号（如 `5.7` → `07-bgp`）；三级子功能在小节内重新从 `01` 编号。
4. 一级模块的 **19 个有效章节**与全部二级子模块以 [`config/test-module-map.json`](../../config/test-module-map.json) 为唯一事实来源，目录由 `script/scaffold-test-modules.js` 生成。
5. **类型后缀添加在叶子目录上**：功能 / 仅 CLI / 规格等类型通过后缀区分，层级由“模块 → 小节 → 子功能”决定；详见 §3。
6. **功能大类分段编号**：叶子目录内可按功能类型划分编号段，例如 `0010~0099` 基础、`0100~0199` 快速倒换；段内按 10 递增，新增用例优先放入对应段并顺延。具体分段表写入该模块的 README，同一被测对象的 `_cli` 等类型变体沿用同一分段规则。
7. **流量用例文件后缀**：脚本使用 `StreamPort` 做流量发送或抓包校验时，文件名加 `_TRAFFIC` 后缀，文档同名，例如 `0110-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts`。判定依据为脚本出现 `addPktSender(` 或 `startCapture(`；仅在注释中出现 `StreamPort` 不加后缀。

## 3. 子特性类型后缀（功能 / 仅 CLI / 规格 …）

同一被测对象通常包含多种测试类型：流量验证功能、CLI 回显校验、规格/容量测试、反向异常测试等。
「类型」与「被测对象」是**正交**的两个维度，由同一叶子目录的后缀区分，控制目录层级规模。因此约定：

- **被测对象**由叶子目录（二级小节或三级子功能）名的主体表达；
- **类型**由主体之后的**后缀**表达，后缀取自下表固定词表。

| 后缀 | 含义 | 是否发送流量 |
|---|---|---|
| （无） | 功能 / 行为验证 | 是 |
| `_TRAFFIC` | 文件级标记：脚本含 `StreamPort` 流量发送或抓包校验 | 是 |
| `_cli` | 仅 CLI：下发配置并校验回显 / 返回值 | 否 |
| `_neg` | 反向 / 异常用例 | 视情况 |
| `_spec` | 规格 / 容量 / 边界 | 视情况 |
| `_perf` | 性能 | 视情况 |

约定：

1. **同一子特性的各类型变体共用同一个基号**，在目录列表中相邻，便于识别同一被测对象的不同测试类型：

   ```
   19-MPLS/02-mpls/
   ├── 05-mpls_bpdu_ac/        # 功能（流量发送）
   ├── 05-mpls_bpdu_ac_cli/    # 仅 CLI（同基号 05）
   └── 05-mpls_bpdu_ac_spec/   # 规格（同基号 05）
   ```

2. 后缀取自上表词表；需要新增类型时，先在本文登记。
3. 类型后缀用于**按类型批量筛选**。CI / Jest 可通过 glob（如 `**/*_cli/**/*.test.ts`）或独立 config 一次筛出。
4. **同一被测对象的类型变体建议共用基号**，用于目录排序时保持相邻；脚本不强制校验这一点。

## 4. 用例标题

`test()` / `it()` 的标题是报告中的可读信息，应遵循以下规则：

- **标题必须非空**；`test("", ...)` 不符合规范。
- 使用中文陈述句，建议格式：`被测对象 + 条件/动作 + 预期`。
  - ✅ `"接口配置 Storm Control trap action 后，unicast level 到达限速将触发 Rising Trap"`
  - ✅ `"设备支持创建和删除多个BGP实例"`
- 标题使用纯文本，不使用 `******`、`一、` 等装饰字符；分组使用 `describe("VLAN trunk translate")`。

## 5. 正反例

```
# ✅
test/feature/05-IP_ROUTE/01-ip_unicast_route/02-ip_route_rnh/0010-IP_ROUTE-RNH.test.ts
test/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE.test.ts
test/feature/19-MPLS/02-mpls/01-mpls_basic/0010-MPLS-BASIC.test.ts          # 功能（流量发送）
test/feature/19-MPLS/02-mpls/05-mpls_bpdu_ac_cli/0010-MPLS-BPDU_AC.test.ts  # 仅 CLI
test/feature/19-MPLS/02-mpls/05-mpls_bpdu_ac_spec/0010-MPLS-BPDU_AC.test.ts # 规格
test/feature/03-ETHERNET/12-storm_control/02-action_trap/0010-ETHERNET-ACTION_TRAP.test.ts
test/misc/bugfix/3162/bug_3162_1.test.ts
test/examples/example-0001.test.ts
test/examples/example-0003.test.ts

# ❌
test/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/0010-IP_ROUTE.test.ts   # 缺少子功能名
test/feature/19-MPLS/02-mpls/0010-MPLS.test.ts                # 小节下已有子功能，用例放置在叶子目录
test/feature/19-MPLS/02-mpls/05-mpls_bpdu_ac/cli/0010-MPLS-BPDU_AC.test.ts  # 类型再开一层，应为 _cli 后缀
test/feature/19-MPLS/01-mpls-baisc/1010-MPLS-BASIC.test.ts    # 拼写错误 + 千位前缀
test/feature/05-IP_ROUTE/07-bgp/0010-BGP-Multiple-Instance.test.ts
```

## 6. 新增用例检查清单

1. 目录按上表命名：模块 → UG 小节 → 子功能（可选）；包含子目录的容器目录仅用于分组，用例放置在叶子目录（§1）；教程示例放在 `test/examples/`，统一使用 `example-*` 命名；
2. 类型变体用**后缀**表达（`_cli` 等），加在叶子目录上（§3）；
3. 文件 `NNNN-<模块>[-<子功能>].test.ts`，序号在所属目录内递增；
4. 标题非空，并写明测试对象、条件与预期结果；
5. 用例落在 `test/feature` 下即自动进入 regression 套件；若需限定特定 profile 运行，在
   `config/profiles/<profile>.json` 的 `include` / `exclude` 中表达；
6. 运行 `npm run check:test-names` 确认无违规（层级、基号、空目录给出提示）。

## 7. 模块树生成

- 模块/子模块清单：[`config/test-module-map.json`](../../config/test-module-map.json)（19 个 UG 章节 + 149 个二级小节；小节可用 `children` 定义三级子功能，`types` 决定生成类型变体），这是**唯一事实来源**。
- 生成目录：
  ```shell
  node script/scaffold-test-modules.js           # dry-run
  node script/scaffold-test-modules.js --write   # 创建容器/叶子目录与 .gitkeep
  node script/scaffold-test-modules.js --check   # 目录与 map 不一致则退出 1
  ```
- 新增子模块时：先改 `test-module-map.json` → `scaffold --write` → 再写用例。
- 从旧目录迁移到当前模块树已于 2026-11 完成（202 个用例归入 UG 小节，185 个再下沉到子功能）；
  一次性脚本与映射表已删除，需要追溯单个文件的来源时用
  `git log --follow --name-status -- <文件>`。

> 校验脚本重点校验「目录/文件命名、文件后缀、misc 命名」等关键规则；
> 层级深度、类型基号、空目录属于最佳实践提示，不作为 CI 失败项。
