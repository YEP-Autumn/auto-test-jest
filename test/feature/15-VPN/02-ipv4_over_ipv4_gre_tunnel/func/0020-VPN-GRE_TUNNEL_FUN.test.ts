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
test("两台设备之间 GRE 隧道连通且可互相 ping", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    "interface tunnel1",
    "tunnel mode gre",
    `tunnel source ${Port.A}`,
    "tunnel destination 10.0.12.2",
    "ip address 192.168.1.1/30",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "exit",
    "interface tunnel1",
    "tunnel mode gre",
    `tunnel source ${Port.A}`,
    "tunnel destination 10.0.12.1",
    "ip address 192.168.1.2/30",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel1",
    "Interface current state: UP",
    1000 * 20,
  );
  testHelper.ReadyCheckDutB(
    "show interface tunnel1",
    "Interface current state: UP",
    1000 * 20,
  );

  testHelper.ReadyCheckDutA("ping 192.168.1.2", " 0% packet loss", 1000 * 20);
  testHelper.ReadyCheckDutB("ping 192.168.1.1", " 0% packet loss", 1000 * 20);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no interface tunnel1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
