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

test("路由端口支持同时配置 IPv4 与 IPv6 地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.99.32.1/24",
    "ipv6 address 2001:db8:32::1/64",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ip address 10.99.32.1/24",
    "ipv6 address 2001:db8:32::1/64",
  ]);
  testHelper.ExecRetMatchDutA("show ipv6 interface brief", [
    `${Port.A}`,
    "2001:db8:32::1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ipv6 address 2001:db8:32::1/64",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
