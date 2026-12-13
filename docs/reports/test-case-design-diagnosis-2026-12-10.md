# auto-test-jest 测试用例设计诊断报告

> 诊断日期：2026-12-10  
> 诊断范围：当前工作区 `test/**/*.test.ts`，共 **1172 个测试文件、1180 个 `test()`**，覆盖 19 个 feature 模块及 `misc`、`examples`、`stack`。  
> 诊断方法：全量静态扫描 + 每模块代表性用例阅读 + 配置/文档/套件索引交叉核对。未连接真实 DUT 执行，因此本报告是**用例设计风险诊断**，不是执行通过率结论。  
> 说明：当前工作区存在未提交改动（如 VLAN mapping 相关文件），本报告以当前工作区内容为准。

---

## 目录

- [一、结论摘要](#一结论摘要)
- [二、量化画像](#二量化画像)
- [三、全项目共性问题](#三全项目共性问题)
- [四、分模块诊断](#四分模块诊断)
- [五、建议的统一用例设计基线](#五建议的统一用例设计基线)
- [六、优先级与实施路线](#六优先级与实施路线)
- [七、附录：关键证据索引](#七附录关键证据索引)

---

## 一、结论摘要

### 1. 总体判断

项目的框架能力、目录规范、模块树和部分高价值用例已经达到可用的工程化水平，典型代表包括：

- OSPF LFA 的 RFC 5286 / 6571 / 8518 场景与文档；
- MPLS LDP / VPLS / VPWS / L3VPN 的部分端到端流量；
- VXLAN / EVPN 的部分数据面；
- BFD / VRRP 的部分双机状态与故障；
- DHCPv6 Relay 的报文级用例。

但整体仍更像“**配置验证 + 部分流量烟测**”，而不是完整的“**协议一致性 + 数据面 + 异常/韧性**”测试体系。主要表现是：

1. **配置回显型用例占主导。** 约 190/320 个 `func` 实际只是配置 + `show`；231 个文件只断言 `running-config`。
2. **用例数量存在虚高。** 998 个 default 用例、1107 个 MPLS 用例中，包含大量模板复制、同义重复、只验证“设备不支持”的负向用例。
3. **存在系统性假通过风险。** 约 21～22 个丢弃类用例没有同用例正向 baseline；32 个 `traffic/` 用例没有报文 checker；部分“不支持特性”被写成普通负向用例并记为通过。
4. **文档和索引不可作为覆盖率依据。** feature 文档本身基本齐全，但 573/1141 个文档的用例编号与文件名不一致，822 个文档的标准依据仍是模板句；文档索引严重低估脚本数量，但 `check:docs-index` 仍然通过。
5. **套件与优先级不可运营。** 所有 feature 用例基本都塞进一个 regression；文档中 1194 个用例标 P1、只有 3 个 P0；代码里没有 P0/P1/traffic/slow 标签；`misc/bugfix` 甚至没有进入任何 npm 套件。
6. **性能、规模、韧性基本空白。** `perf/` 用例数为 0；没有吞吐、时延、抖动、丢包率、背靠背、长时间浸泡测试；堆叠、G.8031/G.8032、802.1X/AAA 等直接缺位。

### 2. 最需要先处理的不是“再补多少文件”，而是“让已有用例可信”

建议优先顺序：

1. 修假通过、无 baseline、空断言、清理残留；
2. 修文档/索引/套件漂移；
3. 补关键协议行为和数据面；
4. 最后再做规模、性能和 CI 趋势。

---

## 二、量化画像

### 1. 类型分布

| 类型 | 数量 | 说明 |
|---|---:|---|
| `cli` | 350 | 仅 CLI 配置/回显/返回值 |
| `func` | 320 | 功能/协议状态，但约 190 个实际是配置回显型 |
| `neg` | 210 | 负向/异常/互斥 |
| `traffic` | 211 | 流量发送/抓包，但 32 个没有 checker |
| `spec` | 16 | 规格/容量/边界 |
| `perf` | 0 | 无性能用例 |

> 合计 1107 个 feature 用例文件；加上 misc/examples/root 后共 1172 个文件、1180 个 `test()`。

### 2. 模块规模与形态

| 模块 | 文件数 | 类型分布（cli/func/neg/traffic/spec） | 含流量动作 | 仅 running-config 断言 | 无显式 `jest.setTimeout` | 设计成熟度 |
|---|---:|---|---:|---:|---:|---|
| 02-BASIC | 37 | 0/37/0/0/0 | 0 | 9 | 0 | C |
| 03-ETHERNET | 207 | 62/33/36/72/4 | 72 | 15 | 62 | B |
| 04-IP_SERVICE | 36 | 26/0/8/2/0 | 2 | 9 | 0 | C |
| 05-IP_ROUTE | 141 | 30/78/10/23/0 | 39 | 11 | 16 | A- |
| 06-MULTICAST | 35 | 7/15/7/4/2 | 4 | 7 | 0 | C |
| 07-SECURITY | 132 | 60/20/31/20/1 | 20 | 48 | 0 | C+ |
| 08-DEVICE_MANAGEMENT | 27 | 6/12/8/1/0 | 1 | 1 | 0 | C |
| 09-NETWORK_MANAGEMENT | 91 | 51/9/22/5/4 | 5 | 15 | 0 | C |
| 10-TRAFFIC_MANAGEMENT | 55 | 30/8/8/9/0 | 9 | 30 | 0 | C+ |
| 11-IPV6_SERVICE | 17 | 3/9/3/2/0 | 2 | 3 | 0 | C+ |
| 12-IPV6_SECURITY | 16 | 3/3/8/2/0 | 2 | 3 | 0 | C- |
| 13-IPV6_ROUTE | 26 | 3/13/5/4/1 | 4 | 3 | 0 | C+ |
| 14-IPV6_MULTICAST | 24 | 1/13/6/2/2 | 2 | 2 | 0 | C |
| 15-VPN | 27 | 15/3/6/3/0 | 3 | 3 | 0 | B- |
| 16-RELIABILITY | 80 | 10/48/15/7/0 | 7 | 9 | 0 | B- |
| 17-NETWORK_VIRTUALIZATION | 33 | 12/4/9/8/0 | 8 | 8 | 5 | B+ |
| 18-INTELLIGENT_LOSSLESS | 13 | 3/6/3/0/1 | 0 | 2 | 0 | D |
| 19-MPLS | 107 | 29/10/20/47/1 | 47 | 19 | 0 | A- |
| 20-STACKING | 4 | 0/0/4/0/0 | 0 | 0 | 0 | D |

> “设计成熟度”按设计覆盖而非执行结果评估，仅用于排序，不代表设备实际质量。

### 3. 数量与索引的关键矛盾

- 顶层 README 写 default 140、MPLS 203；实际 `jest-suite --table` 是 **default 998、MPLS 1107**。
- `docs/test-cases` 模块 README 统计与脚本数量严重不符：
  - `03-ETHERNET`：33 / 207
  - `09-NETWORK_MANAGEMENT`：9 / 91
  - `15-VPN`：3 / 27
  - `16-RELIABILITY`：48 / 80
  - `20-STACKING`：0 / 4
  - `05-IP_ROUTE`：88 / 141
  - `07-SECURITY`：47 / 132
- 根因在 `script/gen-doc-index.js`：只递归“含 README 的 docs 子目录”，只统计与文档同名的脚本；没有 README 的叶子目录不会计入，因此 `check:docs-index` 会“自洽地通过”。

---

## 三、全项目共性问题

### P0-1. 类型语义失真，`func` / `traffic` 名不副实

- `func` 应为“功能/协议状态验证”，但大量 `func` 只做 `ExecConfig + show running-config`。  
  例：`02-BASIC/03-ftp/func/0010` 只查 `copy ?` 中是否有 `ftp://`；`05-IP_ROUTE/01-ip_unicast_route/01-ip_route_basic/func/0010` 标题就叫“测试VRF”。
- `traffic` 应为“流量发送/抓包验证”，但 32 个 `traffic/` 文件没有 `addPktChecker`。  
  其中 18 个 MPLS 负载分担用例只解析接口 `Transmitted unicast` 计数；9 个 storm-control shutdown 用例只查 `Error Disabled`；另有 DDoS、CPU traffic 只查计数器 >0。
- OSPF LFA 的 16 个流量断言写在 `_FUN` 文件里，没有 `traffic/` 目录，按目录筛选流量用例会漏掉。

**建议类型契约：**

| 类型 | 必须包含 | 不应包含 |
|---|---|---|
| `cli` | 命令接受/回显/返回值 | 数据面、协议邻居、流量 |
| `func` | 至少一个协议状态/表项/转发行为 | 只查 running-config |
| `traffic` | sender + checker，或 sender + 计数器 baseline + 增量 | 只查接口 up/error-disabled |
| `neg` | 具体错误原因 + 无残留配置 | 只匹配 `/Invalid input/` |
| `spec` | profile capacity 参数 + 边界值 | 硬编码 4094/1000/1024 |

### P0-2. 丢弃类用例缺少正向 baseline，存在假通过

约 21～22 个 `expected_count: 0` 用例没有同用例正向对照。典型：

- `07-SECURITY/01-port_security/traffic/0010`：只验证未授权 MAC 不转发，没有先验证授权 MAC 能转发；
- `07-SECURITY/17-port_isolation/traffic/0010`：只验证隔离组内不转发，没有验证非隔离组可转发；
- `07-SECURITY/12-arp_inspection/traffic/0010`：只配置 untrusted/unbound 后验证 0 包，没有 trust 口和合法 binding 放行；
- `03-ETHERNET/01-interface/traffic/0010`：只验证 shutdown 后不转发，没有验证未 shutdown 时可转发；
- `15-VPN/01-vrf/traffic/0020`：只验证跨 VRF 隔离，没有同拓扑的正向 VRF 转发 baseline。

更底层的根因是：`PacketChecker` 只统计“字段完全匹配期望报文”的包；空捕获数组时 `matchCount=0`，如果期望也是 0，就会直接通过。发送失败、端口未 UP、抓包失败都可能“绿色通过”。

**建议统一模式：**

```text
1) 同拓扑、同报文、同发送参数：先验证可转发（baseline 必须通过）
2) 应用 ACL/隔离/安全策略
3) 再发同报文：验证 expected_count = 0
4) 验证计数器/日志/trap 有对应增量
5) 清理策略，恢复 baseline
```

### P0-3. “不支持特性”被写成通过的负向用例

至少 14 个文件、40+ 条用例把“当前版本/当前设备不支持”写成普通 `test()` 并通过：

- `20-STACKING/**` 4 个用例全部是“不支持 stack enable / stack member / linecard / dual-master”；
- `12-IPV6_SECURITY/02-nd_ra_guard/neg/**`、`03-nd_snooping/neg/**`；
- `17-NETWORK_VIRTUALIZATION/05-ovsdb/neg/**`；
- `19-MPLS/07-mpls_sr/neg/**`；
- `04-IP_SERVICE/03-arp_host_route/neg/**`；
- `16-RELIABILITY/16-varp/neg/0010`。

这类用例只能证明“命令被拒绝”，不能证明特性正确；而且会让报告看起来“覆盖了堆叠/ND Guard/MPLS SR”，实际是零覆盖。更严重的是，`12-IPV6_SECURITY/02-nd_ra_guard/cli/0010`、`03-nd_snooping/cli/0010` 先尝试 enable，再断言 running-config 中没有残留；设备一旦支持该特性，用例会反向失败，等于把“不支持”写成回归契约。

**建议**：改为 `test.skip` 并注明能力前提、缺陷号或 Blocked 原因；或引入 capability check，在 `beforeAll` 中判断后 skip。不要把它们计入 regression 的有效覆盖。

### P0-4. 清理与隔离不足，容易出现级联失败

- 1173 个 `afterAll` 中只有 9 个对 `testHelper` 做空值保护；`beforeAll` 连接失败时，`afterAll` 可能再次抛错，掩盖根因。
- `CleanConfig` 中任一命令报错会把整条用例判失败；而很多 `no ...` 命令在“本来未配置”时会报 `% Parameter is not configured`，造成假失败。
- 只有约 21 个文件在清理后做了“配置已移除”的反向校验；大多数清理是“发了 `no` 命令就算完成”。
- 存在明确残留风险：
  - `03-ETHERNET/12-storm_control/01-action_shutdown/traffic/**` 让接口进入 errdisable 后，清理只删除 storm-control，没有恢复接口或清除 errdisable；
  - `19-MPLS/06-l3vpn/**` 和 `15-VPN/01-vrf/cli/0050` 等清理中先 `no ip vrf`，再解除接口 VRF 绑定，顺序与规范“先业务/接口，后 VRF”相反；
  - `02-BASIC/07-telnet/func/0010` 使能 telnet 服务后没有恢复原状态；
  - `09-NETWORK_MANAGEMENT` 的 sFlow/LLDP 清理会遗留 agent/采样率/全局 disable 状态。

**建议**：引入 `afterEach` 配置快照/差异恢复；`CleanConfig` 支持“忽略 not configured”但单独执行 `VerifyAbsent`；清理顺序纳入 lint；禁止无保护的 `afterAll`。

### P0-5. 断言过弱、缺少定位信息

- 全项目 1180 个 `expect` 中，除 ACL log 的 2 个直接断言外，几乎全部是 `expect(testHelper.result()).toBeTruthy()`。
- 一个 500 行用例失败时，报告只能看到“result 为 false”，不能直接知道是配置、等待、抓包还是清理失败；控制台日志才是主要证据。
- 大量 `ReadyCheck` 使用未锚定字符串：
  - OSPF LFA 中 193 处 `ReadyCheckDutA("show ip ospf neighbor", "Full")`，任意邻居 Full 就可能通过；
  - BGP 多实例中 25 处 `"BGP state = Established"`，没有绑定 neighbor 地址；
  - BFD 中 `"Session State : Up"` 没有绑定 peer。

**建议**：给 `TestHelper` 增加 step 级结果与失败上下文；统一使用“对象 + 字段 + 值”的结构化断言；`ReadyCheck` 必须锚定邻居地址/接口/实例。

### P1-1. 模板化复制严重，缺少参数化用例

- 41 组同名标题、82 个文件；15 组代码归一化后完全相同、33 个文件。
- 典型模板族：
  - `03-ETHERNET/12-storm_control/02-action_trap/traffic/**` 12 个文件；
  - `19-MPLS/02-mpls_basic/07-mpls_load_balance/traffic/**` 18 个文件；
  - `05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/func/**` 24 个文件；
  - `07-SECURITY/04-access_control_list/cli/**` 14 个文件；
  - `10-TRAFFIC_MANAGEMENT/01-qos/**` 多个 class-map/policy-map 文件。
- 全项目 `test.each` / `describe.each` 使用次数为 **0**。

**建议**：对“字段/方向/动作/等级/速率”矩阵使用 `test.each` + 统一 fixture；文件只保留场景差异。

### P1-2. 等待策略不稳定

- 150 个文件使用 `sleep`，其中不少是 30s、35s、40s、45s 的固定等待。
- 典型：`03-ETHERNET/03-l3_interface/01-vlan_subif/func/0160` 先 `sleep(40s)`、再 `sleep(45s)`；`03-ETHERNET/12-storm_control/03-recovery_errdisable/traffic/0010` 固定 `sleep(35s)`；`19-MPLS/.../07-mpls_load_balance` 大量 `sleep(30s)`；`17-NETWORK_VIRTUALIZATION/06-evpn` 单条 20～25s。
- `ReadyCheck` 默认 30s、轮询间隔 2s，但很多用例不写超时依据，失败时无法判断是“未收敛”还是“环境慢”。

**建议**：优先等待可观测状态（邻居/路由/表项/计数器），固定 sleep 仅用于无信号场景并注明依据；记录故障注入时间戳和收敛时间。

### P1-3. 文档、索引、统计严重漂移

- 顶层 README 写 default 140、MPLS 203；实际 `jest-suite --table` 是 **default 998、MPLS 1107**。
- `docs/test-cases` 的模块 README 统计与脚本数量严重不符：  
  `03-ETHERNET` 33/207、`09-NETWORK_MANAGEMENT` 9/91、`15-VPN` 3/27、`16-RELIABILITY` 48/80、`20-STACKING` 0/4、`05-IP_ROUTE` 88/141、`07-SECURITY` 47/132。
- 根因在 `script/gen-doc-index.js`：只递归“含 README 的 docs 子目录”，只统计与文档同名的脚本；没有 README 的叶子目录不会计入，因此 `check:docs-index` 会“自洽地通过”。
- 573/1141 个 feature 文档的 `用例编号` 与文件名不一致；57 个文档标题与脚本标题不一致。  
  例：`19-MPLS/01-ldp/cli/0010` 的文档标题是“当前版本设备拒绝不支持的 LDP 进程命令”，脚本却是“LDP 进程可创建并出现在运行配置中”。
- 822 个文档的标准依据仍是“设备配置指导对应章节/设备命令参考对应命令章节”；全 docs 目录只有 48 个文档含观测面表、2 个含流量参数表。

**建议**：把用例元数据（ID、标题、RFC/UG 条款、拓扑、观测面、判定、清理）作为唯一来源，文档由元数据生成；文档索引按测试文件而不是 docs 子目录统计；CI 校验 ID/标题/计数一致。

### P1-4. 套件与优先级不可运营

- default 与 ipv6 都是 998 条；MPLS 1107 条；`extended-buffer` / `layer3` 没有配置；所有 profile 的 `capacity` 都是 `{}`，16 个 `spec` 用例全部硬编码 1000/4094/1024 等值，没有读取 `PROFILE_INFO`。
- `default` profile 还排除了两个已经不存在的文件：`0310-ETHERNET-VLAN_SUBIF_FUN.test.ts`、`0320-...`；`check:jest-suites` 仍通过。
- `20-STACKING` 在 default regression 中，而 `stack` 套件只跑 `test/misc/stack` 的 34 个 ACL/QoS CLI；真正的堆叠行为没有任何套件。
- `misc/bugfix` 不在任何 npm 套件中；27 个缺陷回归文件不会被 `npm run default/mpls/stack/example` 执行。
- 文档中 1194 个用例标 P1，只有 3 个 P0；代码里没有标签，无法做 smoke/P0 门禁。

**建议**：建立 `smoke / protocol / dataplane / resilience / spec / bugfix` 分层；用 `@p0`、`@traffic`、`@destructive`、`@slow` 标签筛选；default/ipv6/mpls 用 profile capacity 参数化；把 bugfix 纳入独立 nightly。

### P2-1. 性能、规模、韧性基本空白

- `perf/` 用例数为 0；没有吞吐、时延、抖动、丢包率、背靠背、长时间浸泡测试。
- 规模测试只有少量：`19-MPLS/02-mpls_basic/05-mpls_bpdu_ac/spec/0010` 的 1K VPLS、ACL log 表项泄漏等。
- 没有 reboot/长期运行/资源耗尽/异常恢复类测试；堆叠、G.8031/G.8032、802.1X/AAA 等直接缺位。

### P2-2. 框架对用例设计的放大效应

- `ExecRetMatch` 使用 `safeExec`，命令报错时不会抛异常；如果期望正则较宽，可能把错误回显当成功。
- `ReadyCheck` 使用未锚定正则时容易匹配表头或旧条目。
- `addPktChecker` 文档说“自动 startCapture/stopCapture”，代码实际只 stop/read，不 start；`test/examples/example-0002` 因此没有 `startCapture`，只放 checker，设计上就是断的。
- `TestHelper.init()` 即使没有拓扑也会登录拓扑后端；纯 CLI 用例也被拓扑后端可用性绑架。
- 没有配置快照/回滚，失败用例会污染后续串行用例。
- `NumberCompare` 只有 `>`、`<`、`=`，没有区间，无法表达“转发量应在 4xxx～5xxx”。
- `PacketBuilder` 缺少 VXLAN/GRE/ICMPv6 ND/DHCPv6/MLD/PIM/BFD 等结构化层，Renix RAW 仅支持 ASCII，导致多个模块只能查配置。

---

## 四、分模块诊断

### 02-BASIC（37 个，全部 func，0 流量）

**现状**：以只读查询和配置回显为主，0 个 `ReadyCheck`、0 个 traffic，约 9 个只断言 `running-config`。

**主要问题**

- FTP/TFTP/SCP 只验证 `copy ?` 中是否有 `ftp://`、`show ftp` 不报错，没有真正传输文件、校验大小/哈希、认证失败、传输中断。例：`03-ftp/func/0010`。
- FTP Server 只查 running-config，不验证 TCP 端口监听、客户端登录、上传/下载、权限、并发。例：`04-ftp_server/func/0010`。
- Telnet/SSH 只配置服务参数，没有实际登录、认证失败、cipher/version、超时。例：`07-telnet/func/0010`、`08-ssh/func/0010`。
- 用户管理只验证 `username ...` 出现在 running-config，没有权限级别、service-type、锁定、密码策略的实际验证。
- 证书用例实际查的是 `show license`，不是证书安装/校验/过期/CRL。例：`10-certificate/func/0010`。
- RPC API/HTTP 只查服务状态或配置，没有真实 API 调用、鉴权、错误码。
- 多处硬编码 `Version 3.4.0.3`、`Port: 80`，跨版本/非默认配置易误报。
- 没有负向用例；`07-telnet` 使能服务后不恢复。

**建议**

- P0：把只读 `show` 用例降级为 smoke/cli；补文件传输、SSH/Telnet 实际会话、证书生命周期、RPC/HTTP 请求四类行为用例。
- P1：补认证失败、权限拒绝、超时、断点续传、并发会话等负向场景；FTP/TFTP/SCP 用本地服务器 + 文件哈希。
- P2：把“连续多次查询 show version 返回一致”这类低价值用例合并或删除。

### 03-ETHERNET（207 个，72 个 traffic）

**优点**：VLAN 映射、QinQ、VLAN 子接口、MAC 表、LAG/hash、风暴控制等覆盖面较广，是 L2 模块中数据面用例最多的。

**主要问题**

- **33 个 func 全部 0 个 sender/checker**；LAG func 只查 `show channel-group summary`，MLAG 只配置 `peer-address` 并查状态，MSTP 只切换 `spanning-tree mode` 并查模式。
- MSTP 流量用例 `15-mstp/traffic/0010` 只查 `"Spanning Tree Enabled"`；`0020` 在发流前就 shutdown 主链路，没有故障前流量和切换时刻。
- MLAG 数据面用例没有真正经过 MLAG：`16-mlag/traffic/0010` 使用的拓扑中 A 的 LAG 经 A.PortB ↔ C.PortB 直接到 C，DUTB 不在必经路径。
- 风暴控制 trap 12 个文件高度模板化，标题有 `Sotrm`、`shtudown` 拼写错误；6 个 Falling 用例把 `addPktSender` 放在 `startCapture` 之前，Falling trap 可能在抓包开始前已经发生。
- 21 个 storm 文件使用 `burst_count: 1000000`，运行成本高且易丢包；trap 只匹配 OID 末段和数量，不校验 ifIndex、阈值、community/v3。
- 9 个 `01-action_shutdown` 用例让接口进入 errdisable 后不恢复，后续用例可能直接失败。
- 丢弃类用例缺少正向 baseline：interface shutdown、VLAN、voice VLAN、dot1q tunnel、L2 tunnel 等。
- 62 个文件没有显式 `jest.setTimeout`；VLAN 子接口的 telnet/ssh 用例只下发 `telnet`/`ssh` 命令，不校验登录结果；03 有 16 处 `sleep >= 20s`。
- QinQ 没有 0x88a8/802.1ad、选择性 QinQ、外层 CoS/DEI；环路检测 0 个 traffic。

**建议**

- P0：先修 storm-control errdisable 清理、补丢弃用例 baseline、替换 12 个 trap 模板为 `test.each`，并修正标题拼写。
- P1：补 LACP/MSTP/MLAG 故障倒换与收敛；补 VLAN/QinQ/voice VLAN/VLAN assignment 的报文级验证；为 telnet/ssh 子接口用例增加真实登录断言。
- P2：统一 L2 测试库（BPDU/LACPDU/LLDPDU 抓包与字段断言），补 802.1Q/802.1AX/802.1D 的边界与负向矩阵。

### 04-IP_SERVICE（36 个，0 个 func，2 个 traffic）

**现状**：26 个 cli、8 个 neg、2 个 traffic；DHCP/DNS/ARP Proxy 基本只验证配置和表项。

**主要问题**

- DHCP Client 只查 `ip address dhcp` 和 `show dhcp client` 表头，没有租约获取/续租/释放/NAK/超时。例：`04-dhcp_client/cli/0010`。
- DHCP Relay 只查 `show dhcp-server` 和 running-config，没有 DHCP Discover/Offer/Request/Ack 中继、option 82、服务器组故障。例：`05-dhcp_relay/cli/0010`。
- DHCP Server 只查地址池显示，没有客户端实际租约、池耗尽、冲突、租期。例：`06-dhcp_server/cli/0010`。
- DNS 只查 `show dns server` 和静态 host，没有真实查询、多个 server 切换、超时/否定响应。例：`07-dns/cli/0010`。
- ARP 只有 1 个 traffic（请求/应答），且期望应答只构造 `op/psrc/pdst`，没有校验 `hwsrc/hwdst`、以太网 MAC；ARP Proxy、免费 ARP、ARP 老化、冲突、ARP Inspection 都没有数据面。
- 0 个 `func` 类型本身就是信号：该模块把行为都塞进了 CLI 用例。
- 文档把 ARP traffic 写成“单设备 CLI 用例，无需额外拓扑”，与脚本使用拓扑不一致。

**建议**

- P0：用测试仪/本地服务搭 DHCP client/server/relay、DNS server、ARP 端点；先做租约/查询/代理三条正向链路。
- P1：补 DHCP 池耗尽、租期续租、Relay option 82、DNS 超时/多服务器、ARP 老化/冲突/免费 ARP。
- P2：把 ARP/DHCP/DNS 的协议报文和表项作为双观测面；补负向畸形报文。

### 05-IP_ROUTE（141 个文件 / 142 个 test，39 个含流量）

**优点**：全项目协议覆盖最强。OSPF LFA 文档和场景达到 RFC 5286/6571/8518 级别；BFD、OSPF 故障倒换、RNH、RIP/ISIS 路由学习、BGP 多实例都有一定覆盖；OSPF LFA 文档可作为全项目模板。

**主要问题**

- OSPF LFA 的 49 个文件是 **44 个 func + 5 个 cli**，不是 49 个 func；16 个流量断言写在 `_FUN` 文件里，没有 `traffic/` 目录，类型契约和目录筛选都失真。
- LFA 流量判据是开环的：`0160` 固定 `sleep(1000)` 后在发流约 4s 注入故障；`0200`、`0250` 同理。5000/6000 包按 1 包/ms 约 5–6s 发完，故障后只剩 1–2s 窗口；仪表启动稍慢，故障后可能已无报文，`expected_count` 直接通过。`GreaterThan(5000 - 50)` 没有测量实际发送间隔；`0210` 又用 `EqualTo(40000)` 做零丢包判定，容错为 0；`0250` 节点故障周期允许丢 7500 包。同一模块 SLA 口径不一致。
- `0270` 的 `test.failing` 会把任何失败都当作“已知缺陷”：连接失败、拓扑失败、ReadyCheck 超时、流量后端异常都会让期望失败，从而被 Jest 记为“通过”。
- BGP 多实例 24 个 func 中，0010~0040 只差少量 AS/标题，属复制粘贴；25 处 `"BGP state = Established"` 不绑定 neighbor；大量标题是“测试BGP多实例XXX”。
- BGP 属性用例只证明“写进去了”，不证明“优选了”：`0130` 配 local-preference 33333 后只在 `show ip bgp` 找字符串；`0120` route-map 只验证下一跳变化；`0150` default-originate 只验证默认路由出现。
- `0170/0180` 的 IPv4/IPv6 地址族只检查邻居 Established，没有通告前缀、BGP 表/RIB；`0180` 的 IPv6 前缀长度 `/24` 与 `/64` 不一致。
- PBR 有 2 个 traffic，但缺 match 不命中回落、deny 分支、`set interface`、不可达下一跳、VRF 内 PBR；prefix-list/route-map 是纯配置回显，没有策略行为。
- RIP/ISIS 只验证路由出现；ISIS func 连 `isis` 协议字符串都没有检查。
- 23/24 个 BGP func cleanup 只对接口执行 `switchport`，没有先 `no ip address`，容易残留 IP/路由。
- 16 个文件无显式 timeout；LFA 44 个 func、18,421 行、平均 419 行/文件、46 次显式 sleep 共 360s；全量回归成本很高。

**建议**

- P0：把 OSPF LFA 改为数据驱动场景表，邻居检查锚定 router-id；用序列号/时间戳证明最大连续中断 ≤50ms；只对已测量的性能断言使用 `test.failing`。
- P0：补 BGP best-path/FSM：local-pref/AS-path/MED 竞争、Connect→OpenSent→OpenConfirm→Established、Hold Timer/auth/passive/TTL；合并 0010/0040。
- P1：补 BGP 选路/GR/路由反射/策略、OSPF LSA/区域/认证、ISIS Level/认证/FRR、RIP 定时器/认证；PBR/route-map/prefix-list 增加数据面。
- P2：增加 route scale、neighbor scale、收敛时间统计；把“配置 LDP 功能”“测试VRF”“测试静态路由”这类标题全部重写。

### 06-MULTICAST（35 个，4 个 traffic）

**现状**：31/35 无多设备拓扑；大量 `show ip mroute`/`show ip igmp` 配置查询。

**主要问题**

- 15 个 func 全部是“配置 + show”；7 个 CLI 全部 `show running-config`；4 个 traffic 全部依赖静态组/静态 RP。
- IGMP Snooping 静态组用例可能因默认泛洪而假通过：`05-igmp_snooping/traffic/0010` 只在 PortB 配静态组，A→B 期望 10 包；即使 snooping 未生效，未知组播默认泛洪到 PortB 也会通过。没有非成员端口隔离、动态 Report/Leave。
- PIM-SM `03-pim_sm/traffic/0010` 中 DUTA 既是 RP 又是源侧 DR，接收侧用静态组；没有 `(*,G)`/`(S,G)`、RPF、SPT、Register/Join-Prune 观测。
- PIM-DM 只有正向 10 包，没有 prune/graft/assert/RPF 失败。
- `01-ip_multicast_route/func/0030` 在空表上执行 `clear ip mroute *` 再断言 `Total 0 routes`，属于空表自证。

**建议**

- P0：用测试仪模拟 source/receiver，补 IGMPv2/v3 动态加入/离开、PIM-SM 共享树/SPT、RPF 失败、错误 RP 等负向场景。
- P1：为每个 mroute 用例增加 `(S,G)`、上游/下游接口、TTL、丢包/复制计数；MVR 改为动态接收端口。
- P2：补组播收敛、老化、规模和多实例。

### 07-SECURITY（132 个文件 / 133 个 test，20 个 traffic）

**现状**：60 个 cli、31 个 neg、20 个 func、20 个 traffic；ACL CLI 14 个文件，安全数据面占比低。

**主要问题**

- **ACL log 用例存在“零断言通过 + 持久污染”**：`04-access_control_list/cli/0100` 检测到 `acl log entry is full` 时直接 `console.warn` + `return`，后面的 `expect` 完全不执行；同文件 `test.failing` 反复创建/删除 140 个含 log 的 ACL，按注释会泄漏 128 个 log 表项，跑一次后功能用例下次进入 `full` 分支并跳过。
- 47/60 个 CLI 只验 running-config；10 个“满参数 ACL”只验回显，不验证匹配/方向/默认动作/分片/计数/日志。
- 10 个仅含 `expected_count: 0` 的流量文件里，只有 3 个在同用例内同时有 0 和 >0；4 个连独立正向流量用例都没有：`01-port_security/traffic/0010`、`12-arp_inspection/traffic/0010`、`15-private_vlan/traffic/0010`、`17-port_isolation/traffic/0010`。
- 端口安全 `maximum 0` 语义自相矛盾：`spec/0010` 标题写“0（不限制）”，`traffic/0010` 却用 `maximum 0` + 静态 MAC 期望丢弃；没有 protect/shutdown/errdisable、aging、sticky、per-VLAN、违规计数。
- ARP Inspection/DHCP Snooping/IPSG 缺 trust 口正向、binding 表、合法放行；只有“全 untrusted → 丢弃”一条路径。
- Private VLAN/Port Isolation 只测一个矩阵单元；没有 promiscuous/community/isolated 两两组合、L3 网关、trunk。
- ACL traffic 只有 ingress `any`/`dst-port` 的极简规则；4 个 ACL traffic 中 2 对完全重复。没有 egress、VLAN ACL、global ACL、control-plane ACL；没有 TCP flags/established、ICMP type/code、DSCP/ECN、packet-length、首片/非首片、implicit deny、命中计数、log 实际产生。IPv6/MAC/MPLS/UDF/ARP ACL 全部 0 个 traffic。
- Time-Range 使用 `periodic 00:00 daily to 23:59`，永远有效；DDoS 只查计数 >0；CoPP 只查 policy-map 配置。
- 26/31 个 neg 只匹配 `/Invalid input/`，不校验具体原因、不做执行前后 running-config diff、不检查残留；`04/neg/0010` 与 `0020` 完全重复。
- `10-dot1x`、`11-guest_vlan`、`16-aaa` 只有 `.gitkeep`，但 FEATURE_POINTS 仍把它们计入“当前用例数”。

**建议**

- P0：修 ACL log 的零断言与污染；所有 drop 用例补同例正向 baseline；ACL 数据面字段矩阵（先 IPv4 extended，再 IPv6/MAC/MPLS/UDF/ARP）。
- P1：补 DHCP Snooping trust + binding → ARP Inspection 合法/伪造/trust → IPSG ip-mac/ip-vlan；Private VLAN/Port Isolation 两两组合；time-range 窗口外、DDoS 阈值前后、CoPP conform/exceed。
- P2：负向 oracle 统一为“精确错误关键字 + running-config diff + 无残留”；补 MACsec、802.1X/AAA。

### 08-DEVICE_MANAGEMENT（27 个，1 个 traffic）

**主要问题**

- 系统日志只验证配置和 `clear logging buffer`，没有产生日志、严重级别、远程 syslog、速率限制、日志内容。
- 镜像只有 1 个入口镜像 traffic；没有出方向、双向、VLAN 镜像、RSPAN/ERSPAN、过滤、过载。
- **镜像负向用例有模板字符串错误**：`03-mirror/neg/0010` 使用双引号 `"monitor session 100 destination interface ${Port.B}"`，`${Port.B}` 不会插值，设备是因为“接口名字面量非法”才报错，不能证明 session 100 越界被拒绝。
- STM 只查 `Next profile is`，没有重启/应用后的容量和转发表验证。
- BootRom、启动诊断、重启记录基本是 show 表头；没有真实重启、启动失败、恢复。
- Smart Config 只验证配置开关，没有 ZTP 流程。

**建议**

- P0：修镜像负向插值错误；补镜像方向/VLAN/远程镜像和报文级断言；系统日志用 syslog collector 验证内容/级别。
- P1：把 reboot/bootrom/启动诊断放到独立 destructive suite，验证启动失败恢复；STM 验证 profile 变更后的容量/行为。
- P2：Smart Config 备份/恢复、配置回滚。

### 09-NETWORK_MANAGEMENT（91 个，5 个 traffic）

**主要问题**

- SNMP 只有 8 个 CLI，验证 community/view 配置，没有 GET/GETNEXT/WALK/SET、v2c/v3 认证加密、trap/inform、错误码。
- NTP 只验证配置和 `clear ntp statistics`，甚至把 `"clock is unsynchronized"` 当作预期；没有实际同步、stratum、认证、server 切换。
- LLDP 只查本地全局状态/统计表头，没有邻居学习、TTL 老化、TLV、fast start。
- sFlow/IPFIX 只验证 UDP 端口 6343/2055 收到包，没有解码采样头、模板/数据记录、采样率、字段内容。
- RMON 只查统计表头，没有 history/alarm/event 阈值；L2 ping 只查本机。
- PTP 只有 CLI/neg/spec，没有 master/slave、Sync/Delay、BMCA。
- sFlow/LLDP 清理会遗留 agent/采样率/全局 disable 状态。

**建议**

- P0：补 SNMP manager（GET/WALK/TRAP）、NTP server 同步、LLDP 邻居；sFlow/IPFIX 做报文解码而不是只看端口。
- P1：补 RMON alarm/event、PTP 时间同步、网络诊断外部目标/失败路径；把 PTP 不支持项标 Blocked。
- P2：补 telemetry 规模、采样精度、collector 故障。

### 10-TRAFFIC_MANAGEMENT（55 个，9 个 traffic）

**主要问题**

- 30 个 cli，QoS 以 class-map/policy-map 配置回显为主；9 个 traffic 实际只有约 6 个不同场景：`class_map/traffic/0010=0020`、`policy_map/traffic/0010=0020`、`application/traffic/0010=0020` 字节级重复；`combination/traffic/0010` 与 `07-SECURITY/03-time_range/traffic/0010` 完全相同。
- policer 用例发送 10000 包，只断言 `LessThan(5000)`；没有无策略 10000 包基线、没有 conform/exceed/violate 计数、没有 `show policy-map interface` 丢弃统计。
- 队列/调度/整形/WRED/ECN/统计全部缺失；`qos shape rate`、`queue-limit`、`random-detect` 都只查 running-config。
- 30 个文件只断言 running-config。

**建议**

- P0：把重复 traffic 合并为 `test.each`，用精确速率/丢包/时延判据替代 `LessThan(5000)`。
- P1：补分类/标记/限速/整形/队列/调度/ECN 的数据面矩阵；验证 counters 和 DSCP/COS/EXP 字段。
- P2：补 QoS 规模、组合场景、MPLS QoS 与 18-IL 联动。

### 11-IPV6_SERVICE（17 个，2 个 traffic）

**主要问题**

- 隧道用例只查 `show interface tunnel` 的封装/源/目的/状态，没有 ISATAP/6to4/manual/GRE 的封装/解封装流量、MTU/分片、路由。
- NDP 只配置 RA 间隔/生命周期/静态邻居并查状态，没有 RS/RA/NS/NA、DAD、前缀/标志、代理。
- DHCPv6 Relay 的 2 个 traffic 是较好的报文级用例，但 Interface-ID 硬编码 `00000001`，换端口/平台会失效；没有多服务器/故障切换/畸形报文。

**建议**

- P0：补隧道内外层报文抓包；补 NDP RS/RA/NS/NA 和 DAD。
- P1：扩展 DHCPv6 Relay option、多个 server、失败切换；补隧道 MTU/分片/ACL。
- P2：补 IPv6 过渡技术组合和规模。

### 12-IPV6_SECURITY（16 个，2 个 traffic）

**主要问题**

- 8 个 neg、3 个 func；DHCPv6 Snooping 有 2 个 traffic（较好），但 ND RA Guard、ND Snooping 基本是“当前版本不支持”的负向用例。
- 更严重的是，两个 `cli` 用例先尝试 enable，再断言 running-config 中“没有残留”；设备一旦支持该特性，用例会反向失败，等于把“不支持”写成回归契约。
- 没有 IPv6 ACL 数据面；没有 RA Guard/ND Snooping 的信任/非信任、RA/NS/NA 过滤、绑定表。

**建议**

- P0：不支持的命令改为 `test.skip`/Blocked，不计入有效覆盖；确认能力后再补 ND Guard/Snooping。
- P1：补 DHCPv6 Snooping 绑定表、trust/untrust、option 18/37、伪造 server/client；补 IPv6 ACL 数据面。
- P2：补 RA Guard 与 DHCPv6/ND 联动。

### 13-IPV6_ROUTE（26 个，4 个 traffic）

**主要问题**

- OSPFv3 的 3 个 func 只创建进程、配置 router-id、查 `show ipv6 ospf`，没有邻居、LSDB、路由学习、转发。
- RIPng 有 1 个较好的流量用例，但依赖静态邻居绕过 ND；IPv6 静态路由有 2 个流量用例；PBR/prefix-list 以配置/查询为主。
- prefix-list 只查 `show ipv6 prefix-list` 文本，未验证对重发布/路由安装的实际过滤效果。

**建议**

- P0：补 OSPFv3 邻居 Full、LSDB、区域、SPF、收敛和流量；这是该模块最大缺口。
- P1：补 RIPng 定时器/水平分割/认证、IPv6 PBR 数据面、prefix-list 过滤。
- P2：补 IPv6 路由规模/双栈/MTU/分片。

### 14-IPV6_MULTICAST（24 个，2 个 traffic）

**主要问题**

- 13 个 func，PIMv6-SM 只配置 sparse-mode/静态 RP/SPT 阈值并查状态，没有 PIMv6 邻居、Register、SPT、RPF、mroute 转发。
- MLD 只配置版本/查询间隔/健壮变量，没有动态加入/离开、querier、snooping 组表。
- MLD Snooping/MVR6 各 1 个 traffic，覆盖面很窄；MVR6 配置 `source-address fe80::1`，报文源却是 `2001::2`，source-address 语义未被验证。

**建议**

- P0：用测试仪补 MLDv1/v2 加入/离开、PIMv6-SM 共享树/SPT、RPF 失败、mroute 转发。
- P1：补 MVR6 动态接收、老化、查询器选举。
- P2：补 IPv6 组播收敛和规模。

### 15-VPN（27 个，3 个 traffic）

**优点**：VRF 同/跨 VRF 转发（2 个 traffic）、GRE 隧道流量和 ping（1 个 traffic + 1 个 func）是较好的行为用例。

**主要问题**

- VRF 隔离用不同网段（10.0.1.0/24 vs 10.0.2.0/24），没有证明“相同前缀在不同 VRF 可共存且互不泄漏”。
- ERSPAN 8 条全部只查 `show interface tunnel`/running-config，没有镜像流量、ERSPAN 头、会话/截断。
- GRE 没有 key/checksum/sequence/keepalive、MTU/分片、递归路由、ACL；只抓内层，不抓外层 `proto=47`。
- 15 个 cli；VRF 路由泄露、RD/RT 导入导出、重叠前缀、协议联动都没有数据面。

**建议**

- P0：ERSPAN 补真实镜像流量和头部字段；GRE 补 key/keepalive/MTU/分片；VRF 用重叠前缀验证隔离。
- P1：VRF 补 route leaking、RT import/export、跨 VRF 负向。
- P2：补隧道规模、HA、故障恢复。

### 16-RELIABILITY（80 个，7 个 traffic）

**优点**：BFD 会话建立/故障 Down（`14-ip_bfd/func/0020`、`0030`）、VRRP Master ARP 应答和 BFD tracking（`12-vrrp/func/0080`）、ERPS/CPU traffic 说明该模块已有少量真实行为用例。

**主要问题**

- 73/80 无数据面；Smart-Link、Multi-Link、Monitor-Link、Track、IP SLA、EFM OAM、CFM、UDLD 都没有故障倒换/协议报文验证。
- ERPS traffic 采用“手工 shutdown 主链路 + 手工恢复备链路 + 等 10s 再发包”，没有 R-APS、Guard/WTR/Hold-off、收敛时间、单/多点故障。
- VRRP 只有 1 个 traffic（Master ARP 应答），没有主备选举、抢占、认证、Track 联动、多组、GARP、虚拟 MAC 转发。
- BFD 只有单会话 Up/Down，没有检测时延、echo/multihop/VRF/flap/恢复。
- G.8031/G.8032 为 0 用例；16-varp README 统计为 0，实际只有 1 个“IPv6 VARP 不支持”的负向。

**建议**

- P0：把“配置即通过”的可靠性用例改为故障注入 + 流量 + 收敛时间；先做 Smart-Link/Multi-Link/Monitor-Link/Track 的倒换。
- P1：ERPS 增加 R-APS 抓包、WTR/Guard、单/多点故障、<50ms 判据；VRRP 增加主备/抢占/认证/Track；BFD 增加 timer/multiplier/echo/auth。
- P2：补 G.8031/G.8032、CFM/EFM/UDLD 协议报文和规模。

### 17-NETWORK_VIRTUALIZATION（33 个，8 个 traffic）

**优点**：VXLAN 7 个 traffic + EVPN 1 个 traffic，数据面覆盖在虚拟化模块中相对最好。

**主要问题**

- VXLAN traffic 主要验证内层报文，未验证外层 UDP/VXLAN 头、VNI、VTEP、保留字段、MTU/分片。
- 只有广播和已知单播，无未知单播/组播、head-end replication、VNI 隔离/错配。
- EVPN 只有 1 个 traffic，控制面 type 2/3/5、RT/RD、MAC mobility、多归/多活覆盖不足；EVPN func 依赖 20～25s 固定 sleep。
- NVGRE/GENEVE 只有 CLI/neg；OVSDB 只有 2 个“不支持”负向。
- VXLAN ACL/QoS 的 2 个 drop 用例没有正向 baseline。

**建议**

- P0：给 VXLAN drop 用例加正向 baseline；增加外层头/VNI/VTEP 字段断言。
- P1：补 EVPN type 2/3/5、MAC mobility、多归、RT 变更；补 NVGRE/GENEVE 功能或 Blocked。
- P2：补 VXLAN/EVPN 规模、HA、MTU/分片。

### 18-INTELLIGENT_LOSSLESS（13 个，0 个 traffic）

**主要问题**

- 0 个 traffic；PFC 只查使能状态、死锁检测状态和统计表头；ECN 只查 policy-map 配置；EFD 只查 `show efd configuration`。
- 没有 Pause 帧、优先级、死锁检测/恢复、ECN CE 标记、WRED 阈值、EFD 检测/重定向/老化等任何数据面行为。
- PFC 统计只断言表头和端口名，不验证 RxPause/TxPause >0；ECN 只查 max 阈值，不验证 min 阈值/CE 标记。

**建议**

- P0：这是全项目最明显的“特性类型与用例类型不匹配”模块，必须补 PFC/ECN/EFD 流量用例。
- P1：PFC 补 Pause 帧抓包、优先级、非对称、死锁；ECN 补拥塞标记/WRED；EFD 补 TCP-only、重定向、老化。
- P2：与 10-QoS 联动，补过载/队列/缓存场景。

### 19-MPLS（107 个文件 / 109 个 test，47 个 traffic）

**优点**：LDP/VPLS/VPWS/L3VPN、静态 LSP、MPLS 接口、VLAN 映射、BPDU AC 等覆盖面较全，47 个 traffic 是全项目最多。

**主要问题**

- 负载分担 18 个文件约 5062 行，全部是复制粘贴：`07-mpls_load_balance/traffic/0010` 只断言 `unicastA > 500 && unicastC > 500`，没有总收包数、每成员比例、flow→成员映射，也没有“关闭 hash/换 hash 字段”的对照组。
- `0150` 同时改变 VLAN 100/101 和 inner ether-type `0x0800/0x0801`，无法判断分布由哪个字段决定；`0130/0150` 固定 `sleep(30s)`。
- L3VPN traffic `06-l3vpn/traffic/0010` 通过 CLI `ping vrf` 后只检查 ARP 报文，不检查 ping 0% loss/ICMP 回包；而 L3VPN func 的 `ping ... 0% packet loss` 反而更直接。
- 全 MPLS 目录中 `show ldp fec`、`show ldp lsp`、`show ldp downstream/upstream`、`show ldp igp sync` 调用次数为 0；没有 FEC→标签绑定、入/出标签、LSP 是否真正建立。
- 全 MPLS traffic 中 `setMPLS` 调用次数为 0；静态 LSP、VPLS、VPWS 的 checker 都只构造 Ethernet/IPv4，未抓取标签栈、TTL、显式空标签、PHP、PW label/VC state/control-word。
- MPLS QoS 只有 5 个 CLI，没有 EXP/TC 标记、队列/统计；MPLS SR 只有 2 个“不支持”负向。
- 1K VPLS 规格用例只数 running-config 行数，没有 `show mpls vpls` 运行态数量、AC 绑定状态和抽样流量。
- 20+ 处文档标题与脚本不一致，至少 3 处语义相反；33/109 个标题以“测试/验证/检查”开头。

**建议**

- P0：重写负载分担为 `test.each`，每个 hash 字段用“变化该字段”的报文 + 无负载分担对照 + 分布比例判据；L3VPN traffic 改为检查 ping/ICMP 和标签转发。
- P1：补 MPLS QoS 流量、标签栈/PHP/TTL/ECMP、VPLS MAC 学习、VPWS raw/tagged、L3VPN route leaking；修正清理顺序。
- P2：MPLS SR 标 Blocked 或补功能；统一标题/文档；补规模/HA。

### 20-STACKING（4 个，全部 neg）

**主要问题**

- 4 个用例全部断言“当前设备不支持 stack enable / stack member / linecard remove / dual-master”，没有堆叠组建、主备选举、优先级、成员增删、线卡移除、双主检测、分裂/合并、升级、倒换流量。
- 3 条负向命令与实际 CLI 不一致：
  - `stack member 2` / `stack priority 200`，实际应为 `stack slot ...` / `stack slot ... priority ...`；
  - `stack linecard remove 1`，实际应为 `stack release slot ...`；
  - `stack dual-master detection enable`，实际应为 `stack dual-active detect mode direct|lacp`。  
  因此即使设备支持堆叠，这些用例也会因语法错误返回 `Invalid input` 而“通过”，不能证明“不支持堆叠”。
- `misc/stack` 的 34 个用例只是 `stack connect slot 2` 后执行 ACL/QoS CLI，不是堆叠行为。
- `20-STACKING` 在 default regression 中，而 `stack` 套件只跑 `misc/stack`；套件划分与模块含义不一致。
- 文档索引显示 20-STACKING 0 个脚本，实际有 4 个。

**建议**

- P0：把 4 个“不支持”用例改为 `test.skip`/Blocked，并从有效覆盖统计中剔除；修正 CLI 语法。
- P1：若能提供堆叠环境，建立真正的 stack suite：组建/主备/双主/线卡/分裂合并/升级/流量。
- P2：把 `misc/stack` 的 ACL/QoS 用例归回 feature 或明确标注“stack slot 2 CLI”，不要冒充堆叠覆盖。

### misc/bugfix（27 个文件 / 30 个 test，3 个 skip）

**主要问题**

- `bugfix/2900` 整个文件是 `test.skip`，标题说 3000 条 VPNv4，TODO 却写“1k 条”，未执行。
- `bugfix/2987` 1208 行，只有 1 个 active test；`sleep(10s)` 后没有 `ExecRetMatch`/`addPktChecker`/`ReadyCheck`，两个 `test.skip` 恰好跳过“修改/恢复 RT”的缺陷核心步骤。
- `bugfix/vxlan-xxx` 924 行，只验证“配置下发成功”，固定 `sleep(120s)`，无路由/tunnel/流量校验。
- `bugfix/3075` LDP 期望 IP 与配置不一致（配置 `11.1.1.1/11.3.1.1`，检查 `11.11.1.1/11.11.4.4`）；1K VPLS 循环每个 `ExecCustom` 直接 `return true`。
- `bugfix/3117` 在 DUTB 上读计数器，但配置和流量在 DUTA；断言 `unicastA == 1200 || unicastC == 500` 使用 `||`，`A=1200, C=0` 也会通过，正好与“负载分担”目标相反。
- `bugfix/2914` 标题说“重启中间节点”，实际没有 reboot，只配置 hash 顺序 + `sleep(30s)`。
- 27 个 bugfix 文件中 26 个没有 `jest.setTimeout`；共 73 次 `sleep`；`3162` 12 个文件 1723 行，仍使用 23 次 10s + 20 次 3s。
- bugfix 没有 suite/脚本：`config/suites/regression.json` 只包含 `test/feature/**`，没有 bugfix suite，`package.json` 也没有 `npm run bugfix`。

**建议**

- P0：修 no-op/错误断言（2987、vxlan-xxx、3075、3117、2914、2900）；新增 `config/suites/bugfix.json` + `npm run bugfix`。
- P1：去 sleep 化；把 3162 合并为 `test.each`；把 2987 拆成“配置、变更 RT、校验、恢复”四阶段。
- P2：缺陷号/版本号放入 `describe` 或元数据；每个缺陷补“前置条件、复现步骤、预期、证据、清理”。

### misc/stack（34 个）

**主要问题**

- 34 个用例全部只查 `show running-config`，0 个 sender/checker，0 个 `ReadyCheck`。
- 唯一真实价值是 master→standby 配置同步；但仍没有 master 侧回读、没有确认 `stack connect slot 2` 成功、没有同步等待/重试、删除后未回 standby 确认清除。
- 没有堆叠启动、主备选举、成员增删、线卡移除、双主检测、分裂/合并、standby 重启、master 切换。
- 文档自己写明“只下发配置并校验回显，不打流、不抓包”。

**建议**

- P0：把 `stack connect` 改为专用 action，增加同步等待、master/standby 双面校验。
- P1：选代表性 ACL/QoS 用例补数据面；补负向/边界。
- P2：参数化 34 个变体；不要把 CLI 同步用例当作堆叠可靠性套件。

### examples（3 个）

**主要问题**

- `example-0001` 构造了 TCP/ARP/UDP/IPv6 四个报文，实际只发送 `packet3`，且没有 checker。
- `example-0002` 只有 `addPktChecker`，没有 `addPktSender`，也没有 `startCapture`，按当前抓包契约不能独立运行。
- `example-0003` 相对完整，但依赖固定 `sleep(12s)` 和精确 5000 包，环境慢会少包。
- README 对 0001/0002 的描述与实际行为不一致。

**建议**

- P0：修 0001/0002；0001 要么发送全部 4 个报文并分别 checker，要么改标题；0002 增加 sender + startCapture。
- P1：0003 改为确定性等待；增加字段级断言。
- P2：补一个 MPLS 标签栈示例，作为 MPLS 用例入门模板。

---

## 五、建议的统一用例设计基线

### 1. 类型契约（必须可 lint）

| 类型 | 必须包含 | 不应包含 |
|---|---|---|
| `cli` | 命令接受/回显/返回值 | 数据面、协议邻居、流量 |
| `func` | 至少一个协议状态/表项/转发行为 | 只查 running-config |
| `traffic` | sender + checker，或 sender + 计数器 baseline + 增量 | 只查接口 up/error-disabled |
| `neg` | 具体错误原因 + 无残留配置 | 只匹配 `/Invalid input/` |
| `spec` | profile capacity 参数 + 边界值 | 硬编码 4094/1000/1024 |

### 2. 每个用例必须写清的设计字段

- 用例 ID、标题、优先级、profile、拓扑；
- RFC/UG 条款（不能写“对应章节”）；
- 前置基线（配置/表项/邻居初始状态）；
- 配置步骤、触发/故障注入、等待条件；
- 至少 3 个观测面：协议报文、协议状态、表项、转发、计数/告警、恢复/资源；
- 明确 `Pass / Fail / Blocked` 判据、单位和比较方向；
- 清理命令 + 清理后反向校验；
- 证据路径（show 回显、pcap、日志、计数器）。

### 3. 丢弃类用例统一模板

```text
1) 同拓扑、同报文、同发送参数：先验证可转发（baseline 必须通过）
2) 应用 ACL/隔离/安全策略
3) 再发同报文：验证 expected_count = 0
4) 验证计数器/日志/trap 有对应增量
5) 清理策略，恢复 baseline
```

没有第 1 步的 drop 用例，不应算有效覆盖。

### 4. 协议类用例统一模板

```text
1) 邻居/会话建立：锚定 neighbor/router-id/interface
2) 协议报文抓包：字段、定时器、状态机
3) 表项/路由/LSDB/FDB：精确条目 + 下一跳/出接口
4) 数据面：发送流量 + 丢包/时延/封装字段
5) 故障注入：记录时间戳，ReadyCheck 等待状态变化
6) 恢复：邻居/路由/流量恢复，清理后无残留
```

### 5. 清理与隔离

- `afterEach` 做配置快照/差异恢复；
- `CleanConfig` 允许忽略“not configured”，但必须单独 `VerifyAbsent`；
- 清理顺序：业务路由 → 接口/隧道/Loopback → 协议 → VRF → 接口回二层；
- 失败时保留现场（已有 `PRESERVE_SCENE`）但要与自动恢复区分；
- 对 errdisable、storm-control、VRF、隧道、ACL 等容易残留的特性做专项清理检查。

### 6. 套件与标签

建议拆分：

| 套件 | 内容 | 触发 |
|---|---|---|
| smoke | P0 + 基础连通 + 关键邻居，目标 <20 分钟 | 每次提交 |
| protocol | 控制面协议状态/表项 | 每日 |
| dataplane | 流量/封装/转发 | 每日或 nightly |
| resilience | 故障注入/倒换/恢复 | nightly/weekly |
| spec | 容量/边界/规模 | weekly/monthly |
| bugfix | 缺陷回归 | 每次缺陷修复/ nightly |

标签建议：`@p0`、`@p1`、`@traffic`、`@destructive`、`@slow`、`@profile:ipv6`。

---

## 六、优先级与实施路线

### P0：先让结果可信（1～2 周）

1. **处理“不支持即通过”**：`20-STACKING`、`12-IPV6_SECURITY` ND Guard/ND Snooping、OVSDB、MPLS SR、ARP Host Route、VARP、PTP 不支持项改为 `test.skip`/Blocked。
2. **补 21～22 个 drop 用例的正向 baseline**：端口安全、端口隔离、VLAN/voice VLAN、interface shutdown、VRF 隔离、VXLAN ACL/QoS 等。
3. **修 32 个 traffic 用例的 checker/计数器判据**：优先 18 个 MPLS 负载分担、9 个 storm-control shutdown。
4. **修清理残留**：storm-control errdisable、L3VPN/VRF 清理顺序、telnet 服务、sFlow agent/采样率、LLDP 全局状态、无保护的 `afterAll`。
5. **修文档/索引**：顶层 README 数量、docs 模块统计、573 个 ID 不一致、57 个标题不一致；修 `gen-doc-index` 的统计逻辑。
6. **加最小门禁**：禁止 `test.only`；traffic 必须有 checker；neg 必须精确错误；P0/smoke 标签；stale profile exclude 检查。
7. **修 ACL log**：`0100` 的 `full` 分支改 skip/Blocked；泄漏测试独立 DUT；CI 把“0 个断言”作为失败规则。
8. **修 `0270` xfail**：只对已测量的性能断言使用 `test.failing`；setup/连接/超时必须真实失败。
9. **修 MPLS 负载分担/L3VPN traffic**：字段隔离矩阵、总出包数/成员比例、L3VPN ping/ICMP 断言。
10. **修 bugfix suite**：新增 `config/suites/bugfix.json` + `npm run bugfix`；修 2987/3117/3075/vxlan-xxx/2900。

### P1：补关键行为覆盖（1～2 个月）

优先模块：`07-SECURITY`、`16-RELIABILITY`、`06-MULTICAST`、`10-TRAFFIC_MANAGEMENT`、`18-INTELLIGENT_LOSSLESS`、`09-NETWORK_MANAGEMENT`、`04-IP_SERVICE`、`02-BASIC`。

重点补齐：

- ACL/端口安全/DHCP Snooping/ARP Inspection/IP Source Guard/CoPP 的数据面；
- Smart-Link/Multi-Link/Monitor-Link/Track/ERPS/VRRP 的故障倒换；
- IGMP/PIM/MLD/PIMv6 的动态成员和 mroute；
- QoS 的分类/标记/限速/队列/调度；
- PFC/ECN/EFD 的流量行为；
- SNMP/NTP/LLDP/sFlow/IPFIX 的协议交互；
- DHCP/DNS/ARP/FTP/SSH 的真实服务交互；
- OSPFv3、PIMv6、ERSPAN 的报文/转发；
- BGP best-path/FSM、prefix-list/route-map 实际策略。

### P2：重构与规模化（季度）

- 把 OSPF LFA、BGP 多实例、ACL CLI、storm-control、MPLS LB、QoS 等模板族改为 `test.each` + fixture；
- 补 profile capacity，spec 用例改为参数化；
- 补吞吐/时延/抖动/规模/浸泡/重启/资源耗尽；
- 补 G.8031/G.8032、802.1X/AAA、堆叠真实场景；
- 建 nightly 自托管 runner、JUnit/JSON、pcap/日志 artifact、flake 趋势和模块覆盖率仪表盘；
- 扩展 `PacketBuilder`：VXLAN/GRE/ICMPv6 ND/DHCPv6/MLD/PIM/BFD 等结构化层。

---

## 七、附录：关键证据索引

### 1. 假通过/空断言

- `test/feature/07-SECURITY/04-access_control_list/cli/0100-SECURITY-ACL_LOG_CLI.test.ts`：ACL log 满时 `return`，零断言通过；泄漏测试污染设备。
- `test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/func/0270-IP_ROUTE-OSPF_LFA_FUN.test.ts`：`test.failing` 包住整个用例，环境失败也会“通过”。
- `test/feature/07-SECURITY/01-port_security/traffic/0010`：只有 drop，没有授权 MAC 正向。
- `test/feature/07-SECURITY/17-port_isolation/traffic/0010`：只有隔离组 drop，没有普通口正向。
- `test/feature/03-ETHERNET/01-interface/traffic/0010`：只有 shutdown drop，没有未 shutdown 正向。
- `test/feature/15-VPN/01-vrf/traffic/0020`：跨 VRF 隔离使用不同网段，没有重叠前缀。
- `test/feature/06-MULTICAST/05-igmp_snooping/traffic/0010`：静态组可能因默认泛洪而通过。
- `test/feature/19-MPLS/02-mpls_basic/07-mpls_load_balance/traffic/0010`：只断言两个成员 `>500`，没有 hash 归因。
- `test/feature/19-MPLS/06-l3vpn/traffic/0010`：只查 ARP，不查 ping/ICMP。
- `test/misc/bugfix/3117/bug_3117.test.ts`：在错误 DUT 读计数器，`||` 断言允许全走一个成员。

### 2. 清理/隔离

- `test/feature/03-ETHERNET/12-storm_control/01-action_shutdown/traffic/**`：errdisable 后不恢复。
- `test/feature/19-MPLS/06-l3vpn/**`：先 `no ip vrf`，后解除接口 VRF 绑定。
- `test/feature/02-BASIC/07-telnet/func/0010`：使能 telnet 服务后不恢复。
- `test/feature/09-NETWORK_MANAGEMENT/08-sflow/**`、`09-lldp/**`：清理遗留 agent/采样率/全局状态。
- `test/misc/bugfix/2987/bug_2987.test.ts`：1208 行、固定 sleep、核心步骤被 skip。

### 3. 类型/模板/重复

- `test/feature/03-ETHERNET/12-storm_control/02-action_trap/traffic/**`：12 个模板文件，标题含 `Sotrm`。
- `test/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/func/0010` 与 `0040`：仅标题不同。
- `test/feature/10-TRAFFIC_MANAGEMENT/01-qos/01-class_map/traffic/0010` 与 `0020`：字节级重复。
- `test/feature/10-TRAFFIC_MANAGEMENT/01-qos/04-combination/traffic/0010` 与 `07-SECURITY/03-time_range/traffic/0010`：完全相同。
- `test/feature/07-SECURITY/04-access_control_list/traffic/0010` 与 `0040`：重复。
- `test/feature/19-MPLS/02-mpls_basic/07-mpls_load_balance/traffic/**`：18 个模板文件。

### 4. 文档/索引

- `README.md`：default 140 / MPLS 203，与实际 998 / 1107 不符。
- `docs/test-cases/feature/03-ETHERNET/README.md`：33 / 207。
- `docs/test-cases/feature/09-NETWORK_MANAGEMENT/README.md`：9 / 91。
- `docs/test-cases/feature/15-VPN/README.md`：3 / 27。
- `docs/test-cases/feature/16-RELIABILITY/README.md`：48 / 80。
- `docs/test-cases/feature/20-STACKING/README.md`：0 / 4。
- `docs/test-cases/feature/05-IP_ROUTE/README.md`：88 / 141。
- `docs/test-cases/feature/07-SECURITY/README.md`：47 / 132。
- `script/gen-doc-index.js`：只统计含 README 的 docs 子目录，导致 `check:docs-index` 自洽通过。
- `docs/test-cases/feature/19-MPLS/01-ldp/cli/0010-MPLS-LDP_CLI.md`：文档写“拒绝不支持命令”，脚本却是“可创建”。

### 5. 套件/CI

- `config/suites/regression.json`：只包含 `test/feature/**`，不包含 `misc/bugfix`。
- `config/suites/stack.json`：只包含 `test/misc/stack/**`，不包含 `test/feature/20-STACKING`。
- `config/profiles/*.json`：`capacity` 全部为 `{}`；`default` 排除两个不存在的 0310/0320 文件。
- `.github/workflows/ci.yml`：只做 commit-msg + 静态检查；设备用例未接入 CI。
- `package.json`：没有 `bugfix` 脚本；`jest-junit` 依赖未使用。

---

## 八、一句话总结

当前项目已经具备“跑起来”的工程基础，但距离“能证明协议正确、转发正确、异常可控”的测试体系还有明显差距。  
**下一步最值得投入的不是继续增加文件数，而是：**

1. 让已有用例**可信**（baseline、checker、cleanup、文档一致）；
2. 让用例**分层可运营**（smoke/protocol/dataplane/resilience/spec）；
3. 让关键模块**从配置回显转向协议报文 + 转发行为 + 故障倒换**。

如果只能先做三件事：

1. 修掉 `expected_count: 0` 空捕获假通过和 ACL log 零断言；
2. 给所有 drop 用例加同例正向 baseline；
3. 把 MPLS 负载分担、LFA 流量判据、BGP best-path/FSM 重做成可判定矩阵。

---

## 九、环境与阻塞项（2026-12-11 更新）

### 1. 测试仪端口

- Renix `5/1`、`5/2` 可用，适合 VLAN、MPLS、EVPN 等需要精确构造/校验报文头的场景。
- Scapy 端口（`172.16.9.110` 的 23/24、`172.16.9.106` 的 32）可用，但抓包会丢失 VLAN 信息；VLAN 相关判定必须使用 Renix 发流并读取 DUT 接口计数器，不能依赖 Scapy 抓包结果。
- Renix `3/13`、`3/14` 预约仍返回 “did not come online”，依赖这两个端口的 AC 出口场景保持阻塞。

### 2. 用例阻塞

| 用例 | 状态 | 原因 | 恢复条件 |
| --- | --- | --- | --- |
| `19-MPLS/.../07-mpls_load_balance/traffic/0150` | `Blocked` | AC 入口 VPLS 内层 VLAN 哈希不生效。已实测静态/动态 LAG、单层/QinQ、`l2 vlan`/`vpls inner-layer2 vlan`，16 个 VLAN 流均只从 agg1 单成员发出；同拓扑 0130 的 eth-type 哈希可正常分担。 | 设备/镜像支持 AC 入口 VLAN 哈希，或确认正确的哈希命令。 |
| `19-MPLS/.../07-mpls_load_balance/traffic/0170` | `Blocked` | `three_devices_topo_links_type_5` 只连接 DUTA PortD，PortC 未连线，agg1 只有一个可用成员。 | 补齐 DUTA PortC 链路或更换双成员拓扑。 |
| `05-IP_ROUTE/03-ospf/02-ospf_lfa/func/0270` | `Blocked` | 当前设备/profile 下 `fast-reroute per-prefix enable` 返回 `% Invalid input`，setup 无法完成。 | 切换到支持 LFA 的 profile，或确认该镜像的 LFA 命令。 |
| `14-IPV6_MULTICAST/05-mvr6/traffic/0010` | `Blocked` | 当前设备/profile 下 `mvr6 group ff3e::1 1` 返回 `% Specify Groups number reached profile limitation`，组表无法配置。 | 切换到支持 MVR6 group 的 profile 或释放组表资源。 |
| `07-SECURITY/14-ip_source_guard/func/0020` | `Blocked` | 当前设备/profile 下 IPv6 source binding 容量为 0，`ip source binding ... ipv6 ...` 返回 `% The total ip source binding item is reach maximal number: 0`。 | 切换到支持 IPv6 binding 的 profile（如 `ipv6`）并重启后复测。 |
| `07-SECURITY/06-ipv6_access_control_list/cli/0010` | `Blocked` | 当前设备/profile 下 `ipv6 access-list` 返回 `% Invalid input detected at '^' marker.`，IPv6 ACL 命令不可用。 | 切换到支持 IPv6 ACL 的 profile/镜像后复测。 |
| `07-SECURITY/06-ipv6_access_control_list/cli/0020` | `Blocked` | 同 0010，当前设备/profile 不支持 `ipv6 access-list`。 | 切换到支持 IPv6 ACL 的 profile/镜像后复测。 |

> 阻塞用例保留 `test.skip`，不计入有效通过覆盖；标题不附加环境状态备注。

---

### 3. OSPF LFA 暂停

- 用户确认 OSPF LFA 特性仍在开发中、尚未合入主线代码，本轮起暂停推进 `0160/0200/0250` 与 `0270`。
- 工作区中这三个闭环用例和 `lfa-traffic-observer.ts` 暂时保留，不做实机验证、不提交；待特性合入主线后再恢复。
- 相关用例在统计中不计为已验证覆盖。

## 十、已修复项复核（2026-12-11）

### 1. ACL log 零断言

- 脚本已改为：log 表项满时显式抛错，不再 `return` 后零断言通过；正常时校验 `show running-config` 含 `10 permit tcp any any log`。
- 泄漏用例仍因固件不释放 128 个 log 表项而保持 `test.skip`，需独立 DUT 才能执行。
- 实机复核：`0020-SECURITY-ACL_LOG_CLI.test.ts` 通过（1 passed / 1 skipped）。

### 2. `expected_count: 0` 空捕获假通过

- 框架层：`PacketChecker` 在未调用 `startCapture` 且捕获为空时直接判失败。
- 用例层：所有含 `expected_count: 0` 的 feature 文件均已包含同用例正向对照；本轮将报告点名的 4 个用例的 baseline 从 `GreaterThan(0)` 收紧为精确 10 个报文：
  - `07-SECURITY/01-port_security/traffic/0010`
  - `07-SECURITY/12-arp_inspection/traffic/0010`
  - `07-SECURITY/15-private_vlan/traffic/0010`
  - `07-SECURITY/17-port_isolation/traffic/0010`
- ARP Inspection 用例补充静态 ARP ACL（`ip arp inspection filter ... static`），避免依赖当前设备不支持的 `ip dhcp snooping`；先验证 10/10 正向转发，再验证 0/0 丢弃。
- 实机复核：4 个用例全部通过，日志中每个用例均出现 `Found 10 ... expected: 10` 与 `Found 0 ... expected: 0`。
- 证据：`/tmp/opencode/test-runs/drop-baseline-final.log`、`/tmp/opencode/test-runs/acl-log-check.log`。

### 3. `expected_count: 0` 同用例 baseline 门禁

- `script/check-test-design.js` 的规则 4 已从“同文件存在正向 baseline”收紧为“同一个 `test()` 内存在正向 baseline（`>0`/`GreaterThan`/`Between`）”。
- 对全部含 `expected_count: 0` 的 feature 文件按顶层 `test()` 分块审计，当前 0 条违规。
- 用临时零 baseline 用例验证门禁可拦截：脚本输出 `[expectedZeroWithoutPositive] test/feature/__tmp_zero_only.test.ts`，删除临时文件后恢复通过。
- 抽检 `03-ETHERNET/06-vlan/traffic/0020`：正向 `GreaterThan 0`、丢弃 0，实机通过。证据：`/tmp/opencode/test-runs/vlan-drop-audit.log`。

### 4. 文档/脚本一致性抽检

- `07-SECURITY/04-access_control_list/traffic/0020` 文档原先写“脚本无显式回显断言”，与脚本中的正向 baseline + deny 后 0 包 checker 不一致。
- 已按脚本修正配置/观测/清理/判定与执行结果：ACL 前 10/10，ACL 后 0/0，实机通过。
- 证据：`/tmp/opencode/test-runs/acl-traffic-0020-doc.log`。
- 另修正 `07-SECURITY/04-access_control_list/traffic/0010`：文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑；已补正向 baseline（UDP 2000 为 10/10）、ACL 后 deny 0/0 与 permit 10/10 的观测，实机通过。证据：`/tmp/opencode/test-runs/acl-ipv4-0010.log`。
- 同组 `0040` 文档存在相同问题，已同步修正并补正向 baseline；实机 10/10 -> deny 0/0、permit 10/10 通过。证据：`/tmp/opencode/test-runs/acl-0040-doc.log`。
- `03-ETHERNET/01-interface/traffic/0010` 文档原先写“脚本无显式回显断言”，实际脚本有 shutdown 前 10/10、shutdown 后 0/0 checker；已补正向 baseline、观测、判定和执行结果，实机通过。证据：`/tmp/opencode/test-runs/ethernet-interface-0010.log`。
- `07-SECURITY/12-arp_inspection/func/0010` 实机通过；文档从待执行更新为 Pass，补三重校验 Enabled 与 PortA trusted 的实际观测。证据：`/tmp/opencode/test-runs/arp-inspection-func-0010.log`。
- `07-SECURITY/12-arp_inspection/func/0020` 实机通过；文档从待执行更新为 Pass，PortA 默认 untrusted 且无 VLAN 启用 ARP Inspection。证据：`/tmp/opencode/test-runs/arp-inspection-func-0020.log`。
- `07-SECURITY/12-arp_inspection/func/0030` 实机通过；文档从待执行更新为 Pass，仅目的 MAC 校验开启。证据：`/tmp/opencode/test-runs/arp-inspection-func-0030.log`。
- `07-SECURITY/12-arp_inspection/cli/0010` 实机通过；文档从待执行更新为 Pass，运行配置包含 `ip arp inspection vlan 2`。证据：`/tmp/opencode/test-runs/arp-inspection-cli-0010.log`。
- `07-SECURITY/12-arp_inspection/cli/0020` 实机通过；文档从待执行更新为 Pass，运行配置包含 `ip arp inspection validate ip`。证据：`/tmp/opencode/test-runs/arp-inspection-cli-0020.log`。
- `07-SECURITY/12-arp_inspection/cli/0030` 实机通过；文档从待执行更新为 Pass，运行配置包含 `ip arp inspection trust`。证据：`/tmp/opencode/test-runs/arp-inspection-cli-0030.log`。
- `07-SECURITY/04-access_control_list/cli/0030` 实机通过；文档从待执行更新为 Pass，运行配置包含 `ip access-list acl2` 与 permit 规则。证据：`/tmp/opencode/test-runs/acl-cli-0030.log`。
- `07-SECURITY/04-access_control_list/cli/0040` 实机通过；文档从待执行更新为 Pass，`show access-list ip acl_apply` 按名称显示规则。证据：`/tmp/opencode/test-runs/acl-cli-0040.log`。
- `07-SECURITY/04-access_control_list/cli/0050` 实机通过；文档从待执行更新为 Pass，删除序号 10 后仅保留序号 20。证据：`/tmp/opencode/test-runs/acl-cli-0050.log`。
- `07-SECURITY/06-ipv6_access_control_list/cli/0010` 实机执行发现 `ipv6 access-list` 不被当前设备/profile 支持，已标记 `test.skip`/`Blocked` 并记录恢复条件。证据：`/tmp/opencode/test-runs/ipv6-acl-cli-0010.log`。
- `07-SECURITY/07-port_group/cli/0010` 实机通过；文档从待执行更新为 Pass，port-group 与成员接口写入运行配置。证据：`/tmp/opencode/test-runs/port-group-cli-0010.log`。
- `07-SECURITY/07-port_group/cli/0020` 实机通过；文档从待执行更新为 Pass，PortA/PortB 批量绑定成功。证据：`/tmp/opencode/test-runs/port-group-cli-0020.log`。
- `07-SECURITY/07-port_group/cli/0030` 实机通过；文档从待执行更新为 Pass，删除 PortB 后仅保留 PortA。证据：`/tmp/opencode/test-runs/port-group-cli-0030.log`。
- `07-SECURITY/09-copp/cli/0010` 实机通过；文档从待执行更新为 Pass，控制面 ACL 与规则写入运行配置。证据：`/tmp/opencode/test-runs/copp-cli-0010.log`。
- `07-SECURITY/07-port_group/neg/0010` 实机通过；文档从待执行更新为 Pass，33 字符名称返回 `% Invalid name: its length range is [1, 32]`。证据：`/tmp/opencode/test-runs/port-group-neg-0010.log`。
- `07-SECURITY/09-copp/func/0010` 实机通过；文档从待执行更新为 Pass，`show policy-map` 显示 control-plane class-map 与 cir 1000 限速。证据：`/tmp/opencode/test-runs/copp-func-0010.log`。
- `07-SECURITY/09-copp/func/0020` 实机通过；文档从待执行更新为 Pass，`show policy-map` 显示 pm3/cm3/cp3 与 cir 1000。证据：`/tmp/opencode/test-runs/copp-func-0020.log`。
- `07-SECURITY/09-copp/neg/0010` 实机通过；文档从待执行更新为 Pass，`police cir 999999999` 返回 Invalid input。证据：`/tmp/opencode/test-runs/copp-neg-0010.log`。
- `07-SECURITY/03-time_range/neg/0030` 实机通过；文档从待执行更新为 Pass，开始时间晚于结束时间返回 `The start time is later than end time`。证据：`/tmp/opencode/test-runs/time-range-neg-0030.log`。
- `07-SECURITY/01-port_security/neg/0010` 实机通过；文档从待执行更新为 Pass，errdisable 可配、非法 shutdown 动作被拒绝。证据：`/tmp/opencode/test-runs/port-security-neg-0010.log`。
- `07-SECURITY/05-extended_access_control_list/cli/0010` 实机通过；文档结果从空白更新为 Pass，17 条 IPv4 extend ACL 满参数规则与运行配置一致。证据：`/tmp/opencode/test-runs/ext-acl-cli-0010.log`。
- `07-SECURITY/05-extended_access_control_list/cli/0020` 实机通过；文档从待执行更新为 Pass，扩展 ACL 与规则写入运行配置。证据：`/tmp/opencode/test-runs/ext-acl-cli-0020.log`。
- `07-SECURITY/05-extended_access_control_list/cli/0030` 实机通过；文档从待执行更新为 Pass，TCP 80 permit 与 UDP 53 deny 规则显示正确。证据：`/tmp/opencode/test-runs/ext-acl-cli-0030.log`。
- `07-SECURITY/05-extended_access_control_list/neg/0020` 实机通过；文档从待执行更新为 Pass，非法协议 foo 与非法端口 70000 均返回 Invalid input。证据：`/tmp/opencode/test-runs/ext-acl-neg-0020.log`。
- `07-SECURITY/05-extended_access_control_list/neg/0010` 实机通过；文档补充不存在 ACL 绑定的实际回显与证据，并明确无需清理。证据：`/tmp/opencode/test-runs/ext-acl-neg-0010.log`。
- `07-SECURITY/13-dhcp_snooping/cli/0010` 实机通过；文档从待执行更新为 Pass，运行配置包含 `dhcp snooping` 与 `dhcp snooping vlan 2`。证据：`/tmp/opencode/test-runs/dhcp-snooping-cli-0010.log`。
- `07-SECURITY/13-dhcp_snooping/cli/0020` 实机通过；文档从待执行更新为 Pass，VLAN 120 成功使能 DHCP Snooping。证据：`/tmp/opencode/test-runs/dhcp-snooping-cli-0020.log`。
- `07-SECURITY/13-dhcp_snooping/func/0010` 实机通过；文档从待执行更新为 Pass，PortA 信任端口出现在 trusted-sources 列表且运行配置一致。证据：`/tmp/opencode/test-runs/dhcp-snooping-func-0010.log`。
- `07-SECURITY/13-dhcp_snooping/func/0020` 实机通过；文档从待执行更新为 Pass，option82 配置与统计查询均正常。证据：`/tmp/opencode/test-runs/dhcp-snooping-func-0020.log`。
- `07-SECURITY/13-dhcp_snooping/neg/0010` 实机通过；文档从待执行更新为 Pass，不存在的 VLAN 3999 返回 `Vlan 3999 is not created`。证据：`/tmp/opencode/test-runs/dhcp-snooping-neg-0010.log`。
- `07-SECURITY/15-private_vlan/cli/0010` 实机通过；文档从待执行更新为 Pass，private-vlan host 与 VLAN 10 isolate 绑定写入运行配置。证据：`/tmp/opencode/test-runs/private-vlan-cli-0010.log`。
- `07-SECURITY/15-private_vlan/func/0010` 实机通过；文档从待执行更新为 Pass，community 主机端口与辅助 VLAN 200 关联正确。证据：`/tmp/opencode/test-runs/private-vlan-func-0010.log`。
- `07-SECURITY/15-private_vlan/func/0020` 实机通过；文档从待执行更新为 Pass，promiscuous 模式配置与查询均正确。证据：`/tmp/opencode/test-runs/private-vlan-func-0020.log`。
- `07-SECURITY/15-private_vlan/func/0030` 实机通过；文档从待执行更新为 Pass，`show private-vlan vlan 100` 显示主/辅助 VLAN、community 与端口。证据：`/tmp/opencode/test-runs/private-vlan-func-0030.log`。
- `07-SECURITY/15-private_vlan/neg/0010` 实机通过；文档从待执行更新为 Pass，不存在的 VLAN 999 返回 `VLAN 999 is not configured`。证据：`/tmp/opencode/test-runs/private-vlan-neg-0010.log`。
- `07-SECURITY/17-port_isolation/cli/0010` 实机通过；文档从待执行更新为 Pass，L2 模式与隔离组 4 显示正确。证据：`/tmp/opencode/test-runs/port-isolation-cli-0010.log`。
- `07-SECURITY/18-ddos/cli/0010` 实机通过；文档从待执行更新为 Pass，运行配置包含 `ip icmp intercept maxcount 100`。证据：`/tmp/opencode/test-runs/ddos-cli-0010.log`。
- `07-SECURITY/18-ddos/cli/0020` 实机通过；文档从待执行更新为 Pass，ICMP/TCP/UDP 最大计数分别配置成功。证据：`/tmp/opencode/test-runs/ddos-cli-0020.log`。
- `07-SECURITY/18-ddos/cli/0030` 实机通过；文档从待执行更新为 Pass，TCP 最大计数与 DDoS 统计查询均正常。证据：`/tmp/opencode/test-runs/ddos-cli-0030.log`。
- `07-SECURITY/18-ddos/cli/0040` 实机通过；文档从待执行更新为 Pass，UDP/TCP 最大计数分别配置成功。证据：`/tmp/opencode/test-runs/ddos-cli-0040.log`。
- `07-SECURITY/18-ddos/func/0010` 实机通过；用例增加 clear 后无非零计数残留的有效断言，文档从待执行更新为 Pass。证据：`/tmp/opencode/test-runs/ddos-func-0010b.log`。
- `07-SECURITY/18-ddos/neg/0010` 实机通过；文档从待执行更新为 Pass，maxcount 0 可配、100000 被拒绝。证据：`/tmp/opencode/test-runs/ddos-neg-0010.log`。
- `07-SECURITY/19-key_chain/cli/0010` 实机通过；文档从待执行更新为 Pass，`show key chain` 显示 test/key 1。证据：`/tmp/opencode/test-runs/key-chain-cli-0010.log`。
- `07-SECURITY/19-key_chain/cli/0020` 实机通过；文档从待执行更新为 Pass，accept/send lifetime 显示正确。证据：`/tmp/opencode/test-runs/key-chain-cli-0020.log`。
- `07-SECURITY/19-key_chain/cli/0030` 实机通过；文档从待执行更新为 Pass，两个 key 及其独立密钥显示正确。证据：`/tmp/opencode/test-runs/key-chain-cli-0030.log`。
- `07-SECURITY/19-key_chain/cli/0040` 实机通过；文档从待执行更新为 Pass，key 0 与 accept/send lifetime 显示正确。证据：`/tmp/opencode/test-runs/key-chain-cli-0040.log`。
- `07-SECURITY/19-key_chain/neg/0010` 实机通过；文档从待执行更新为 Pass，非法 key 9999 返回 Invalid input。证据：`/tmp/opencode/test-runs/key-chain-neg-0010.log`。
- `07-SECURITY/06-ipv6_access_control_list/cli/0020` 实机确认与 0010 相同，`ipv6 access-list` 不被当前 profile 支持；已标记 `test.skip`/`Blocked`。证据：`/tmp/opencode/test-runs/ipv6-acl-cli-0020.log`。
- `07-SECURITY/08-vlan_group/cli/0010` 实机通过；文档从待执行更新为 Pass，vlan-group 与成员 VLAN 写入运行配置。证据：`/tmp/opencode/test-runs/vlan-group-cli-0010.log`。
- `07-SECURITY/08-vlan_group/cli/0020` 实机通过；文档从待执行更新为 Pass，VLAN 310/320 成功聚合到 `tc_vg`。证据：`/tmp/opencode/test-runs/vlan-group-cli-0020.log`。
- `07-SECURITY/08-vlan_group/cli/0030` 实机通过；文档从待执行更新为 Pass，成员 VLAN 320 删除后仅保留 310。证据：`/tmp/opencode/test-runs/vlan-group-cli-0030.log`。
- `07-SECURITY/08-vlan_group/neg/0010` 实机通过；文档从待执行更新为 Pass，不存在的 VLAN 3999 返回 `% Vlan does not exist`。证据：`/tmp/opencode/test-runs/vlan-group-neg-0010.log`。
- `07-SECURITY/02-vlan_security/traffic/0010` 文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑；已补拓扑、配置、MAC 表就绪、首个 MAC >0、第二个 MAC 0 的观测与清理，实机通过。注意该用例受 mac-limit 行为影响，首个 MAC 实测仅 1 个报文，不能收紧为 5。证据：`/tmp/opencode/test-runs/vlan-security-0010b.log`。
- `07-SECURITY/03-time_range/traffic/0010` 文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑；已补接口/ARP ReadyCheck、10/10 DSCP CS3 重标记观测、清理命令与执行结果，实机通过。证据：`/tmp/opencode/test-runs/time-range-0010.log`。
- `07-SECURITY/13-dhcp_snooping/traffic/0010` 文档原先写“单设备 CLI、查询/操作型”，脚本实际发送 DHCP OFFER 并做 10/10 捕获；已补拓扑、报文构造、观测、无需清理说明与执行结果，实机通过。证据：`/tmp/opencode/test-runs/dhcp-snooping-0010.log`。
- `07-SECURITY/14-ip_source_guard/traffic/0010` 文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑；已将 baseline 收紧为 10/10，并补 IPSG 后 0/0、清理命令与执行结果，实机通过。证据：`/tmp/opencode/test-runs/ipsg-0010.log`。
- `07-SECURITY/20-port_block/traffic/0010` 文档原先写“单设备 CLI、查询/操作型”，脚本实际发送广播并做 10/10 捕获；已补拓扑、报文构造、观测、无需清理说明与执行结果，实机通过。证据：`/tmp/opencode/test-runs/port-block-0010.log`。
- `07-SECURITY/14-ip_source_guard/traffic/0020` 文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑；已补 IPSG 匹配绑定报文 10/10 正向观测、清理命令与执行结果，实机通过。证据：`/tmp/opencode/test-runs/ipsg-0020.log`。
- `07-SECURITY/20-port_block/traffic/0020` 文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑；已将 baseline 收紧为 10/10，并补 port-block 后 0/0、清理命令与执行结果，实机通过。证据：`/tmp/opencode/test-runs/port-block-0020.log`。
- `07-SECURITY/04-access_control_list/traffic/0030` 文档原先写“脚本无显式回显断言”，实际脚本有 permit 后 10/10 报文 checker；已修正观测、判定与执行结果，实机通过。证据：`/tmp/opencode/test-runs/acl-0030.log`。
- `07-SECURITY/05-extended_access_control_list/traffic/0030` 文档存在同样问题；已补扩展 ACL permit 后 10/10 报文观测、判定与执行结果，实机通过。证据：`/tmp/opencode/test-runs/ext-acl-0030.log`。
- `07-SECURITY/05-extended_access_control_list/traffic/0020` 文档原先写“脚本无显式回显断言”，实际脚本有 ACL 前 10/10、deny 后 0/0 checker；已收紧 baseline 并修正观测、判定与执行结果，实机通过。证据：`/tmp/opencode/test-runs/ext-acl-0020.log`。
- `07-SECURITY/05-extended_access_control_list/traffic/0010` 文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑；已补 ACL 前 10/10、deny 后 0/0 观测、清理命令与执行结果，实机通过。证据：`/tmp/opencode/test-runs/ext-acl-0010.log`。
- `07-SECURITY/13-dhcp_snooping/traffic/0020` 文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑；已将 baseline 收紧为 10/10，并补 Snooping 后 0/0、清理命令与执行结果，实机通过。证据：`/tmp/opencode/test-runs/dhcp-snooping-0020b.log`。
- `07-SECURITY/18-ddos/traffic/0010` 文档原先写“单设备 CLI、无需拓扑”，脚本实际使用 one-device 流量拓扑与 `show ip-intercept statistics` 计数器增量；已补拓扑、配置、发送 300 个 ICMP 后的计数增量观测、清理命令与执行结果，实机通过。证据：`/tmp/opencode/test-runs/ddos-0010.log`。
- 安全 traffic 文档已完成一轮扫描：20 份 traffic 文档均不再出现“无显式断言/无需拓扑/查询型”等泛化描述。另抽检 `07-SECURITY/14-ip_source_guard/func/0010` 的待执行状态并实机运行，文档结果更新为 Pass。证据：`/tmp/opencode/test-runs/ipsg-func-0010.log`。
- `07-SECURITY/14-ip_source_guard/func/0020` 实机执行发现 IPv6 source binding 容量为 0，命令被拒绝；已标记 `test.skip`/`Blocked` 并记录恢复条件。证据：`/tmp/opencode/test-runs/ipsg-func-0020.log`。
- `07-SECURITY/17-port_isolation/func/0010` 实机通过，文档从待执行更新为 Pass，并修正结果表编号。证据：`/tmp/opencode/test-runs/port-isolation-func-0010.log`。
- `07-SECURITY/17-port_isolation/func/0020` 实机通过，文档从待执行更新为 Pass，并修正结果表编号。证据：`/tmp/opencode/test-runs/port-isolation-func-0020.log`。
- `07-SECURITY/14-ip_source_guard/cli/0010` 实机通过，文档从待执行更新为 Pass，运行配置包含 `ip verify source ip-mac`。证据：`/tmp/opencode/test-runs/ipsg-cli-0010.log`。
- `07-SECURITY/14-ip_source_guard/cli/0020` 实机通过，文档从待执行更新为 Pass，运行配置包含 `ip verify source ip-mac-vlan`。证据：`/tmp/opencode/test-runs/ipsg-cli-0020.log`。
- `07-SECURITY/22-global_acl/cli/0010` 实机通过；文档原先写“查询/探测型、无配置”，实际脚本会下发并删除 `global-acl enable`，已补配置、观测、清理与执行结果。证据：`/tmp/opencode/test-runs/global-acl-cli-0010.log`。
- `07-SECURITY/22-global_acl/cli/0020` 实机通过；文档同样补充 `global-acl enable` 配置、观测、删除与执行结果。证据：`/tmp/opencode/test-runs/global-acl-cli-0020.log`。
- `07-SECURITY/22-global_acl/cli/0030` 实机通过；文档原先写“查询/探测型、无配置”，实际脚本会下发 `global-acl enable` 并校验重载提示，已补配置、观测、清理与执行结果。证据：`/tmp/opencode/test-runs/global-acl-cli-0030.log`。
- `07-SECURITY/22-global_acl/cli/0040` 实机通过；文档原先写“查询/探测型、无配置”，实际脚本会下发并关闭 `global-acl enable`，校验关闭操作的重载提示；已补配置、观测与执行结果。证据：`/tmp/opencode/test-runs/global-acl-cli-0040.log`。
- `07-SECURITY/22-global_acl/neg/0010` 实机通过；文档补充非法命令执行结果与证据，并将清理说明改为“非法命令不产生配置，无需清理”。证据：`/tmp/opencode/test-runs/global-acl-neg-0010.log`。
- `07-SECURITY/17-port_isolation/neg/0010` 实机通过；文档从待执行更新为 Pass，补边界组 16 生效与非法组 31 被拒绝的实际观测。证据：`/tmp/opencode/test-runs/port-isolation-neg-0010.log`。
- `07-SECURITY/17-port_isolation/neg/0020` 实机通过；文档从待执行更新为 Pass，补非法组 0 与 17 均被拒绝、无需清理的实际观测。证据：`/tmp/opencode/test-runs/port-isolation-neg-0020.log`。
- `07-SECURITY/22-global_acl/neg/0020` 实机通过；文档从待执行更新为 Pass，补“未重载时 access-group global input 返回 Invalid input”的配置、观测与清理说明。证据：`/tmp/opencode/test-runs/global-acl-neg-0020.log`。
- `07-SECURITY/22-global_acl/neg/0030` 实机通过；文档补充非法命令回显与证据。其脚本与 `neg/0010` 基本相同，属于重复覆盖，后续宜合并为一个用例。证据：`/tmp/opencode/test-runs/global-acl-neg-0030.log`。
- `07-SECURITY/14-ip_source_guard/neg/0010` 实机通过；文档从待执行更新为 Pass，补非法 MAC/IP 绑定被拒绝的实际回显与无需清理说明。证据：`/tmp/opencode/test-runs/ipsg-neg-0010.log`。
- `07-SECURITY/03-time_range/cli/0010` 实机通过；文档结果从空白更新为 Pass，补绝对/周期 time-range 的实际观测与证据。证据：`/tmp/opencode/test-runs/time-range-cli-0010.log`。
- `07-SECURITY/02-vlan_security/cli/0010` 实机通过；文档从待执行更新为 Pass，运行配置包含 `vlan 2 mac-limit maximum 100`。证据：`/tmp/opencode/test-runs/vlan-security-cli-0010.log`。
- `07-SECURITY/02-vlan_security/cli/0020` 实机通过；文档从待执行更新为 Pass，运行配置同时包含 `mac-limit maximum 100` 与 `action warn`。证据：`/tmp/opencode/test-runs/vlan-security-cli-0020.log`。
- `07-SECURITY/01-port_security/cli/0010` 实机通过；文档从待执行更新为 Pass，运行配置包含端口安全与最大 MAC 数配置。证据：`/tmp/opencode/test-runs/port-security-cli-0010.log`。
- `07-SECURITY/01-port_security/cli/0020` 实机通过；文档从待执行更新为 Pass，运行配置包含 restrict 动作与静态安全 MAC。证据：`/tmp/opencode/test-runs/port-security-cli-0020.log`。
- `07-SECURITY/01-port_security/cli/0030` 实机通过；文档从待执行更新为 Pass，`show port-security` 显示最大 MAC 数 2、静态表项 2，地址表包含两条静态 MAC。证据：`/tmp/opencode/test-runs/port-security-cli-0030.log`。
- `07-SECURITY/02-vlan_security/func/0010` 实机通过；文档从待执行更新为 Pass，`show vlan-security vlan 2` 显示 learning 关闭、maximum 100、action Discard。证据：`/tmp/opencode/test-runs/vlan-security-func-0010.log`。
- `07-SECURITY/02-vlan_security/func/0020` 实机通过；文档从待执行更新为 Pass，`show vlan-security vlan 3` 显示 learning 开启、maximum 50、action Forward。证据：`/tmp/opencode/test-runs/vlan-security-func-0020.log`。
- `07-SECURITY/02-vlan_security/neg/0010` 实机通过；文档从待执行更新为 Pass，maximum 0、999999 与 action invalid 均返回 Invalid input。证据：`/tmp/opencode/test-runs/vlan-security-neg-0010.log`。
- `07-SECURITY/02-vlan_security/neg/0020` 实机通过；文档从待执行更新为 Pass，65535 可配、65536 被拒绝。证据：`/tmp/opencode/test-runs/vlan-security-neg-0020.log`。
- `07-SECURITY/03-time_range/cli/0020` 实机通过；文档从待执行更新为 Pass，运行配置包含 `time-range tr3` 与 ACL 的 time-range 绑定。证据：`/tmp/opencode/test-runs/time-range-cli-0020.log`。
- `07-SECURITY/03-time_range/func/0010` 实机通过；文档从待执行更新为 Pass，`show time-range` 显示周期规则。证据：`/tmp/opencode/test-runs/time-range-func-0010.log`。
- `07-SECURITY/03-time_range/func/0020` 实机通过；文档修正为脚本实际的 `tc_periodic`/`tc_absolute` 配置与分别查询，结果从待执行更新为 Pass。证据：`/tmp/opencode/test-runs/time-range-func-0020.log`。
- `07-SECURITY/03-time_range/func/0030` 实机通过；文档从待执行更新为 Pass，weekday 与 weekend 两条周期规则并存。证据：`/tmp/opencode/test-runs/time-range-func-0030.log`。
- `07-SECURITY/03-time_range/neg/0020` 实机通过；文档从待执行更新为 Pass，`periodic 25:00 daily to 26:00` 返回 Invalid input。证据：`/tmp/opencode/test-runs/time-range-neg-0020.log`。
