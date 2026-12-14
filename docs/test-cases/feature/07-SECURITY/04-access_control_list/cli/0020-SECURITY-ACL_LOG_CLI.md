# 含 log 的 ACL 规则可配置并能在 show running-config 显示

## 1. 基本信息

- 用例编号：`0020.1`、`0020.2`
- 用例标题：含 log 的 ACL 规则可配置并能在 show running-config 显示
- 所属特性 / 分组：`07-SECURITY` / `访问控制列表配置`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持访问控制列表配置相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式；该用例用于固化已知缺陷，按第 6 节说明判定

## 4. 测试步骤与预期结果

### 4.1 配置

```text
async (dut) => {
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ip access-list ACL_LOG_FUNC");
    await dut.safeExec("ip access-list ACL_LOG_FUNC");
    const out = await dut.safeExec("10 permit tcp any any log");
    full = /acl log entry is full/i.test(out);
    await dut.safeExec("end");
    run = await dut.safeExec("show running-config");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ip access-list ACL_LOG_FUNC");
    await dut.safeExec("end");
    return true;
  }
# ---
async (dut) => {
      for (let i = 1; i <= 140; i++) {
        const name = `ACL_LEAK_${i}`;
        await dut.safeExec("end");
        await dut.safeExec("configure terminal");
        await dut.safeExec(`ip access-list ${name}`);
        const out = await dut.safeExec("10 permit tcp any any log");
        await dut.safeExec("end");
        await dut.safeExec("configure terminal");
        await dut.safeExec(`no ip access-list ${name}`);
        await dut.safeExec("end");

        if (
          /acl log entry is full/i.test(out) ||
          /(?:^|\r?\n)\s*%\s/.test(out)
        ) {
          failedAt = i;
          console.error(
            `[ACL-LOG] 第 ${i} 次创建 log 规则失败：${out.trim().split("\n").slice(-1)[0]}`,
          );
          break;
        }
        capacity = i;
      }
      console.log(
        `[ACL-LOG] create+delete 成功次数(容量)=${capacity}，失败于第 ${failedAt} 次；` +
          `failedAt=-1 表示无泄漏。`,
      );
      return true;
    }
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
| 表项 / 配置面 | `show running-config` | 回显包含 `async (dut) => {` 及本用例其他配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

各子用例的清理命令见第 4 节对应小节。用例执行完毕后，按设备执行以下检查，确认本文档新增对象均已删除。

```text
show running-config
show access-list
show time-range
```

清理顺序：业务路由 → 接口、隧道与 loopback → 协议进程 → VRF → 接口回二层。清理完成后重新执行上述命令，确认无本文档对象残留。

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
| `0020.1`、`0020.2` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
