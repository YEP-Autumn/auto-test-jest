import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_2,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *   +--------+                   +--------+
 *   |        |--PortA <=> PortA--|        |
 *   |  DUTA  |                   |  DUTB  |
 *   |        |--PortB <=> PortB--|        |
 *   +--------+                   +--------+
 *
 */
test("VRRP 通过 BFD 联动检测上行链路并触发主备切换", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.1.12.1/24",
    "exit",
    `bfd test peer-ip 10.1.12.2 interface ${Port.B} auto`,
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.1.12.2/24",
    "exit",
    `bfd test peer-ip 10.1.12.1 interface ${Port.B} auto`,
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show bfd session detail",
    "Session State : Up",
    1000 * 30,
  );
  testHelper.ReadyCheckDutB(
    "show bfd session detail",
    "Session State : Up",
    1000 * 30,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `track 10 bfd source interface ${Port.B} destination 10.1.12.2`,
    "end",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router vrrp 1",
    "track 10 decrement 150",
    `interface ${Port.A}`,
    "priority 200",
    "virtual-ip 10.0.12.100",
    "advertisement-interval 1",
    "enable",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "router vrrp 1",
    `interface ${Port.A}`,
    "priority 100",
    "virtual-ip 10.0.12.100",
    "advertisement-interval 1",
    "enable",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show vrrp",
    "State               : Master",
    1000 * 30,
  );
  testHelper.ReadyCheckDutB(
    "show vrrp",
    "State               : Backup",
    1000 * 20,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "shutdown",
    "end",
  ]);

  testHelper.ReadyCheckDutB(
    "show vrrp",
    "State               : Master",
    1000 * 30,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "no shutdown",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show vrrp",
    "State               : Master",
    1000 * 30,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    "no track 10",
    "no bfd test",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    "no bfd test",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
