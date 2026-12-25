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
test("OSPF 邻居在接口故障后撤销并在恢复后重新收敛", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "ip ospf hello-interval 1",
    "ip ospf dead-interval 4",
    "exit",
    "router ospf 1",
    "router-id 1.1.1.1",
    "network 10.0.12.0/24 area 0",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "ip ospf hello-interval 1",
    "ip ospf dead-interval 4",
    "exit",
    "router ospf 1",
    "router-id 2.2.2.2",
    "network 10.0.12.0/24 area 0",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip ospf neighbor",
    new RegExp("Full/(DR|Backup|DROther)"),
    1000 * 60,
  );
  testHelper.ReadyCheckDutB(
    "show ip ospf neighbor",
    new RegExp("Full/(DR|Backup|DROther)"),
    1000 * 60,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA("show ip ospf neighbor", "10.0.12.2", 30_000, true);
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "10.0.12.1", 30_000, true);

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip ospf neighbor",
    new RegExp("Full/(DR|Backup|DROther)"),
    1000 * 60,
  );
  testHelper.ReadyCheckDutB(
    "show ip ospf neighbor",
    new RegExp("Full/(DR|Backup|DROther)"),
    1000 * 60,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ospf 1",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router ospf 1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
