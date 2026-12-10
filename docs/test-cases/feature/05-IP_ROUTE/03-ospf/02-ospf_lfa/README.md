# 02-ospf_lfa OSPF LFA

- 脚本目录：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`
- 用例文档目录：`docs/test-cases/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`
- 脚本数量：49
- 用例文档数量：49
- 上级索引：[README.md](../README.md)

## 编号规则

用例按功能类型连续编排，编号以 10 为步长递增，同类用例相邻放置；新增用例插入对应分组，组内顺延并保持步长 10。CLI 用例在 `02-ospf_lfa/cli` 目录内使用同一规则独立编号。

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

| 子目录 | 目录索引 | 脚本数量 | 用例文档数量 |
| --- | --- | --- | --- |
| `cli/` | [`cli/README.md`](cli/README.md) | 5 | 5 |
| `func/` | [`func/README.md`](func/README.md) | 44 | 44 |

## 文档

| 文档 | 说明 |
| --- | --- |
| [OSPF_LFA_PLAN.md](OSPF_LFA_PLAN.md) | OSPF LFA 整体测试计划、阶段划分与编号预留 |
| [OSPF_LFA_RESEARCH.md](OSPF_LFA_RESEARCH.md) | OSPF LFA 功能调研、设备 CLI 实测与测试设计 |
| [LARGE_TOPOLOGY_DESIGN.md](LARGE_TOPOLOGY_DESIGN.md) | 9～12 台 DUT 的 RFC 原图规模用例设计 |

## 脚本

当前目录无直属脚本。
