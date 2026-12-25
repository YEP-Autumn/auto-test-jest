# auto-test-jest

基于 [Jest](https://jestjs.io/) + TypeScript 的**交换机（DUT）自动化测试框架**。用例通过
Telnet / SSH 登录真实设备下发配置并校验回显，通过**流量收发后端（stream backend）**使用
Renix 测试仪或 Scapy 网卡收发/抓取报文，通过**拓扑后端（topo backend）**动态创建与销毁
设备间的连线拓扑，最终由 Jest 断言并生成 HTML 测试报告。

> 目标：把「组网 → 配置 DUT → 流量发送/抓包 → 校验结果 → 清理现场」这套人工流程，
> 固化成可重复执行、可 CI 门禁的测试脚本。

## 目录

- [特性](#特性)
- [目录结构](#目录结构)
- [环境要求](#环境要求)
- [快速开始](#快速开始)
- [Jest 配置组织](#jest-配置组织)
- [配置](#配置)
- [编写测试用例](#编写测试用例)
- [测试报告](#测试报告)
- [npm 脚本](#npm-脚本)
- [代码生成（Thrift）](#代码生成thrift)
- [规范](#规范)
- [CI](#ci)
- [常见问题](#常见问题)

## 特性

- **TestHelper 测试 DSL**：以链式调用组装「配置 / 校验 / 等待 / 流量发送 / 抓包」等动作，
  一次性 `startTest()` 顺序执行并汇总结果。
- **多设备支持**：`DutIdx.A` ~ `DutIdx.L` 对应 `Config.dut_list`（最多 12 台），
  `ExecConfigDutA` ~ `ExecConfigDutL` 等便捷方法覆盖常见场景。
- **Telnet / SSH 双传输**：`Dut` 依据 `protocol` 字段自动选择 `TelnetConnection` 或
  `SshConnection`，对上暴露统一的 `exec` / `safeExec` 接口。
- **声明式拓扑**：用 `dut("A", "D")`、`traffic("A")`、`link(...)`、`topo(...)` 描述连线，
  `LinkConstraint` 提供可复用的内置拓扑。
- **报文构造与校验**：`PacketBuilder` 逐步拼装 Ethernet / VLAN / MPLS / ControlWord /
  IPv4 / IPv6 / ARP / TCP / UDP / ICMP / LLC / SNMP / RAW，配合 `PacketSender`、`PacketChecker`
  完成收发校验。
- **自动生成 Thrift 代码**：报文的线格式由 `utils/rpc/thrift/packet.thrift` 定义，
  `postinstall` / `pretest` 自动生成，生成物由脚本自动维护。
- **失败用例重试**：`npm run gen-failed` 从最新 HTML 报告提取失败用例，生成
  `config/jest.failed.config.cjs` 后重新执行。
- **规范与门禁**：用例命名、提交信息均有脚本自动校验，并接入 GitHub Actions。

## 目录结构

```
.
├── config/                     # Jest 配置：profile（设备能力）× suite（用例范围）
│   ├── jest.base.cjs           # 唯一公共配置：setup / 别名 / 超时 / 报告器 / 串行执行
│   ├── profiles/               # 设备 profile：default / extended-buffer / ipv6 / layer3 / mpls
│   ├── suites/                 # 套件范围：regression / stack / example
│   ├── jest.default-regression.config.cjs
│   ├── jest.ipv6-regression.config.cjs
│   ├── jest.mpls-regression.config.cjs
│   ├── jest.default-stack.config.cjs   # 堆叠场景，用例在 test/misc/stack/
│   ├── jest.default-example.config.cjs # 教程用例（test/examples）
│   ├── jest.failed.config.cjs  # 由 gen-failed 生成（gitignore），仅执行上次失败的用例
│   └── test-module-map.json    # 模块树唯一事实来源
├── docs/
│   ├── local-setup.md          # 本地使用技巧（skip-worktree）
│   └── spec/                   # 用例命名、提交信息、CI 规范
├── script/
│   ├── gen-thrift.js           # 生成 utils/rpc/gen-nodejs
│   ├── check-test-names.js     # 用例命名规范校验
│   ├── scaffold-test-modules.js # 按 test-module-map.json 生成模块目录
│   ├── jest-suite.js           # profile × suite 清单：--table / --list / --check
│   ├── gen-doc-index.js        # 生成/校验 docs 用例 README 索引与计数
│   ├── list-test-cases.js      # 静态解析、按模块分组列出用例：text / json / csv / md
│   ├── check-commit-msg.js     # 提交信息规范校验
│   ├── generate-jest-failed-config.js
│   ├── jest.sequencer.js       # 按模块树路径 + 文件序号排序执行
│   ├── install-git-hooks.js    # 安装 commit-msg / pre-commit hook
│   ├── git-hooks/commit-msg
│   ├── git-hooks/pre-commit
│   └── setup/                  # jest.setup.ts（console/日志落盘）、jest.after-env.ts（用例路径标记）
├── test/
│   ├── demo.test.ts            # 最小可运行示例
│   ├── feature/                # 特性用例：<NN-模块>/<NN-UG小节>[/<NN-子功能>]/<type>/NNNN-<模块>[-<子功能>]_<TYPE>.test.ts
│   ├── misc/                   # 缺陷回归与堆叠场景
│   └── examples/               # 教程示例
├── utils/
│   ├── index.ts                # 测试用例唯一入口
│   ├── shared/                 # sleep / Port / 日志前缀
│   ├── domain/                 # 纯领域：packet / traffic / topology
│   ├── contracts/              # TrafficBackend / ITransport 契约
│   ├── adapters/               # DUT、Renix、http-stream-linux、TopoApi
│   ├── runtime/                # 配置、动作、会话、拓扑目录、TestHelper
│   └── rpc/                    # Thrift IDL 与生成物（gen-* 被忽略）
├── test-report/                # HTML 测试报告与同名运行日志产物
├── jest.config.cjs             # 根配置（默认仅匹配 test/demo.test.ts）
├── babel.config.js             # babel-jest 的 TS 转译配置
└── tsconfig.json               # 路径别名 @/* -> 仓库根
```

## 环境要求

| 依赖 | 版本 / 说明 |
|---|---|
| Node.js | 22.x（CI 使用 Node 22） |
| npm | 随 Node 安装 |
| Thrift 编译器 | 必需，`apt-get install -y thrift-compiler`（用于生成报文类型代码） |
| 网络 | 能访问 DUT（Telnet/SSH）、拓扑后端、流量收发后端 |

安装：

```bash
# 1) 安装 Thrift 编译器（Debian/Ubuntu）
sudo apt-get update && sudo apt-get install -y thrift-compiler

# 2) 安装依赖；postinstall 会自动生成 Thrift 代码
npm install

# 3) 如需重新生成 Thrift 代码
npm run gen
```

## 快速开始

```bash
# 1) 配置本机设备账号（见下方「配置」）
mkdir -p config/env
cat > config/env/local.json <<'EOF'
{
  "dut": {
    "connection": {
      "username": "admin",
      "password": "your-password"
    }
  }
}
EOF

# 2) 按设备 profile 执行功能回归
npm run default   # profile=default
npm run ipv6      # profile=ipv6（IPv6 规格与 default 不同）
npm run mpls      # profile=mpls（MPLS 用例仅在此 profile 生效）

# 3) 其它套件
npm run stack     # 堆叠场景（test/misc/stack）
npm run example   # 教程示例（test/examples，含收发包与 StreamPort 功能用例）

# 4) 仅执行单个用例 / 某个子模块
npx jest -i --config=config/jest.default-regression.config.cjs -t "BGP 实例"
npx jest -i --config=config/jest.mpls-regression.config.cjs test/feature/19-MPLS/02-mpls_basic

# 5) 打印某个场景的精确用例清单（复制 / 调试用）
npm run list:suite -- mpls regression

# 6) 重新执行上次失败的用例
npm run gen-failed && npm run failed
```

> `npm test` 会以根目录 `jest.config.cjs` 运行，该配置仅匹配 `test/demo.test.ts`，
> 用于冒烟验证。执行设备用例时使用 `npm run default`。

## Jest 配置组织

交换机的特性与规格由设备 profile 决定（CLI：`show stm prefer`）。同一批用例在不同
profile 下的可用性与规格不同——MPLS 仅在 `mpls` 下生效，IPv6 在 `default` / `ipv6` 下
都生效但规格不同——因此配置按 **profile × suite** 组合：

| 轴 | 位置 | 内容 |
|---|---|---|
| profile | `config/profiles/<profile>.json` | 设备能力：描述、可执行范围、`capacity` 规格 |
| suite | `config/suites/<suite>.json` | 用例范围：`include` / `exclude` glob |
| 组合 | `config/jest.<profile>-<suite>.config.cjs` | 一个具体配置，正文仅包含一条 `createJestConfig` |

profile 全集（`show stm prefer`）：`default`（基线）、`extended-buffer`、`ipv6`、
`layer3`、`mpls`。

现有配置：

| 配置 | profile | suite | 用例数 |
|---|---|---|---|
| `jest.default-regression.config.cjs` | default | regression | 959 |
| `jest.ipv6-regression.config.cjs` | ipv6 | regression | 959 |
| `jest.mpls-regression.config.cjs` | mpls | regression | 1067 |
| `jest.default-stack.config.cjs` | default | stack | 34 |
| `jest.default-example.config.cjs` | default | example | 23 |
| `jest.default-bugfix.config.cjs` | default | bugfix | 27 |

`regression` = `test/feature/**/*.test.ts`；非 `mpls` profile 通过 `exclude` 排除
`test/feature/19-MPLS/**`。因此新增用例落在 `test/feature` 下即可自动进入对应
profile 的回归，不需要手工登记。

`jest.base.cjs` 是唯一公共配置：setup、`@/` 别名、串行执行、超时、HTML 报告器，并把
`PROFILE` / `SUITE` / `PROFILE_INFO`（含 `capacity`）注入 `globals`，供用例按场景取规格：

```js
const { createJestConfig } = require("./jest.base.cjs");

module.exports = createJestConfig({ profile: "mpls", suite: "regression" });
```

- 新增组合：加一个上述 4 行文件，并在 `package.json` 补 npm 脚本（可选）；
- 新增设备模式：加 `config/profiles/<name>.json`（`default` 为基线）；
- 查看 / 校验清单：

```bash
node script/jest-suite.js --table                 # profile × suite 用例数矩阵
node script/jest-suite.js --list mpls regression  # 精确文件列表（可复制）
node script/jest-suite.js --check                 # 配置与覆盖自检（已接入 npm run check）

# 列出所有测试用例（静态解析，不连设备、不执行用例）
npm run list:cases                                # 文本列表（按一级模块分组）
npm run -s list:cases -- --json                   # JSON（含 modules 与 module 字段）
npm run list:cases -- --csv --out test-cases.csv  # CSV（含模块列）
npm run list:cases -- --md --out test-cases.md    # Markdown（按模块分节）
npm run list:cases -- --profile mpls --suite regression --status skip,failing

# 7) 更新文档索引与脚本/文档数量
npm run docs:index
```

模块标题来自 `config/test-module-map.json`；`test/misc/bugfix`、`test/misc/stack`、
教程示例与根级用例分别作为独立模块。JSON / CSV 还会保留子模块路径，便于按模块树二次处理。

已知限制：`stack` 套件暂用 `default` profile（堆叠设备实际 profile 待确认）；
`extended-buffer` 与 `layer3` 暂无专属用例，仅保留 profile 定义。

## 配置

### JSON 配置（`config/env`）

测试框架不再读取环境变量或 `.env`，配置统一放在：

- `config/env/default.json`：仓库默认配置，提交到版本库
  - 拓扑后端地址/账号
  - 流量后端 baseUrl/账号/token
  - DUT 清单与端口映射
  - `streamPorts` 逻辑端口配置
- `config/env/local.json`：本机覆盖配置，已被 `.gitignore` 忽略
  - 通常只放 DUT 账号/密码
  - 与 `default.json` 深合并，数组整体替换

DUT 连接行为默认值（`shellPrompt`、分页正则、超时、缓冲区、终端尺寸等）
仍保留在 `utils/runtime/config/device-defaults.ts`，不放进 JSON；JSON 只覆盖
`dut.connection` 中的 `protocol`、`username`、`password`。

### DUT 与端口映射（`utils/runtime/config/index.ts`）

- `Config.dut_list` 决定被测设备清单，下标与 `DutIdx.A`(0) ~ `DutIdx.L`(11) 一一对应，最多支持 12 台。
  其顺序由 `dut.mapping` 决定：`mapping` 是设备名数组，第 1 个名字绑定 A、第 2 个绑定 B，依此类推。
  因此调整 A/B/C/D 使用哪台设备时，只需调整 `mapping` 中名字的顺序，不必移动 `dut.list` 里的设备对象。
  省略 `mapping` 时退回 `dut.list` 的原始顺序。
- `dut.list` 中每台设备都必须有唯一 `name`（仅用于 `dut.mapping` 引用，与 IP 无关），
  通过 `portList`（如 `eth-0-1 ~ eth-0-4`，最多支持 6 个端口）和 `portMapping`
  （`{ device, if_index }`，指向拓扑/流量收发后端里的真实端口）描述物理连接。
  4 口设备与 6 口设备可以混用；`portList` 超过 6 项会在配置加载时直接报错。
- `traffic.backends` 保存后端级配置：`httpRenix`（Renix/Scapy HTTP 服务端）和
  `httpStreamLinux`（stream-linux HTTP/JSON 控制面）；`traffic.ports` 定义测试仪/Scapy/stream-linux 端口，
  测试代码使用 `@/utils` 的 `StreamPort.A/B/...` 逻辑端口令牌，provider/address 在 `startTest()` 时
  由 `runtime/config/traffic.ts` 的 `streamPorts` 解析。
- `Config.defaultTopoName`（默认 `auto-test-topo`）：`TestHelper.init()` 会先删除同名旧拓扑再重建。
- `topo.enabled=false`：跳过拓扑后端的登录与拓扑创建/删除。端口已经物理全互联、
  不依赖动态建链时使用（例如 AX `eth1~eth4` 全互联），此时只需在 `traffic.ports`
  中给出 `stream-linux` 端口即可；`TestHelper` 仍会正常预约和收发。
- `Config.default_cfg` 是 Telnet/SSH 会话默认参数（超时、分页、缓冲区、终端宽高等），由代码默认值
  + `dut.connection` 合并而成。

## 编写测试用例

一个用例的结构：

```ts
import {
  LinkConstraint,
  PacketBuilder,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let t: TestHelper;

beforeAll(async () => {
  // 传入拓扑则自动创建/启用后端拓扑；不传则仅连接设备
  t = await new TestHelper(LinkConstraint.two_devices_topo_links_type_1).init();
});

afterAll(async () => {
  await t.destroy();
});

test("DUTA 配置 VLAN 100 后，DUTB 能收到带 VLAN 100 的报文", async () => {
  t.ExecConfigDutA(["vlan 100", "interface <PortA>", "switchport mode access"]);
  t.ReadyCheckDutA("show vlan 100", /VLAN100\s+active/);

  t.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({ dst: "00:00:00:11:22:44", src: "00:00:00:11:22:33" })
      .setVLAN({ vlan: 100 })
      .setIPv4({ dst: "10.10.10.100", src: "1.2.3.4" })
      .setUDP({ sport: 1234, dport: 80 }),
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });

  t.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setEthernet({ dst: "00:00:00:11:22:44" }).setVLAN({ vlan: 100 }),
    expected_count: 1,
  });

  await t.startTest();
  expect(t.result()).toBeTruthy();
});
```

**报文匹配语义**：`addPktChecker` 默认按“有序子序列”匹配——期望的层按顺序出现在实际报文中即可，实际报文可以多出层。因此只写一层 VLAN 的 checker 也会命中 QinQ 报文（多出的 VLAN 会被跳过）。如需严格限制某类层的数量，可传 `exact_layer_types`：

```ts
import { FieldType, PacketBuilder } from "@/utils";

t.addPktChecker({
  port: StreamPort.B,
  packet: new PacketBuilder()
    .setEthernet({ type: 0x8100 })
    .setVLAN({ vlan: 100, type: 0x0800 })
    .setIPv4({ src: "2.2.2.2", dst: "1.1.1.1" }),
  expected_count: 10,
  // 期望报文和实际报文的 VLAN 层数必须一致：单层 VLAN 期望不再命中 QinQ
  exact_layer_types: [FieldType.VLAN],
});
```

### TestHelper API

所有动作方法都返回 `this`，可链式调用，最后统一 `await t.startTest()`。
`t.result()` 返回整体结果布尔值。执行顺序即注册顺序。

| 分类 | 方法 | 说明 |
|---|---|---|
| 生命周期 | `init(options?)` | 登录拓扑后端、连接拓扑涉及的 DUT（可显式指定）、按需重建拓扑 |
| | `destroy()` | 断开 DUT、释放流量收发端口、删除拓扑 |
| | `startTest()` / `result()` | 执行全部动作 / 取值 |
| 配置 | `ExecConfigDut(idx, cmds)`、`ExecConfigDutA..L` | 下发配置命令 |
| 清理 | `CleanConfigDut(idx, cmds, ignoreError?)`、`CleanConfigDutA..L` | 清理配置；命令报错则用例失败，`ignoreError=true` 时忽略所有清理错误 |
| 回显校验 | `ExecRetMatchDut(idx, cmd, expect, notMatch?)`、`..A..L` | 执行命令并校验回显 |
| 就绪等待 | `ReadyCheckDut(idx, cmd, expect, timeout?, notMatch?)`、`..A..L` | 轮询直到匹配或超时 |
| 自定义 | `ExecCustomDut(idx, cb, exec_clean?)`、`..A..L` | 回调内通过 `DutHandle` 安全执行 |
| 流量发送/抓包 | `addPktSender(...)`、`startCapture(port)`、`stopStream(port)`、`addPktChecker(...)` | 见 `components.ts` |
| 延时 | `sleep(ms)` | 固定等待 |

**端口占位符**：命令字符串中的 `<PortA>`、`<PortB>` 等（`Port` 枚举）会在注册动作时按当前
DUT 的 `portList` 自动替换为真实端口名。若命令用到了该设备未配置的逻辑端口（例如 4 口设备
使用 `<PortE>`），会立即抛出 `PortCapabilityError`，不会把占位符原样下发到设备。
`expect` 传入 `string` 按纯文本匹配（自动转义），传入 `RegExp` 按正则匹配。

### 报文构造（`PacketBuilder`）

支持逐层拼装：`setEthernet` / `setVLAN` / `setMPLS` / `setControlWord` / `setIPv4` /
`setIPv6` / `setARP` / `setTCP` / `setUDP` / `setICMP` / `setLLC` / `setSNMP` / `setRaw`。

发送参数 `PacketSendParam`：

- `port`：`StreamPort.A` 等逻辑端口令牌；
- `packet`：`PacketBuilder` 实例；
- `modifier_param`（可选）：按 `ModifierField` / `ModifierMode` 做字段递增、递减或随机；
- `transmit_param`：`mode` 取 `TransmitMode.CONTINUOUS | BURST | STEP | TIME`，配合对应参数。

校验参数 `PacketCheckParam`：`port`、待匹配的 `packet`、`expected_count`（数字，或
`GreaterThan(n)` / `LessThan(n)` / `EqualTo(n)`）。

### 拓扑

```ts
import { dut, link, LinkConstraint, topo, traffic } from "@/utils";

// 方式一：直接引用内置拓扑
new TestHelper(LinkConstraint.xxx).init();

// 方式二：自定义拓扑
new TestHelper(
  topo(
    link(dut("A", "D"), traffic("A")),
    link(dut("A", "A"), dut("B", "A"), { vlan: 100 }),
  ),
).init();
```

`link()` 描述一条连线，`topo()` 组装并自动分配 `stream_id`（从 1 起）。`resolveEndpoint`
在设备/端口未配置时会抛出可读错误（fail-fast）。内置拓扑定义在
`LinkConstraint` 的静态 getter 上，每个 getter 上方附有 ASCII 拓扑图。

### 设备按需连接

`Config.dut_list`（`dut.mapping`）可以配置多台设备，但**不必每台都参与每个脚本**：

- `init()` 默认只连接拓扑声明中实际出现的 DUT（`topo()` 会自动记录到 `dutNames`）。
  例如 `one_device_topo_links_type_1` 只会连接 DUTA，`Config.dut_list` 里其余设备
  即使不在线也不会影响该脚本。
- 没有传拓扑，或在用例中引用了拓扑之外的 DUT 时，会在 `startTest()` 执行前按需连接
  真正被引用的设备。未被引用的设备始终不会建连。
- 需要显式收窄/指定连接范围时，可传入 `duts`：

```ts
import { DutIdx, TestHelper } from "@/utils";

// 只连接 A、B 两台；拓扑中的其他设备仍会参与后端拓扑，但不会建立 CLI 会话
t = await new TestHelper(topo).init({ duts: [DutIdx.A, DutIdx.B] });
```

> 若显式指定 `duts`，请把需要读取 `DeviceARouteMac` / `DeviceBRouteMac` /
> `DeviceCRouteMac` / `DeviceDRouteMac` 的 DUT 一并包含在内，否则对应 route-mac
> 不会在 `init()` 阶段缓存。

## 测试报告

`config/jest.*.config.cjs` 使用 `jest-html-reporter`，每次运行在 `test-report/` 下生成
`test-report-<profile>-<suite>-<时间戳>.html`（标题形如 `Test Report - mpls / regression`）。

同一次运行还会生成同名日志 `test-report-<profile>-<suite>-<时间戳>.log`：
`script/setup/jest.setup.ts` 会将 `console.log/info/warn/error/debug` 的输出在保留终端
打印的同时追加写入该文件（去除终端颜色控制符），并在每个用例文件开始执行时写入相对路径
分隔标记（如 `===== test/feature/.../xxx.test.ts =====`），无需再手工重定向：

```bash
npm run mpls   # 终端照常输出，过程日志自动保存到 test-report/*.log
```

根 `jest.config.cjs` 未启用 HTML 报告器，但同样会把 `npm test` 的日志写入
`test-report/test-<时间戳>.log`。

重新执行失败用例：

```bash
npm run gen-failed   # 解析 test-report/ 最新报告，生成 config/jest.failed.config.cjs
npm run failed       # 按该配置重新执行（报告名带 -failed）
```

生成器会沿用原报告的 profile / suite，所以失败用例重试的 `PROFILE`、`SUITE` 与首次运行一致；
报告中已不存在的路径会被跳过并警告。

## npm 脚本

| 脚本 | 作用 |
|---|---|
| `npm test` | `jest -i`，使用根配置（仅 `test/demo.test.ts`） |
| `npm run default` | 执行 default profile 的功能回归（`config/jest.default-regression.config.cjs`） |
| `npm run ipv6` | 执行 ipv6 profile 的功能回归 |
| `npm run mpls` | 执行 mpls profile 的功能回归（含 MPLS 用例） |
| `npm run stack` | 执行堆叠场景套件（`config/jest.default-stack.config.cjs`） |
| `npm run example` | 执行教程用例（`config/jest.default-example.config.cjs`） |
| `npm run failed` | 执行上次失败的用例（`config/jest.failed.config.cjs`） |
| `npm run gen-failed` | 从最新 HTML 报告生成失败用例配置 |
| `npm run list:suite -- <profile> <suite>` | 打印精确用例清单（等价 `node script/jest-suite.js --list`） |
| `npm run list:cases -- [选项]` | 列出所有测试用例（按模块分组，支持 text / json / csv / md、profile × suite 过滤） |
| `npm run gen` | 强制重新生成 Thrift 代码 |
| `npm run test -- -i -t "..."` | 透传参数给 Jest（按标题过滤等） |
| `npm run check` | 提交前自检：命名 + 模块树 + 套件清单与覆盖 + 文档索引 + 类型检查 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:test-names` | 校验 `test/` 目录与文件命名 |
| `npm run check:test-modules` | 校验 `test/feature` 目录树与 `config/test-module-map.json` 一致 |
| `npm run check:jest-suites` | 校验 `profiles/`、`suites/`、各配置能展开用例，并检查 `test/feature` 覆盖 |
| `npm run check:docs-index` | 校验 `docs/test-cases/feature` 下 README 的计数、子目录表和脚本表是否最新 |
| `npm run docs:index` | 重新生成 `docs/test-cases/feature` 下 README 的计数和索引表 |
| `npm run scaffold:test-modules` | 按 map 创建缺失的模块/子模块目录（`.gitkeep` 占位） |
| `npm run check:commit-msg` | 校验最近一条提交信息 |
| `npm run format` | Prettier 格式化 `test` 与 `utils` |
| `npm run hooks:install` | 安装 `commit-msg` / `pre-commit` git hook |

说明：设备用例存在先后依赖，所有配置均设置 `maxWorkers: "1"`，并由
`script/jest.sequencer.js` 按模块树路径排序（模块号 → UG 小节 → 子功能 → 类型目录 → 用例序号），
同目录内序号递增、目录之间不交错，设备用例应串行执行。

## 代码生成（Thrift）

- IDL：`utils/rpc/thrift/packet.thrift`；生成物：`utils/rpc/gen-nodejs/packet_types.js`。
- 生成物被 `utils/rpc/.gitignore`（`gen-*`）忽略，因此**全新 clone 上不存在**，
  缺少它会导致 `tsc` 与 Jest 报 `Cannot find module '../rpc/gen-nodejs/packet_types'`。
- 触发时机：`postinstall`、`pretest`、`predefault`、`preipv6`、`prempls`、`prestack`、
  `preexample`、`prefailed` 均会自动执行 `node script/gen-thrift.js`（仅在缺失时生成）；
  `npm run gen` 使用 `--force` 强制重生成。
- 手动生成：`cd utils/rpc && ./gen.sh`（等价于 `thrift --gen js:node thrift/packet.thrift`）。

## 规范

- [文档编写规范](docs/spec/documentation-convention.md)：书面语、陈述句、术语统一、结构要求与评审清单。
- [测试用例命名规范](docs/spec/naming-convention.md)：目录 `NN-FEATURE[/NN-sub_feature]`、
  文件 `NNNN-<模块>[-<子功能>].test.ts`、标题必须非空且为中文陈述句。
- [测试用例脚本编写规范](docs/spec/test-script-convention.md)：文件结构、TestHelper 动作顺序、
  `expect` 语义、流量发送/抓包、清理与反例，编写脚本时对照本文。
- [测试用例设计文档编写说明](docs/spec/test-case-design-guide.md)：用例设计文档的章节约定、
  逐章填写要求、观测面与判定标准；独立于测试框架，支持任意手段复测。
- [测试用例设计模板](docs/spec/test-case-template.md)：可复制的用例设计文档结构，配合编写说明使用。
- [提交信息规范](docs/spec/commit-convention.md)：Conventional Commits，格式
  `<type>(<scope>): <中文标题>`，由 `script/check-commit-msg.js` 校验。
- [CI 集成说明](docs/spec/ci.md)：门禁范围、自托管 runner 接入方式。
- [本地配置技巧](docs/local-setup.md)：`git update-index --skip-worktree` 忽略本地改动。

`npm install` 后会自动安装 `commit-msg` hook（`core.hooksPath` 指向 `script/git-hooks`），
提交不合规信息会被直接拒绝。

## CI

`.github/workflows/ci.yml` 在 push / PR 上执行两类**离线可判定**的检查：

| Job | 内容 |
|---|---|
| `commit-msg` | 按事件类型计算区间，校验区间内全部提交信息 |
| `static-checks` | 安装 Thrift → `npm ci` → 确认生成物 → 命名规范 → `tsc --noEmit` |

设备用例需要真实 DUT 与后端网络，无法在 GitHub 托管 runner 上运行，应放到**自托管
runner** 上（`workflow_dispatch` 或 nightly 触发），详见 [docs/spec/ci.md](docs/spec/ci.md)。

## 常见问题

| 现象 | 原因 / 处理 |
|---|---|
| `无法执行 thrift 命令` | 未安装 Thrift 编译器，执行 `sudo apt-get install -y thrift-compiler` |
| `Cannot find module '../rpc/gen-nodejs/packet_types'` | 未生成 Thrift 代码，执行 `npm run gen`，或确认 `postinstall` 未被 `--ignore-scripts` 跳过 |
| `DUT X 未配置或未初始化` | `Config.dut_list` 未配置对应设备，检查 `utils/runtime/config/index.ts` |
| `Renix/DUT 未配置端口 X` | `portMapping` 缺少对应端口，补齐后才可解析拓扑端点 |
| Telnet 命令超时 `response not received` | 分页提示未命中；确认 `default_cfg.pageSeparator` 能匹配设备 `--More--` 输出 |
| 回显被按 80 列硬换行导致正则不匹配 | `default_cfg.terminalWidth/Height` 已放大，可进一步调整 |
| 用例改动被 git 跟踪 | 参考 `docs/local-setup.md` 使用 `skip-worktree` |

## License

本仓库未声明开源许可证，默认保留所有权利。如需对外使用，应先与维护者确认。
