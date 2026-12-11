import { Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("DHCP Relay 支持服务器组与接口绑定查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcp relay",
    "dhcp-server 1 1.1.1.1 2.2.2.2",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.70.0.1/24",
    "dhcp-server 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dhcp-server", [
    "DHCP server group information:",
    "group 1 ip address list:",
    "1.1.1.1",
    "2.2.2.2",
  ]);
  testHelper.ExecRetMatchDutA("show dhcp relay interfaces", [
    "List of DHCP relay enabled interface(s):",
    `${Port.A}`,
    "1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no dhcp-server",
    "no ip address",
    "switchport",
    "exit",
    "no dhcp-server 1",
    "no dhcp relay",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
