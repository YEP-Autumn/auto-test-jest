# 02-ospf_lfa OSPF LFA

- 脚本目录：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`
- 用例文档目录：`docs/test-cases/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`
- 脚本数量：56
- 用例文档数量：56
- 上级索引：[README.md](../README.md)

## 分类与编号规则

用例按类型放入 `func/`、`cli/`、`neg/`、`traffic/` 目录，各类型目录内独立编号：以 10 为步长从 `0010` 起递增，同类用例相邻放置；新增用例插入对应分组，组内顺延并保持步长 10。

### 功能用例（`func/`，31 个）

| 编号段 | 覆盖内容 |
| --- | --- |
| `0010~0030` | 基础与故障切换：基线、链路故障、节点故障 |
| `0040~0090` | 动态选路与无环条件：无环不等式、接口角色 disable、开销变化、备份下一跳切换、保护类型升级、非对称开销 |
| `0100` | 稳定性：反复使能和删除 LFA |
| `0110~0120` | 多区域与外部：ABR 汇总、外部路由、默认路由、ASBR 汇总 |
| `0130~0160` | RFC 5286：Figure 1 正例/反例、MAX_METRIC、Figure 7 |
| `0170~0230` | RFC 6571：Triangle、Full Mesh、Figure 1~Figure 5 |
| `0240~0270` | RFC 8518：MHP 简化/原图、双 ASBR、Figure 1 |
| `0280~0310` | tie-break 多候选选路：类型/index/required、接口与广播接口分离、ECMP 与非 ECMP 备份优先级、各类型默认 index 边界与排序验证 |

### 流量用例（`traffic/`，18 个）

| 编号段 | 覆盖内容 |
| --- | --- |
| `0010~0070` | 快速倒换：BFD、node、link+node、Broadcast、并行链路、无 BFD、连续故障 |
| `0080~0100` | ECMP：单路径故障、成员独立 LFA、双 ECMP 独立第三方 LFA |
| `0110~0140` | 回切：链路回切、ECMP 回切、节点恢复回切、VRF + BFD |
| `0150~0160` | 稳定性与异常：仅 link 保护节点下线、BGP 递归 |
| `0170~0180` | BFD 事件源隔离：未开启 OSPF BFD 时，删除对端单跳 BFD 或 BGP BFD 不应触发 OSPF LFA 转发面切换 |

### CLI 用例（`cli/`，6 个）

编号 `0010~0060`，覆盖全局使能与接口角色、多 VRF、tie-break 命令配置、tie-break 各类型默认/修改 index 与 required 配置、接口角色去配置、OSPF 网络类型与 NBMA neighbor。

### 反向用例（`neg/`，1 个）

编号 `0010`，覆盖非法 `fast-reroute` 参数被拒绝。

流量用例放在 `traffic/` 目录，文件名带 `_TRAFFIC` 后缀，表示脚本使用 `StreamPort` 做流量发送或抓包校验，例如 `0010-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts`。可按该后缀批量筛选或用例排除：

```bash
npx jest --testPathPattern='_TRAFFIC'
```

## 子目录索引

| 子目录 | 目录索引 | 脚本数量 | 用例文档数量 |
| --- | --- | --- | --- |
| `cli/` | [`cli/README.md`](cli/README.md) | 6 | 6 |
| `func/` | [`func/README.md`](func/README.md) | 31 | 31 |
| `neg/` | — | 1 | 1 |
| `traffic/` | — | 18 | 18 |

## 文档

| 文档 | 说明 |
| --- | --- |
| [OSPF_LFA_RESEARCH.md](OSPF_LFA_RESEARCH.md) | OSPF LFA 功能调研、设备 CLI 实测与测试设计 |

## 脚本

当前目录无直属脚本。
