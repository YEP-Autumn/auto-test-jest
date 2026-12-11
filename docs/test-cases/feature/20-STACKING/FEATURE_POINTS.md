# 20-STACKING 堆叠 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/20_堆叠配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-stacking_boot Stacking启动配置 | 3 | 当前测试环境无法组建堆叠，Stacking 启动配置标记 Blocked；stack enable 在当前环境被拒绝；stack slot 与 priority 在当前环境无法验证 |
| 02-line_card_removal 删除线卡配置 | 2 | 当前测试环境无法验证线卡移除，删除线卡配置标记 Blocked；stack release slot 在当前环境无法验证 |
| 03-stacking_dual_master_detection Stacking双主检测配置 | 2 | 当前测试环境无法形成双主，双主检测配置标记 Blocked；stack dual-active 检测在当前环境无法验证 |

## 2. UG 功能点清单

### 20.3 Stacking双主检测配置  
- 配置直连方式双主检测
- 配置lacp 方式双主检测

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

