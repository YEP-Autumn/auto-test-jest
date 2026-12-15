import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.three_devices_topo_links_type_4,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 * +--------+                   +--------+                   +--------+
 * |  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB <=> PortB--|  DUTC  |
 * +--------+                   +--------+                   +--------+
 */
test("多区域 ABR 汇总、外部 Type-1/Type-2 与默认路由正确发布但不受 LFA 保护，单 ABR 故障后撤销", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "ip ospf network point-to-point",
    "exit",
    "interface loopback0",
    "ip address 1.1.1.1/32",
    "exit",
    "router ospf",
    "network 10.0.12.0/24 area 0",
    "network 1.1.1.1/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "ip ospf network point-to-point",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.23.1/24",
    "ip ospf network point-to-point",
    "exit",
    "interface loopback0",
    "ip address 2.2.2.2/32",
    "exit",
    "router ospf",
    "network 10.0.12.0/24 area 0",
    "network 10.0.23.0/24 area 1",
    "network 2.2.2.2/32 area 0",
    "area 1 range 3.3.0.0/16",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.23.2/24",
    "ip ospf network point-to-point",
    "exit",
    "interface loopback0",
    "ip address 3.3.3.3/32",
    "exit",
    "interface loopback1",
    "ip address 172.16.1.1/32",
    "exit",
    "ip route 172.17.0.0/16 null0",
    "router ospf",
    "network 10.0.23.0/24 area 1",
    "network 3.3.3.3/32 area 1",
    "redistribute connected metric 20 metric-type 2",
    "redistribute static metric 20 metric-type 1",
    "default-information originate always metric-type 2",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutC("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutA("show ip ospf route", "3.3.0.0/16", 60_000);

  // 外部 LSA 比区域间路由晚到 1~2 秒，先等待再精确匹配，避免收敛时序抖动。
  testHelper.ReadyCheckDutA(
    "show ip ospf route",
    new RegExp("E1\\s+172\\.17\\.0\\.0/16"),
    90_000,
  );

  testHelper.ExecRetMatchDutA("show ip ospf route", [
    new RegExp("IA\\s+3\\.3\\.0\\.0/16"),
    new RegExp("E1\\s+172\\.17\\.0\\.0/16"),
    new RegExp("E2\\s+172\\.16\\.1\\.1/32"),
    new RegExp("E2\\s+0\\.0\\.0\\.0/0"),
  ]);

  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    "Area 0.0.0.0",
    new RegExp("Fast-reroute per-prefix\\s*:\\s*enabled"),
    new RegExp("LFA prefixes\\s*:\\s*[1-9]\\d*"),
    new RegExp("Protected by LFA\\s*:\\s*0\\b"),
  ]);

  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 60_000);

  // 单 ABR 路径故障后，区域间、外部和默认路由均应撤销。
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.0.0/16",
    "3.3.0.0/16",
    30_000,
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show ip route 3.3.0.0/16",
    "% Network not in table",
  );
  testHelper.ExecRetMatchDutA(
    "show ip route 172.17.0.0/16",
    "% Network not in table",
  );
  testHelper.ExecRetMatchDutA(
    "show ip route 0.0.0.0/0",
    "% Network not in table",
  );

  // 恢复链路，路由应重新学习。
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.0.0/16",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    60_000,
  );
  testHelper.ReadyCheckDutA("show ip route 0.0.0.0/0", "0.0.0.0/0", 60_000);
  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 60_000);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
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
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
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
    "no ip route 172.17.0.0/16 null0",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "no interface loopback1",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
