# ACL deny 规则命中后 IPv4 流量被丢弃

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：ACL deny 规则命中后 IPv4 流量被丢弃
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 用例拓扑中的逻辑端口可用 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
```

 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+

## 3. 预置条件

### 3.1 初始状态

- 初始状态：相关接口、VLAN、协议进程、ACL、QoS 对象处于默认状态；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

1. 正向 baseline：不配置 ACL，先让 `StreamPort.A -> PortA -> DUTA -> PortB -> StreamPort.B` 的二层路径转发同一报文。
2. 再下发 deny ACL：

DUTA：

```text
configure terminal
ip access-list TC_ACL_TRAFFIC_DENY
10 deny any any any
exit
interface PortA
access-group input TC_ACL_TRAFFIC_DENY
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | 按用例步骤 | 正向 baseline：`StreamPort.B` 必须捕获到全部 10 个报文（`expected_count: 10`） |
| 功能面 | 按用例步骤 | 下发 deny ACL 后：同一报文再次发送 10 个，`StreamPort.B` 捕获数必须为 0 |
| 功能面 | 按用例步骤 | 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 ACL 丢弃 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 正向 baseline 为 10、ACL 生效后为 0。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no access-group input
exit
no ip access-list TC_ACL_TRAFFIC_DENY
end
```

- 用例结束后按第 5 章清理现场。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/acl-traffic-0020-doc.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/acl-traffic-0020-doc.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/acl-traffic-0020-doc.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/acl-traffic-0020-doc.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/acl-traffic-0020-doc.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
