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
test("两台设备之间建立 BFD 会话并进入 Up 状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    `bfd test peer-ip 10.0.12.2 interface ${Port.A} auto`,
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "exit",
    `bfd test peer-ip 10.0.12.1 interface ${Port.A} auto`,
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

  testHelper.ExecRetMatchDutA("show bfd session detail", [
    "10.0.12.2",
    "Session State : Up",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no bfd test",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no bfd test",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
