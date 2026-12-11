# OSPF LFA 倒换时间分析（发包丢包统计）

> 数据来源：`02-ospf_lfa` 全量回归（37/37 通过）。
> 日志：`/tmp/opencode/ospf_lfa_full_rerun.log`
> 报告：`test-report/test-report-default-regression-2026-12-03_03-18-00.html`

## 1. 测量方法

相关用例均按 **1 包/ms** 发包：

- `burst_size = 1`
- `gap = 1 ms`
- 即约 1000 pps

因此可用接收匹配报文数反推中断时长：

```text
丢包数 ≈ 中断毫秒数
倒换时间 ≈ 发送包数 − 抓包匹配数
```

> 误差约 ±1～2 ms，来源为仪表发送/抓包开销和边界报文。

## 2. 测量结果

| 用例 | 场景 | 发送 | 收到 | 丢包 | 倒换/中断时间 |
|---|---|---:|---:|---:|---:|
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | OSPF LFA + BFD 保护切换 | 5000 | 4977 | 23 | ≈23 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 预热（故障前） | 100 | 100 | 0 | 0 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | BGP 递归到 OSPF LFA（已知失败） | 5000 | 3277 | 1723 | **≈1723 ms** ⚠️ |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 节点保护 LFA，主下一跳节点下线 | 5000 | 4992 | 8 | ≈8 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 1：链路故障（link+node LFA） | 5000 | 4983 | 17 | ≈17 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 2：节点故障（link+node LFA） | 5000 | 4992 | 8 | ≈8 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 并行链路主链路故障 | 5000 | 4990 | 10 | ≈10 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 本地接口 shutdown（无 BFD） | 5000 | 4974 | 26 | ≈26 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 第 1 次故障 | 6000 | 5986 | 14 | ≈14 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 第 2 次故障 | 6000 | 5981 | 19 | ≈19 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 第 3 次故障 | 6000 | 5984 | 16 | ≈16 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 等开销 ECMP 单路径故障 | 5000 | 4990 | 10 | ≈10 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 1：A-B 故障（B 成员切换） | 6000 | 5983 | 17 | ≈17 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 2：A-D 故障（D 成员切换） | 6000 | 5986 | 14 | ≈14 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 1：只关 A-B | 6000 | 5990 | 10 | ≈10 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 2：只关 A-C | 6000 | 5981 | 19 | ≈19 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 3：A-B、A-C 同时故障 | 6000 | 5974 | 26 | ≈26 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 1：链路故障（link 保护可用） | 6000 | 5993 | 7 | ≈7 ms |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 周期 2：主下一跳节点整体下线（无节点保护） | 12000 | 6102 | 5898 | **≈5898 ms（≈5.9 s）** |

## 3. 汇总

### 3.1 正常 LFA 快速倒换

共 16 次有效测量（不含 0270 已知失败、0250 节点故障重收敛）：

| 指标 | 数值 |
|---|---:|
| 最小 | 7 ms |
| 最大 | 26 ms |
| 平均 | ≈15.3 ms |
| 中位数 | ≈16.5 ms |
| 判定 | 全部满足 `< 50 ms` |

### 3.2 特殊结果

| 用例 | 实测 | 说明 |
|---|---:|---|
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | ≈1723 ms | `test.failing` 跟踪的已知缺陷：BGP 路由递归到 OSPF LFA 受保护前缀时，倒换时间远超 50 ms。Jest 统计为 PASS 是因为 `test.failing` 期望该用例失败，不能视为正常倒换性能。 |
| 0250 周期 2 | ≈5898 ms | 只有 link 保护时主下一跳设备整体下线，LFA 无法保护节点故障，需要等待 OSPF 重新收敛到 A-E-C。该值属于**重收敛时间**，不是 LFA 快速倒换时间；测试判据为接收数 >4500。 |

## 4. 结论

1. 正常 LFA 场景的倒换时间集中在 **7～26 ms**，平均约 **15 ms**，均满足 `< 50 ms`。
2. ECMP 场景（0180/0190/0200）倒换时间为 **10～26 ms**，与普通 LFA 场景处于同一水平。
3. 需要单独关注两项：
   - **0270**：BGP 递归 OSPF LFA 的已知缺陷，实测约 **1.7 s**；
   - **0250 周期 2**：无节点保护时节点故障依赖 OSPF 重收敛，实测约 **5.9 s**。

## 5. 复现方式

```bash
npx jest -i --config=config/jest.default-regression.config.cjs \
  "test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/"
```

从日志中提取每个用例的：

```text
✅ Found <received> matching packet(s) (expected: GreaterThan <threshold>)
❌ Only found <received> matching packet(s), expected GreaterThan <threshold>
```

再结合用例源码中的 `burst_count` 得到发送包数，即可计算倒换时间。

## 6. 新增回切用例实测（2026-12-03）

| 用例 | 场景 | 发送 | 接收 | 丢包 | 时间 |
| --- | --- | ---: | ---: | ---: | ---: |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 并行链路主链路恢复后 LFA 回切 | 40000 | 40000 | 0 | **0 ms** |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | ECMP 单成员恢复后回切等价路径 | 40000 | 40000 | 0 | **0 ms** |
| OSPF_LFA_SWITCHOVER_TIME_ANALYSIS | 节点保护 LFA 节点恢复后回切 | 40000 | 40000 | 0 | **0 ms** |

说明：

- 0210/0220 在持续 40000 包（约 40s）窗口内回切丢包为 0。
- 0230 的节点整体恢复场景实测 40000 包 0 丢包；之前一次失败由拓扑后端异常和等待条件正则错误导致。
- 三个用例均在 `no shutdown` 后等待 10s，并用一次性检查确认路由仍在备份路径后才开始打流；回切发生在流内。
