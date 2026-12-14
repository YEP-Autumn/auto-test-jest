# ARP Inspection 在非信任端口丢弃未绑定 ARP 请求

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ARP Inspection 在非信任端口丢弃未绑定 ARP 请求
- 所属特性 / 分组：`07-SECURITY` / `12-arp_inspection`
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

单设备流量用例：StreamPort.A 接 DUTA PortA，StreamPort.B 接 DUTA PortB；两端口先同属 VLAN 2 验证正向转发，再启用 ARP Inspection 验证丢弃。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
vlan database
vlan 2
exit
interface PortA
switchport mode access
switchport access vlan 2
exit
interface PortB
switchport mode access
switchport access vlan 2
exit
arp access-list ACL_ARP_INSPECT
permit ip host 10.0.0.99 mac any
exit
ip arp inspection filter ACL_ARP_INSPECT vlan 2 static
ip arp inspection vlan 2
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
| 功能面 | 按用例步骤 | 启用 ARP Inspection 前：测试 ARP 报文从 StreamPort.A 发往 StreamPort.B，正向 baseline 必须捕获到全部 10 个报文 |
| 功能面 | 按用例步骤 | 配置静态 ARP ACL 并启用 `ip arp inspection filter ... static` 后：同一条未绑定 ARP 报文再次发送，StreamPort.B 捕获数必须为 0 |
| 功能面 | 按用例步骤 | 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 ARP Inspection 丢弃 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 正向用例：命令被接受，查询/显示结果与预期一致。
- 负向用例：非法参数被设备拒绝，且不产生残留配置。

补充说明：

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 5. 清理

执行人员应在设备上删除本用例创建的配置；如异常中断，按 4.1 中的命令逐条 `no` 删除。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 |  |  |  |
| 功能面 | 见 4.4 判据 |  |  |  |
| 功能面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
