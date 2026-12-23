# 配置 no bgp default ipv4-unicast 后设备应写入运行配置，恢复默认后应无残留

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：配置 no bgp default ipv4-unicast 后设备应写入运行配置，恢复默认后应无残留
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `03-bgp_basic`
- 级别：P2
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | Version 3.4.0.4 或支持本用例命令的版本 |
| License | 无 |
| 端口数量 | 无（单设备 CLI 用例） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录并进入全局配置模式。

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | 管理口 | 管理网 | — |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；VLAN、VRF、BGP 进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
router bgp 65001
bgp default ipv4-unicast
no bgp default ipv4-unicast
bgp default ipv4-unicast
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 确认初始状态 | DUTA：`show running-config` | 不存在相关 BGP 配置 |
| 基线 | 下发恢复默认配置 | DUTA：`router bgp 65001；bgp default ipv4-unicast` | 命令被接受，无错误回显，默认状态不产生显式 `no` 配置行 |
| 观测 | 关闭默认 IPv4 单播 | DUTA：`no bgp default ipv4-unicast`；`show running-config` | 回显包含 `no bgp default ipv4-unicast` |
| 触发 | 恢复默认配置 | DUTA：`bgp default ipv4-unicast`；`show running-config` | 回显不再包含 `no bgp default ipv4-unicast` |
| 清理 | 清理并检查残留 | 删除 `router bgp 65001` 后检查 `show running-config` | 无 `router bgp 65001` 残留 |


### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show running-config` | 关闭后包含 `no bgp default ipv4-unicast`，恢复默认后不包含 |
| 表项面 | DUTA：配置命令回显 | 配置与恢复命令均无错误回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理后无残留配置对象 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 设备能力不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

```text
configure terminal
no router bgp 65001
end
```

清理后检查：

- 执行 `show running-config`，确认本用例新增的 BGP、路由策略、接口三层配置均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | | | |
| 步骤：观测 / 执行用例观测 | 满足 4.4 对应观测面判据 | | | |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | | | |
| 观测：协议状态面 | 符合 4.4 协议状态面判据 | | | |
| 观测：表项面 | 符合 4.4 表项面判据 | | | |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理后无残留配置对象 | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
