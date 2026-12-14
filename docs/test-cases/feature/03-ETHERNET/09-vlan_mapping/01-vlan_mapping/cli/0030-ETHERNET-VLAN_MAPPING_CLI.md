# 支持配置 raw-vlan out-of-range 映射并显示 out-of-range 条目

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：支持配置 raw-vlan out-of-range 映射并显示 out-of-range 条目
- 所属特性 / 分组：`03-ETHERNET` / `VLAN映射配置` / `VLAN转换`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；映射表、EVC、VLAN 数量满足用例要求 |
| 软件版本 | 无 |
| License | 支持 EVC 与 VLAN 映射 |
| 端口数量 | 至少 1 个可切换为 trunk 的接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
          +--------+
          |  DUTA  |--PortA
          +--------+
```

本用例只检测单台设备的配置与回显，不发送流量，也不需要测试仪端口。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于二层默认态或三层默认态，执行配置前不要求预先切换模式；设备上不存在 `vm` 映射表、EVC `1`/`2` 以及本用例使用的 VLAN；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
vlan database
vlan 10,11,200,300
exit
ethernet evc 1
dot1q mapped-vlan 200
exit
ethernet evc 2
dot1q mapped-vlan 300
exit
vlan mapping table vm
raw-vlan 10 evc 1
raw-vlan out-of-range evc 2
exit
interface PortA
switchport
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm
switchport trunk allowed vlan all
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 执行 `show running-config` | `show running-config` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含 `vlan database` 及本用例其他配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
interface PortA
no switchport trunk vlan-translation mapping table
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
no ethernet evc 2
vlan database
no vlan 10,11,200,300
exit
end
```

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 表项 / 配置面 | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0030` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
