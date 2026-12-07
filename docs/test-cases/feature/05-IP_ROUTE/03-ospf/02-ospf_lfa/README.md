# 02-ospf_lfa OSPF LFA

- 脚本目录：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`
- 用例文档目录：`docs/test-cases/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`
- 脚本数量：44
- 用例文档数量：44
- 上级索引：[README.md](../README.md)

## 编号规则

功能用例按功能大类分段，段内以 10 为步长递增；新增用例放入对应功能段，段内编号顺延。CLI 用例沿用同一分段规则，放在 `02-ospf_lfa_cli` 目录。

| 编号段 | 功能类型 | 覆盖内容 |
| --- | --- | --- |
| `0010~0099` | 基础与 CLI | 基线、链路保护、节点保护、无备份路径、无环不等式、接口角色、全局使能、多进程、tie-break CLI |
| `0100~0199` | 快速倒换与回切 | BFD、VRF + BFD、node、link+node、Broadcast、并行链路、连续故障、链路/ECMP/节点回切 |
| `0200~0299` | ECMP | ECMP 共存、成员独立 LFA、双 ECMP 独立第三方 LFA |
| `0300~0399` | 动态选路 | 开销变化、备份下一跳切换、保护类型升级、非对称开销 |
| `0400~0499` | 多区域、外部与网络类型 | ABR 汇总、外部路由、默认路由、ASBR 汇总、NBMA/P2MP |
| `0500~0599` | RFC 5286 | Figure 1 正例/反例、Figure 7、MAX_METRIC |
| `0600~0699` | RFC 6571 | Triangle、Full Mesh、Figure 1、Figure 4、Figure 5 |
| `0700~0799` | RFC 8518 | MHP 简化/原图、双 ASBR、Figure 1 |
| `0800~0899` | 稳定性与异常 | 反复启停、仅 link 保护节点下线、BGP 递归异常、能力不支持 |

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
| `0041-IP_ROUTE-OSPF_LFA.test.ts` | [0041-IP_ROUTE-OSPF_LFA.md](0041-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0050-IP_ROUTE-OSPF_LFA.test.ts` | [0050-IP_ROUTE-OSPF_LFA.md](0050-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0100-IP_ROUTE-OSPF_LFA.test.ts` | [0100-IP_ROUTE-OSPF_LFA.md](0100-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0110-IP_ROUTE-OSPF_LFA.test.ts` | [0110-IP_ROUTE-OSPF_LFA.md](0110-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0120-IP_ROUTE-OSPF_LFA.test.ts` | [0120-IP_ROUTE-OSPF_LFA.md](0120-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0130-IP_ROUTE-OSPF_LFA.test.ts` | [0130-IP_ROUTE-OSPF_LFA.md](0130-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0140-IP_ROUTE-OSPF_LFA.test.ts` | [0140-IP_ROUTE-OSPF_LFA.md](0140-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0150-IP_ROUTE-OSPF_LFA.test.ts` | [0150-IP_ROUTE-OSPF_LFA.md](0150-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0160-IP_ROUTE-OSPF_LFA.test.ts` | [0160-IP_ROUTE-OSPF_LFA.md](0160-IP_ROUTE-OSPF_LFA.md) | 已有文档，待复测 |
| `0170-IP_ROUTE-OSPF_LFA.test.ts` | [0170-IP_ROUTE-OSPF_LFA.md](0170-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0180-IP_ROUTE-OSPF_LFA.test.ts` | [0180-IP_ROUTE-OSPF_LFA.md](0180-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0190-IP_ROUTE-OSPF_LFA.test.ts` | [0190-IP_ROUTE-OSPF_LFA.md](0190-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0195-IP_ROUTE-OSPF_LFA.test.ts` | [0195-IP_ROUTE-OSPF_LFA.md](0195-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0200-IP_ROUTE-OSPF_LFA.test.ts` | [0200-IP_ROUTE-OSPF_LFA.md](0200-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0210-IP_ROUTE-OSPF_LFA.test.ts` | [0210-IP_ROUTE-OSPF_LFA.md](0210-IP_ROUTE-OSPF_LFA.md) | 已有文档，待执行 |
| `0220-IP_ROUTE-OSPF_LFA.test.ts` | [0220-IP_ROUTE-OSPF_LFA.md](0220-IP_ROUTE-OSPF_LFA.md) | 已有文档，待执行 |
| `0300-IP_ROUTE-OSPF_LFA.test.ts` | [0300-IP_ROUTE-OSPF_LFA.md](0300-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0310-IP_ROUTE-OSPF_LFA.test.ts` | [0310-IP_ROUTE-OSPF_LFA.md](0310-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0320-IP_ROUTE-OSPF_LFA.test.ts` | [0320-IP_ROUTE-OSPF_LFA.md](0320-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0330-IP_ROUTE-OSPF_LFA.test.ts` | [0330-IP_ROUTE-OSPF_LFA.md](0330-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0400-IP_ROUTE-OSPF_LFA.test.ts` | [0400-IP_ROUTE-OSPF_LFA.md](0400-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0420-IP_ROUTE-OSPF_LFA.test.ts` | [0420-IP_ROUTE-OSPF_LFA.md](0420-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0500-IP_ROUTE-OSPF_LFA.test.ts` | [0500-IP_ROUTE-OSPF_LFA.md](0500-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0510-IP_ROUTE-OSPF_LFA.test.ts` | [0510-IP_ROUTE-OSPF_LFA.md](0510-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0520-IP_ROUTE-OSPF_LFA.test.ts` | [0520-IP_ROUTE-OSPF_LFA.md](0520-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0530-IP_ROUTE-OSPF_LFA.test.ts` | [0530-IP_ROUTE-OSPF_LFA.md](0530-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0600-IP_ROUTE-OSPF_LFA.test.ts` | [0600-IP_ROUTE-OSPF_LFA.md](0600-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0610-IP_ROUTE-OSPF_LFA.test.ts` | [0610-IP_ROUTE-OSPF_LFA.md](0610-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0620-IP_ROUTE-OSPF_LFA.test.ts` | [0620-IP_ROUTE-OSPF_LFA.md](0620-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0630-IP_ROUTE-OSPF_LFA.test.ts` | [0630-IP_ROUTE-OSPF_LFA.md](0630-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0640-IP_ROUTE-OSPF_LFA.test.ts` | [0640-IP_ROUTE-OSPF_LFA.md](0640-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0650-IP_ROUTE-OSPF_LFA.test.ts` | [0650-IP_ROUTE-OSPF_LFA.md](0650-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0660-IP_ROUTE-OSPF_LFA.test.ts` | [0660-IP_ROUTE-OSPF_LFA.md](0660-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0700-IP_ROUTE-OSPF_LFA.test.ts` | [0700-IP_ROUTE-OSPF_LFA.md](0700-IP_ROUTE-OSPF_LFA.md) | 已有文档 |
| `0710-IP_ROUTE-OSPF_LFA.test.ts` | [0710-IP_ROUTE-OSPF_LFA.md](0710-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0720-IP_ROUTE-OSPF_LFA.test.ts` | [0720-IP_ROUTE-OSPF_LFA.md](0720-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0730-IP_ROUTE-OSPF_LFA.test.ts` | [0730-IP_ROUTE-OSPF_LFA.md](0730-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0800-IP_ROUTE-OSPF_LFA.test.ts` | [0800-IP_ROUTE-OSPF_LFA.md](0800-IP_ROUTE-OSPF_LFA.md) | 已有文档，已知失败（test.failing） |
| `0810-IP_ROUTE-OSPF_LFA.test.ts` | [0810-IP_ROUTE-OSPF_LFA.md](0810-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
| `0820-IP_ROUTE-OSPF_LFA.test.ts` | [0820-IP_ROUTE-OSPF_LFA.md](0820-IP_ROUTE-OSPF_LFA.md) | 已有文档，已实测通过 |
