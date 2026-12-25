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
test("VRRP Track 上行链路故障后 Master 降优先级并切换", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    `track 10 interface ${Port.B} linkstate`,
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
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "exit",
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
  testHelper.ReadyCheckDutA(
    "show vrrp",
    "State               : Backup",
    1000 * 20,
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
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "exit",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
