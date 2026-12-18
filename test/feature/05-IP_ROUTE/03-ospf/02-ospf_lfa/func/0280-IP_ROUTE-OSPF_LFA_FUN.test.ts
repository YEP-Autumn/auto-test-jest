import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 15);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.five_devices_topo_links_type_3,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("OSPF LFA tie-break 按类型与 index 选择备份下一跳，required 过滤候选并支持恢复", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 3",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.13.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 3",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.14.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 3",
    "exit",
    "interface loopback0",
    "ip address 1.1.1.1/32",
    "exit",
    "router ospf",
    "router-id 1.1.1.1",
    "network 10.0.0.0/8 area 0",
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
    "ip ospf cost 3",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.25.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 2",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.23.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "exit",
    "interface loopback0",
    "ip address 2.2.2.2/32",
    "exit",
    "router ospf",
    "router-id 2.2.2.2",
    "network 10.0.0.0/8 area 0",
    "network 2.2.2.2/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.25.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 2",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.54.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 5",
    "exit",
    "interface loopback0",
    "ip address 5.5.5.5/32",
    "exit",
    "router ospf",
    "router-id 5.5.5.5",
    "network 10.0.0.0/8 area 0",
    "network 5.5.5.5/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutD([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.13.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 3",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.23.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "exit",
    "interface loopback0",
    "ip address 3.3.3.3/32",
    "exit",
    "router ospf",
    "router-id 3.3.3.3",
    "network 10.0.0.0/8 area 0",
    "network 3.3.3.3/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutE([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.14.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 3",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.54.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 5",
    "exit",
    "interface loopback0",
    "ip address 4.4.4.4/32",
    "exit",
    "router ospf",
    "router-id 4.4.4.4",
    "network 10.0.0.0/8 area 0",
    "network 4.4.4.4/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutC("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutD("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutE("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    120_000,
  );

  // 默认优先级选择 node-protecting 候选 DUTE。
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip route 5.5.5.5", [
    new RegExp("\\*\\s+10\\.0\\.12\\.2,\\s+via"),
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
  ]);
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp(
      "5\\.5\\.5\\.5/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2",
    ),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 10",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp(
      "5\\.5\\.5\\.5/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2",
    ),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break downstream index 10",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.13\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("5\\.5\\.5\\.5/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.13\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break downstream-path index 10",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.13\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("5\\.5\\.5\\.5/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.13\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting required index 10",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp(
      "5\\.5\\.5\\.5/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2",
    ),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break downstream required index 10",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.13\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("5\\.5\\.5\\.5/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.13\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break downstream-path required index 10",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.13\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("5\\.5\\.5\\.5/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.13\\.2"),
  ]);

  // downstream/downstream-path 默认 index 为 90。
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 89",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp(
      "5\\.5\\.5\\.5/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2",
    ),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 91",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.13\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("5\\.5\\.5\\.5/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.13\\.2"),
  ]);

  // index 数值越小优先级越高：node-protecting 在前时选择 DUTE。
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 10",
    "fast-reroute per-prefix tie-break downstream index 20",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp(
      "5\\.5\\.5\\.5/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2",
    ),
  ]);

  // 交换 index 后 downstream 优先级更高，选择 DUTD。
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break downstream index 10",
    "fast-reroute per-prefix tie-break node-protecting index 20",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.13\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("5\\.5\\.5\\.5/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.13\\.2"),
  ]);

  // 两个 required 同时生效时没有候选同时满足两个条件，撤销 LFA 备份路径。
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting required index 10",
    "fast-reroute per-prefix tie-break downstream required index 20",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path:"),
    60_000,
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path:"),
    true,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("5\\.5\\.5\\.5/32"),
    60_000,
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 5.5.5.5",
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp(
      "5\\.5\\.5\\.5/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2",
    ),
  ]);

  testHelper.ReadyCheckDutA("ping 5.5.5.5", " 0% packet loss", 60_000);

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

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
