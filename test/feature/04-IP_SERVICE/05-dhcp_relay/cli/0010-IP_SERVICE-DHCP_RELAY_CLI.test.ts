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

test("配置 DHCP Relay 服务器组并在接口引用后可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "service dhcp enable",
    "dhcp relay",
    "dhcp-server 1 4.4.4.1",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 5.5.5.2/24",
    "dhcp-server 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dhcp-server", [
    "DHCP server group information",
    "4.4.4.1",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "dhcp-server 1",
    "ip address 5.5.5.2/24",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no dhcp-server 1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "no dhcp-server 1 4.4.4.1",
    "no dhcp relay",
    "service dhcp disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
