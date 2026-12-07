# 02-ospf_lfa OSPF LFA

- 脚本目录：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`
- 用例文档目录：`docs/test-cases/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`
- 脚本数量：44
- 用例文档数量：44
- 上级索引：[README.md](../README.md)

## 编号规则

用例按功能类型连续编排，编号以 10 为步长递增，同类用例相邻放置；新增用例插入对应分组，组内顺延并保持步长 10。CLI 用例在 `02-ospf_lfa_cli` 目录内使用同一规则独立编号。

| 编号段 | 功能类型 | 覆盖内容 |
| --- | --- | --- |
| `0010~0060` | 基础与接口角色 | 基线、链路故障、节点故障、无备份路径、无环不等式、接口角色 disable |
| `0070~0100` | 动态选路 | 开销变化、备份下一跳切换、保护类型升级、非对称开销 |
| `0110~0170` | 快速倒换 | BFD、node、link+node、Broadcast、并行链路、无 BFD、连续故障 |
| `0180~0200` | ECMP | 单路径故障、成员独立 LFA、双 ECMP 独立第三方 LFA |
| `0210~0240` | 回切 | 链路回切、ECMP 回切、节点恢复回切、VRF + BFD |
| `0250~0270` | 稳定性与异常 | 仅 link 保护节点下线、反复启停、BGP 递归异常 |
| `0280~0290` | 多区域与外部 | ABR 汇总、外部路由、默认路由、ASBR 汇总 |
| `0300~0330` | RFC 5286 | Figure 1 正例/反例、MAX_METRIC、Figure 7 |
| `0340~0400` | RFC 6571 | Triangle、Full Mesh、Figure 1、Figure 2、Figure 3、Figure 4、Figure 5 |
| `0410~0440` | RFC 8518 | MHP 简化/原图、双 ASBR、Figure 1 |

流量用例的文件名带 `_TRAFFIC` 后缀，表示脚本使用 `StreamPort` 做流量发送或抓包校验，例如 `0110-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts`。可按该后缀批量筛选或用例排除：

```bash
npx jest --testPathPattern='_TRAFFIC'
```

## 子目录索引

当前目录无子目录。

## 文档

| 文档 | 说明 |
| --- | --- |
| [OSPF_LFA_PLAN.md](OSPF_LFA_PLAN.md) | OSPF LFA 整体测试计划、阶段划分与编号预留 |
| [OSPF_LFA_RESEARCH.md](OSPF_LFA_RESEARCH.md) | OSPF LFA 功能调研、设备 CLI 实测与测试设计 |
| [LARGE_TOPOLOGY_DESIGN.md](LARGE_TOPOLOGY_DESIGN.md) | 9～12 台 DUT 的 RFC 原图规模用例设计 |

## 脚本

| 脚本 | 用例文档 | 状态 |
| --- | --- | --- |
| `0010-IP_ROUTE-OSPF_LFA.test.ts` | [0010-IP_ROUTE-OSPF_LFA.md](0010-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0020-IP_ROUTE-OSPF_LFA.test.ts` | [0020-IP_ROUTE-OSPF_LFA.md](0020-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0030-IP_ROUTE-OSPF_LFA.test.ts` | [0030-IP_ROUTE-OSPF_LFA.md](0030-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0040-IP_ROUTE-OSPF_LFA.test.ts` | [0040-IP_ROUTE-OSPF_LFA.md](0040-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0050-IP_ROUTE-OSPF_LFA.test.ts` | [0050-IP_ROUTE-OSPF_LFA.md](0050-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0060-IP_ROUTE-OSPF_LFA.test.ts` | [0060-IP_ROUTE-OSPF_LFA.md](0060-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0070-IP_ROUTE-OSPF_LFA.test.ts` | [0070-IP_ROUTE-OSPF_LFA.md](0070-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0080-IP_ROUTE-OSPF_LFA.test.ts` | [0080-IP_ROUTE-OSPF_LFA.md](0080-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0090-IP_ROUTE-OSPF_LFA.test.ts` | [0090-IP_ROUTE-OSPF_LFA.md](0090-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0100-IP_ROUTE-OSPF_LFA.test.ts` | [0100-IP_ROUTE-OSPF_LFA.md](0100-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0110-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0110-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0110-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0120-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0120-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0120-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0130-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0130-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0130-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0140-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0140-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0140-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0150-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0150-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0150-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0160-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0160-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0160-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0170-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0170-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0170-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0180-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0180-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0180-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0190-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0190-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0190-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0200-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0200-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0200-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0210-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0210-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0210-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0220-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0220-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0220-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0230-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0230-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0230-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0240-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0240-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0240-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0250-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0250-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0250-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0260-IP_ROUTE-OSPF_LFA.test.ts` | [0260-IP_ROUTE-OSPF_LFA.md](0260-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0270-IP_ROUTE-OSPF_LFA_TRAFFIC.test.ts` | [0270-IP_ROUTE-OSPF_LFA_TRAFFIC.md](0270-IP_ROUTE-OSPF_LFA_TRAFFIC.md) | 已有文档 |
| `0280-IP_ROUTE-OSPF_LFA.test.ts` | [0280-IP_ROUTE-OSPF_LFA.md](0280-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0290-IP_ROUTE-OSPF_LFA.test.ts` | [0290-IP_ROUTE-OSPF_LFA.md](0290-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0300-IP_ROUTE-OSPF_LFA.test.ts` | [0300-IP_ROUTE-OSPF_LFA.md](0300-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0310-IP_ROUTE-OSPF_LFA.test.ts` | [0310-IP_ROUTE-OSPF_LFA.md](0310-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0320-IP_ROUTE-OSPF_LFA.test.ts` | [0320-IP_ROUTE-OSPF_LFA.md](0320-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0330-IP_ROUTE-OSPF_LFA.test.ts` | [0330-IP_ROUTE-OSPF_LFA.md](0330-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0340-IP_ROUTE-OSPF_LFA.test.ts` | [0340-IP_ROUTE-OSPF_LFA.md](0340-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0350-IP_ROUTE-OSPF_LFA.test.ts` | [0350-IP_ROUTE-OSPF_LFA.md](0350-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0360-IP_ROUTE-OSPF_LFA.test.ts` | [0360-IP_ROUTE-OSPF_LFA.md](0360-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0370-IP_ROUTE-OSPF_LFA.test.ts` | [0370-IP_ROUTE-OSPF_LFA.md](0370-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0380-IP_ROUTE-OSPF_LFA.test.ts` | [0380-IP_ROUTE-OSPF_LFA.md](0380-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0390-IP_ROUTE-OSPF_LFA.test.ts` | [0390-IP_ROUTE-OSPF_LFA.md](0390-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0400-IP_ROUTE-OSPF_LFA.test.ts` | [0400-IP_ROUTE-OSPF_LFA.md](0400-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0410-IP_ROUTE-OSPF_LFA.test.ts` | [0410-IP_ROUTE-OSPF_LFA.md](0410-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0420-IP_ROUTE-OSPF_LFA.test.ts` | [0420-IP_ROUTE-OSPF_LFA.md](0420-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0430-IP_ROUTE-OSPF_LFA.test.ts` | [0430-IP_ROUTE-OSPF_LFA.md](0430-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0440-IP_ROUTE-OSPF_LFA.test.ts` | [0440-IP_ROUTE-OSPF_LFA.md](0440-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
