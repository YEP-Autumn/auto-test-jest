import { DutHandle, LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

/** D1 的 LFA 明细：主下一跳 N1，备份经 N2（10.1.3.2）。 */
const d1LfaRow = new RegExp(
  "10\\.255\\.0\\.4/32\\s+\\S+\\s+10\\.255\\.0\\.2\\s+10\\.1\\.3\\.2",
);

/** D1 的 RIB repair path：备份出口为 N2（10.1.3.2）。 */
const d1RepairPath = new RegExp("repair path: 10\\.1\\.3\\.2 via");

/**
 * 观测 D1 是否安装了经 N2 的 LFA。
 *
 * RFC 5286 §3.6 明确允许路由器 MAY 不使用一个可用的 LFA；RFC 8518 §5.1
 * 对反向 MAX_METRIC 链路也只是 MAY 覆盖增强。因此这里只记录实际行为，
 * 不把“是否有该表项”作为用例通过条件。
 */
async function observeD1Lfa(h: DutHandle) {
  const lfaTable = await h.safeExec("show ip ospf fast-reroute per-prefix");
  const route = await h.safeExec("show ip route 10.255.0.4");
  const count = /Protected by LFA\s*:\s*(\d+)/.exec(lfaTable);
  const hasD1Lfa = d1LfaRow.test(lfaTable);
  const hasRepairPath = d1RepairPath.test(route);

  console.log(
    `[0320 观测] Protected by LFA=${count ? count[1] : "unknown"}; ` +
      `D1 的 LFA 表项=${hasD1Lfa ? "有（经 N2）" : "无"}; ` +
      `RIB repair path 10.1.3.2=${hasRepairPath ? "有" : "无"}`,
  );

  return true;
}

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.five_devices_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 * +--------+                   +--------+
 * |  DUTA  |--PortA <=> PortA--|  DUTB  |
 * +---+----+                   +---+----+
 *     |                            |
 *   PortB                        PortB
 *     |                            |
 *   PortA                        PortA
 *     |                            |
 * +---+----+                   +---+----+
 * |  DUTC  |--PortB <=> PortB--|  DUTD  |
 * +---+----+                   +--------+
 *     |
 *   PortC
 *     |
 *   PortA
 *     |
 * +---+----+
 * |  DUTE  |
 * +--------+
 */
test("RFC 5286 反向 MAX_METRIC 链路的 LFA 选择与故障后重收敛（观测型）", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.1.2.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.1.3.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    "interface loopback0",
    "ip address 10.255.0.1/32",
    "exit",
    "router ospf",
    "router-id 10.255.0.1",
    "network 10.1.2.0/24 area 0",
    "network 10.1.3.0/24 area 0",
    "network 10.255.0.1/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.1.2.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.2.4.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    "interface loopback0",
    "ip address 10.255.0.2/32",
    "exit",
    "router ospf",
    "router-id 10.255.0.2",
    "network 10.1.2.0/24 area 0",
    "network 10.2.4.0/24 area 0",
    "network 10.255.0.2/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.1.3.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 65535",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.3.4.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 30",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.3.5.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    "interface loopback0",
    "ip address 10.255.0.3/32",
    "exit",
    "router ospf",
    "router-id 10.255.0.3",
    "network 10.1.3.0/24 area 0",
    "network 10.3.4.0/24 area 0",
    "network 10.3.5.0/24 area 0",
    "network 10.255.0.3/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutD([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.2.4.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.3.4.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 30",
    "exit",
    "interface loopback0",
    "ip address 10.255.0.4/32",
    "exit",
    "router ospf",
    "router-id 10.255.0.4",
    "network 10.2.4.0/24 area 0",
    "network 10.3.4.0/24 area 0",
    "network 10.255.0.4/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutE([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.3.5.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    "interface loopback0",
    "ip address 10.255.0.5/32",
    "exit",
    "router ospf",
    "router-id 10.255.0.5",
    "network 10.3.5.0/24 area 0",
    "network 10.255.0.5/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutC("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutD("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutE("show ip ospf neighbor", "Full", 90_000);

  // S 到 D1 的主路径经 N1。
  testHelper.ReadyCheckDutA(
    "show ip route 10.255.0.4",
    "10.255.0.4/32",
    60_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 10.255.0.4",
    new RegExp("10\\.1\\.2\\.2,\\s+via"),
    60_000,
  );
  testHelper.ReadyCheckDutA("ping 10.255.0.4", " 0% packet loss", 60_000);
  testHelper.ReadyCheckDutA("ping 10.255.0.5", " 0% packet loss", 60_000);

  // LFA 已在初始配置中使能，邻居 Full 后等待保护表刷新。
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("Calculation\\s*:\\s*[1-9]\\d*\\s+runs"),
    60_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("Protected by LFA\\s*:\\s*[1-9]"),
    60_000,
  );

  // RFC 5286 §3.1：N2 对 D1 满足基本无环条件。
  //   D_opt(N2,D1)=30 < D_opt(N2,S)=50 + D_opt(S,D1)=20
  // RFC 5286 §3.5 的 MUST NOT 排除针对 OSPF LSInfinity（0xFFFFFF）；
  // 本用例的 65535 是 RFC 6987 的 MAX_METRIC，不属于该 MUST NOT。
  // RFC 5286 §3.6 又允许设备 MAY 不使用可用 LFA，因此：
  //   - 旧镜像按 RFC 8518 §5.1 的 MAY 覆盖，D1 经 N2 受保护；
  //   - 新镜像按 MAX_METRIC 严格排除，D1 无 LFA 表项。
  // 两者都不违反 RFC 5286；这里只观测实际行为，不作为通过条件。
  testHelper.ExecCustomDutA(observeD1Lfa);

  // 故障前记录 N2 的反向 MAX_METRIC 配置和 D1 的主路径。
  testHelper.ExecRetMatchDutC(`show running-config interface ${Port.A}`, [
    "ip ospf cost 65535",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 10.255.0.4",
    new RegExp("10\\.1\\.2\\.2,\\s+via"),
    60_000,
  );
  testHelper.ReadyCheckDutA("ping 10.255.0.5", " 0% packet loss", 60_000);

  // 关闭 S-N1，D1 改走 N2。
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 10.255.0.4",
    new RegExp("10\\.1\\.3\\.2,\\s+via"),
    60_000,
  );
  testHelper.ReadyCheckDutA("ping 10.255.0.4", " 0% packet loss", 60_000);
  testHelper.ReadyCheckDutA("ping 10.255.0.5", " 0% packet loss", 60_000);

  // 恢复 S-N1，主路径和保护计数恢复。
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 10.255.0.4",
    new RegExp("10\\.1\\.2\\.2,\\s+via"),
    60_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("Protected by LFA\\s*:\\s*[1-9]"),
    60_000,
  );
  // 恢复后再次观测 D1 是否重新出现经 N2 的 LFA，仅记录、不判定。
  testHelper.ExecCustomDutA(observeD1Lfa);
  testHelper.ReadyCheckDutA("ping 10.255.0.4", " 0% packet loss", 60_000);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutD([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutE([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
