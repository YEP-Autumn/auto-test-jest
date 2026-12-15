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
 *
 * DUTA 属于 Area 0，DUTB 为 Area 0/1 的 ABR，DUTC 为 Area 1 的 ASBR。
 * DUTC 将两条静态路由以 Type-2 外部路由发布，并使用 summary-address
 * 汇总为 172.16.0.0/15。DUTA 应只看到聚合前缀，删除汇总后恢复明细。
 */
test("ASBR 外部路由汇总后只发布聚合前缀，删除汇总后恢复明细", async () => {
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
    "ip route 172.16.0.0/16 null0",
    "ip route 172.17.0.0/16 null0",
    "router ospf",
    "network 10.0.23.0/24 area 1",
    "network 3.3.3.3/32 area 1",
    "redistribute static metric 20 metric-type 2",
    "summary-address 172.16.0.0/15",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutC("show ip ospf neighbor", "Full", 90_000);

  // 汇总后只应看到 172.16.0.0/15，不再看到两条 /16 明细。
  testHelper.ReadyCheckDutA(
    "show ip ospf route",
    new RegExp("E2\\s+172\\.16\\.0\\.0/15"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf route",
    new RegExp("E2\\s+172\\.(16|17)\\.0\\.0/16"),
    60_000,
    true,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 172.16.0.0/15",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    60_000,
  );

  // 删除外部汇总后，两条明细应重新出现，聚合前缀应撤销。
  testHelper.ExecConfigDutC([
    "configure terminal",
    "router ospf",
    "no summary-address 172.16.0.0/15",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip ospf route",
    new RegExp("E2\\s+172\\.16\\.0\\.0/16"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf route",
    new RegExp("E2\\s+172\\.17\\.0\\.0/16"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf route",
    new RegExp("E2\\s+172\\.16\\.0\\.0/15"),
    60_000,
    true,
  );

  // 重新配置汇总，确认聚合前缀可恢复。
  testHelper.ExecConfigDutC([
    "configure terminal",
    "router ospf",
    "summary-address 172.16.0.0/15",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip ospf route",
    new RegExp("E2\\s+172\\.16\\.0\\.0/15"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf route",
    new RegExp("E2\\s+172\\.(16|17)\\.0\\.0/16"),
    60_000,
    true,
  );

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
    "no ip route 172.16.0.0/16 null0",
    "no ip route 172.17.0.0/16 null0",
    `interface ${Port.B}`,
    "no shutdown",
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
