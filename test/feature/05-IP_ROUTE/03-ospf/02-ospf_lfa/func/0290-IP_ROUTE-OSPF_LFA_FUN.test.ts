import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 15);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.six_devices_topo_links_type_6,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("OSPF LFA tie-break 的 interface-disjoint 与 broadcast-interface-disjoint 按 index 优先级在独立接口和广播域备份间切换", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "ip ospf network broadcast",
    "ip ospf cost 2",
    "ip ospf priority 1",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.4.1/24",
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
    "ip address 10.0.1.2/24",
    "ip ospf network broadcast",
    "ip ospf cost 1",
    "ip ospf priority 100",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.6.1/24",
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
    "ip address 10.0.1.3/24",
    "ip ospf network broadcast",
    "ip ospf cost 3",
    "ip ospf priority 50",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.3.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 2",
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

  testHelper.ExecConfigDutD([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.2.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.3.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 2",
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

  testHelper.ExecConfigDutF([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.4.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 3",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.6.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 2",
    "exit",
    "interface loopback0",
    "ip address 6.6.6.6/32",
    "exit",
    "router ospf",
    "router-id 6.6.6.6",
    "network 10.0.0.0/8 area 0",
    "network 6.6.6.6/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutE([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 2",
    "no shutdown",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "switchport access vlan 2",
    "no shutdown",
    "exit",
    `interface ${Port.C}`,
    "switchport mode access",
    "switchport access vlan 2",
    "no shutdown",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip ospf neighbor",
    new RegExp("2\\.2\\.2\\.2\\s+\\d+\\s+Full"),
    120_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf neighbor",
    new RegExp("3\\.3\\.3\\.3\\s+\\d+\\s+Full"),
    120_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf neighbor",
    new RegExp("6\\.6\\.6\\.6\\s+\\d+\\s+Full"),
    120_000,
  );
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutC("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutD("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutF("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("10\\.0\\.1\\.2,\\s+via"),
    120_000,
  );

  // 默认优先级下 node-protecting 优先于 interface-disjoint，选择广播域内 DUTC。
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break interface-disjoint index 10",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 10",
    "fast-reroute per-prefix tie-break interface-disjoint index 20",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break interface-disjoint index 10",
    "fast-reroute per-prefix tie-break node-protecting index 20",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 10",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 20",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10",
    "fast-reroute per-prefix tie-break node-protecting index 20",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  // 各类型默认 index 边界验证。
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break interface-disjoint index 29",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break interface-disjoint index 31",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 255",
    "fast-reroute per-prefix tie-break node-protecting index 59",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 255",
    "fast-reroute per-prefix tie-break node-protecting index 61",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break interface-disjoint index 255",
    "fast-reroute per-prefix tie-break node-protecting index 69",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break interface-disjoint index 255",
    "fast-reroute per-prefix tie-break node-protecting index 71",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  // broadcast-interface-disjoint 默认 70 高于 downstream 默认 90。
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 255",
    "fast-reroute per-prefix tie-break interface-disjoint index 255",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 255",
    "fast-reroute per-prefix tie-break interface-disjoint index 255",
    "fast-reroute per-prefix tie-break downstream-path index 50",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  // interface-disjoint 默认 60 高于 downstream 默认 90。
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 255",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 255",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.4\\.2 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.4\\.2"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 255",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 255",
    "fast-reroute per-prefix tie-break interface-disjoint index 100",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "exit",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);

  testHelper.ReadyCheckDutA("ping 4.4.4.4", " 0% packet loss", 60_000);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf priority",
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
    "no ip ospf priority",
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
    "no ip ospf priority",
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
  testHelper.CleanConfigDutF([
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
    "vlan database",
    "no vlan 2",
    "exit",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "no shutdown",
    "exit",
    `interface ${Port.B}`,
    "no switchport access vlan",
    "switchport mode access",
    "no shutdown",
    "exit",
    `interface ${Port.C}`,
    "no switchport access vlan",
    "switchport mode access",
    "no shutdown",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
