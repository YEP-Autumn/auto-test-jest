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

test("NDP 支持 RA 间隔、生命周期、前缀与可达时间配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 3000::1/64",
    "ipv6 nd ra interval 30",
    "ipv6 nd ra lifetime 1800",
    "ipv6 nd prefix 3000::/64",
    "ipv6 nd reachable-time 600",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ipv6 nd ra interval 30",
    "ipv6 nd ra lifetime 1800",
    "ipv6 nd reachable-time 600",
    "ipv6 nd prefix 3000::/64",
  ]);
  testHelper.ExecRetMatchDutA(`show ipv6 interface ${Port.A}`, [
    "ND advertised reachable time is 600 milliseconds",
    "ND router advertisements max interval: 30 secs",
    "ND router advertisements live for 1800 seconds",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ipv6 nd prefix 3000::/64",
    "no ipv6 nd ra lifetime",
    "no ipv6 nd ra interval",
    "no ipv6 nd reachable-time",
    "no ipv6 address 3000::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
