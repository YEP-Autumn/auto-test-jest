import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *                          +--------+                   +--------+
 *                          |        |--PortA <=> PortA--|        |
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *                          |        |--PortC <=> PortC--|        |
 *                          +--------+                   +--------+
 *
 * 初始不配置 LFA，先让 OSPF 邻居和路由收敛稳定，再在 DUTA 上反复
 * 使能 / 删除 `fast-reroute per-prefix enable`。每次变更后校验：
 *   - 邻居保持 Full；
 *   - 203.0.113.2 的主下一跳始终为 10.0.12.2；
 *   - 使能时出现 repair path 10.0.21.2，删除后 repair path 消失；
 *   - ping 2.2.2.2 始终 0% 丢包。
 */
test("OSPF 邻居与路由稳定后反复使能和删除 LFA，协议状态与转发路径保持正常", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.21.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip address 198.51.100.1/24",
    "exit",
    "interface loopback0",
    "ip address 1.1.1.1/32",
    "no shutdown",
    "exit",
    "router ospf",
    "network 10.0.12.0/24 area 0",
    "network 10.0.21.0/24 area 0",
    "network 1.1.1.1/32 area 0",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.21.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip address 203.0.113.1/24",
    "exit",
    "interface loopback0",
    "ip address 2.2.2.2/32",
    "no shutdown",
    "exit",
    "router ospf",
    "network 10.0.12.0/24 area 0",
    "network 10.0.21.0/24 area 0",
    "network 203.0.113.0/24 area 0",
    "network 2.2.2.2/32 area 0",
    "exit",
    "end",
  ]);

  // 基线：OSPF 邻居、主路径和连通性全部稳定，此时 LFA 尚未配置。
  testHelper.ReadyCheckDutA("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutB(
    "show ip route 1.1.1.1",
    new RegExp("10\\.0\\.12\\.1,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA("ping 2.2.2.2", " 0% packet loss", 60_000);
  testHelper.ReadyCheckDutB("ping 1.1.1.1", " 0% packet loss", 60_000);

  testHelper.ExecRetMatchDutA(
    "show running-config | include fast-reroute",
    "fast-reroute per-prefix enable",
    true,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    "Area 0.0.0.0",
    new RegExp("Fast-reroute per-prefix\\s*:\\s*disabled"),
  ]);

  // 连续 3 轮使能 / 删除，验证配置可重复下发且不产生残留状态。
  for (let cycle = 1; cycle <= 3; cycle++) {
    testHelper.ExecConfigDutA([
      "configure terminal",
      "router ospf",
      "fast-reroute per-prefix enable",
      "exit",
      "end",
    ]);

    testHelper.ExecRetMatchDutA(
      "show running-config | include fast-reroute",
      "fast-reroute per-prefix enable",
    );
    testHelper.ReadyCheckDutA(
      "show ip ospf fast-reroute per-prefix",
      new RegExp("Fast-reroute per-prefix\\s*:\\s*enabled"),
      60_000,
    );
    // 203.0.113.0/24 的 LFA 备份下一跳为备用链路 10.0.21.2。
    testHelper.ReadyCheckDutA(
      "show ip ospf fast-reroute per-prefix",
      new RegExp("203\\.0\\.113\\.0/24[\\s\\S]*?10\\.0\\.21\\.2"),
      60_000,
    );
    testHelper.ReadyCheckDutA(
      "show ip route 203.0.113.2",
      new RegExp("repair path: 10\\.0\\.21\\.2 via"),
      60_000,
    );
    testHelper.ExecRetMatchDutA("show ip ospf neighbor", "Full");
    testHelper.ExecRetMatchDutA(
      "show ip route 203.0.113.2",
      new RegExp("10\\.0\\.12\\.2,\\s+via"),
    );
    testHelper.ReadyCheckDutA("ping 2.2.2.2", " 0% packet loss", 60_000);

    testHelper.ExecConfigDutA([
      "configure terminal",
      "router ospf",
      "no fast-reroute per-prefix enable",
      "exit",
      "end",
    ]);

    testHelper.ExecRetMatchDutA(
      "show running-config | include fast-reroute",
      "fast-reroute per-prefix enable",
      true,
    );
    testHelper.ReadyCheckDutA(
      "show ip ospf fast-reroute per-prefix",
      new RegExp("Fast-reroute per-prefix\\s*:\\s*disabled"),
      60_000,
    );
    // LFA 删除后，RIB 中不应再保留 repair path，但主路径不能变化。
    testHelper.ReadyCheckDutA(
      "show ip route 203.0.113.2",
      new RegExp("repair path:"),
      60_000,
      true,
    );
    testHelper.ExecRetMatchDutA("show ip ospf neighbor", "Full");
    testHelper.ExecRetMatchDutA(
      "show ip route 203.0.113.2",
      new RegExp("10\\.0\\.12\\.2,\\s+via"),
    );
    testHelper.ReadyCheckDutA("ping 2.2.2.2", " 0% packet loss", 60_000);
  }

  // 对端始终未改动 LFA 配置，反向验证其邻居与转发也保持稳定。
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 60_000);
  testHelper.ReadyCheckDutB("ping 1.1.1.1", " 0% packet loss", 60_000);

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
    `interface ${Port.C}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no shutdown",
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
    `interface ${Port.C}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
