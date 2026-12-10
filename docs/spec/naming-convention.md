# 测试用例命名规范

本文约定 `test/` 目录下目录与文件的命名规则。目标：

- 从路径即可定位特性、子特性、测试类型和用例序号；
- 便于 Jest 按路径组织套件（`config/jest.<profile>-<suite>.config.cjs`，范围由 glob 驱动）；
- 便于 CI 脚本自动校验，保持命名风格一致。

校验脚本：[`script/check-test-names.js`](../../script/check-test-names.js)

```shell
node script/check-test-names.js   # 或 npm run check:test-names
```

## 1. 目录结构

```text
test/
├── demo.test.ts                          # 根级示例（允许）
├── feature/                              # 特性用例
│   └── <NN-MODULE>/                      # 一级：UG 章节（如 05-IP_ROUTE）
│       ├── <NN-section>/                 # 二级：UG 小节（如 07-bgp）
│       │   ├── <type>/                   # 固定类型子目录
│       │   └── <NN-sub_function>/        # 三级：子功能（如 01-bgp_multiple_instance）
│       │       └── <type>/               # 固定类型子目录
├── misc/                                 # 非特性用例
│   ├── bugfix/<缺陷号>/                  # 缺陷回归
│   └── stack/<模块>/                     # 其它归类
└── examples/                             # 教程示例
    └── example-NNNN[-subject].test.ts    # 可独立运行的教程
```

约束：

- `test/` 下仅允许 `feature/`、`misc/`、`examples/` 三类目录（外加根级 `demo.test.ts`）。
- `feature/` 建议最多三层：模块 → UG 小节 → 子功能；类型子目录为第四层。
- **容器目录仅用于分组**：包含子目录的目录承担分组职责，用例放置在叶子类型目录。
- **所有特性用例固定使用类型子目录**：
  - `func/`、`cli/`、`neg/`、`spec/`、`perf/`、`traffic/`；
  - 脚本不得直接放在特性模块、UG 小节或子功能目录下。
- **不再使用** `03-ospf_cli`、`01-bgp_multiple_instance_cli` 这类“特性名 + `_cli`/`_neg`/`_spec`/`_perf`”后缀目录。
- 空目录建议用 `.gitkeep` 占位（`.gitignore` 已放行）；脚本给出提示，不中断校验。

## 2. 命名规则

| 对象 | 规则 | 正则 | 示例 |
|---|---|---|---|
| 一级特性目录 | `NN-UPPER_SNAKE` | `^\d{2}-[A-Z][A-Z0-9_]*$` | `03-ETHERNET`、`19-MPLS` |
| 二级小节目录 | `NN-lower_snake` | `^\d{2}-[a-z0-9]+(_[a-z0-9]+)*$` | `07-bgp`、`03-ospf` |
| 三级子功能目录 | `NN-lower_snake` | 同上 | `01-bgp_multiple_instance`、`05-mpls_bpdu_ac` |
| 类型子目录 | 固定词表 | `func` / `cli` / `neg` / `spec` / `perf` / `traffic` | `03-vpls/traffic/` |
| misc 目录 | 小写单词（可连字符）或缺陷号 | `^(\d+\|[a-z0-9]+(-[a-z0-9]+)*)$` | `bugfix`、`class-map`、`3162` |
| feature 用例文件 | `NNNN-<模块>[-<子功能>]_<TYPE>.test.ts` | `^(\d{4})-([A-Z][A-Z0-9_-]*)\.test\.ts$` | `0010-IP_ROUTE-OSPF_LFA_FUN.test.ts`、`0010-MPLS-VPLS_TRAFFIC.test.ts` |
| bugfix 用例文件 | `bug_<缺陷号>[_<序号>].test.ts` | — | `bug_3162_1.test.ts` |
| misc 其它用例文件 | `[NNNN-]lower/hyphen.test.ts` | `^(\d{4}-)?[A-Za-z0-9]+([_-][A-Za-z0-9]+)*\.test\.ts$` | `0010-STACK_STANDBY_SYNC_ACL.test.ts` |
| 教程示例文件 | `example-NNNN[-subject].test.ts` | `^example-\d{4}(-[a-z0-9-]+)?\.test\.ts$` | `example-0001.test.ts`、`example-0003.test.ts` |

## 3. 固定类型子目录

所有 `test/feature` 下的用例固定使用以下类型子目录：

```text
03-vpls/
├── func/
│   └── 0010-MPLS-VPLS_FUN.test.ts
├── cli/
│   └── 0010-MPLS-VPLS_CLI.test.ts
├── neg/
│   └── 0010-MPLS-VPLS_NEG.test.ts
├── spec/
│   └── 0010-MPLS-VPLS_SPEC.test.ts
└── traffic/
    └── 0010-MPLS-VPLS_TRAFFIC.test.ts
```

规则：

1. 允许的类型目录固定为：`func`、`cli`、`neg`、`spec`、`perf`、`traffic`。
2. 类型目录只放 `.test.ts`，不再嵌套子目录。
3. 每个用例必须落在类型子目录之一；具体存在哪些类型目录由该子功能的用例类型决定，不强制创建空目录。
4. 序号在**每个类型子目录内**从 `0010` 开始，按 `0010`、`0020`、`0030` 递增。
5. 文件名按类型以固定后缀结尾：

| 类型目录 | 文件后缀 | 含义 |
|---|---|---|
| `func/` | `_FUN.test.ts` | 功能 / 协议状态验证 |
| `cli/` | `_CLI.test.ts` | 仅 CLI：配置、回显、返回值 |
| `neg/` | `_NEG.test.ts` | 反向 / 异常 / 互斥 |
| `spec/` | `_SPEC.test.ts` | 规格 / 容量 / 边界 |
| `perf/` | `_PERF.test.ts` | 性能 |
| `traffic/` | `_TRAFFIC.test.ts` | 流量发送与抓包 |

## 4. 用例标题

`test()` / `it()` 的标题是报告中的可读信息，应遵循以下规则：

- **标题必须非空**；`test("", ...)` 不符合规范。
- 使用中文陈述句，建议格式：`被测对象 + 条件/动作 + 预期`。
  - ✅ `"接口配置 Storm Control trap action 后，unicast level 到达限速将触发 Rising Trap"`
  - ✅ `"设备支持创建和删除多个BGP实例"`
- 标题使用纯文本，不使用 `******`、`一、` 等装饰字符；分组使用 `describe("VLAN trunk translate")`。

## 5. 正反例

```text
# ✅
test/feature/05-IP_ROUTE/01-ip_unicast_route/02-ip_route_rnh/func/0010-IP_ROUTE-RNH_FUN.test.ts
test/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/func/0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.test.ts
test/feature/19-MPLS/02-mpls_basic/01-mpls_lsp/traffic/0010-MPLS-BASIC_TRAFFIC.test.ts
test/feature/19-MPLS/02-mpls_basic/05-mpls_bpdu_ac/cli/0010-MPLS-BPDU_AC_CLI.test.ts
test/feature/19-MPLS/02-mpls_basic/05-mpls_bpdu_ac/spec/0010-MPLS-BPDU_AC_SPEC.test.ts
test/feature/03-ETHERNET/12-storm_control/02-action_trap/func/0010-ETHERNET-ACTION_TRAP_FUN.test.ts
test/misc/bugfix/3162/bug_3162_1.test.ts
test/examples/example-0001.test.ts

# ❌
test/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/0010-IP_ROUTE.test.ts   # 未放入类型子目录
test/feature/19-MPLS/0010-MPLS.test.ts                # 模块下已有子目录，用例放置在叶子类型目录
test/feature/19-MPLS/02-mpls_basic/05-mpls_bpdu_ac/Traffic/0010-MPLS-BPDU_AC.test.ts  # 类型目录名必须小写且取自固定词表
test/feature/05-IP_ROUTE/03-ospf/01-ospf_basic_cli/0010-IP_ROUTE-OSPF_BASIC.test.ts  # 不再使用 _cli 后缀目录
test/feature/19-MPLS/01-mpls-baisc/1010-MPLS-BASIC.test.ts    # 拼写错误 + 千位前缀
```

## 6. 新增用例检查清单

1. 目录按上表命名：模块 → UG 小节 → 子功能（可选）→ 类型子目录。
2. 所有用例必须放入 `func/cli/neg/spec/perf/traffic` 之一，不得直接放在模块/小节/子功能目录。
3. 文件名以 `_FUN/_CLI/_NEG/_SPEC/_PERF/_TRAFFIC.test.ts` 结尾，序号在该类型目录内从 `0010` 开始按 10 递增。
4. 标题非空，并写明测试对象、条件与预期结果。
5. 用例落在 `test/feature` 下即自动进入 regression 套件；若需限定特定 profile 运行，在
   `config/profiles/<profile>.json` 的 `include` / `exclude` 中表达。
6. 运行 `npm run check:test-names` 确认无违规。

## 7. 模块树生成

- 模块/子模块清单：[`config/test-module-map.json`](../../config/test-module-map.json)（19 个 UG 章节 + 二级小节；小节可用 `children` 定义三级子功能），这是**唯一事实来源**。
- 生成目录：
  ```shell
  node script/scaffold-test-modules.js           # dry-run
  node script/scaffold-test-modules.js --write   # 创建容器/叶子目录与 .gitkeep
  node script/scaffold-test-modules.js --check   # 目录与 map 不一致则退出 1
  ```
- 新增子模块时：先改 `test-module-map.json` → `scaffold --write` → 再写用例。
- 根级 `typeDirs` 固定登记 `func/cli/neg/spec/perf/traffic` 对应的目录名。
- 从旧目录迁移到当前模块树已于 2026-11 完成；追溯单个文件来源时用 `git log --follow --name-status -- <文件>`。

> 校验脚本重点校验「目录/文件命名、类型目录、文件后缀、misc 命名」等关键规则；
> 层级深度、空目录属于最佳实践提示。
