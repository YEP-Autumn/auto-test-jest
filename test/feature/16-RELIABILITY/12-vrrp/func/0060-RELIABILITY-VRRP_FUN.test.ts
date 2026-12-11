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
test("VRRP 双机选举 Master/Backup 并支持优先级抢占切换", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    "router vrrp 1",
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
    "router vrrp 1",
    "disable",
    "exit",
    "router vrrp 1",
    `interface ${Port.A}`,
    "priority 50",
    "enable",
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

  testHelper.CleanConfigDutA([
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
