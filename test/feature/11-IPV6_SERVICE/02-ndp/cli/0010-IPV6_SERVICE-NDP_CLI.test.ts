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

test("NDP 支持 RA 间隔、DAD 次数与可达时间配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:db8:1::1/64",
    "ipv6 nd ra interval 30",
    "ipv6 nd dad attempts 2",
    "ipv6 nd reachable-time 30000",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ipv6 nd dad attempts 2",
    "ipv6 nd ra interval 30",
    "ipv6 nd reachable-time 30000",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ipv6 nd ra interval",
    "no ipv6 nd dad attempts",
    "no ipv6 nd reachable-time",
    "no ipv6 address 2001:db8:1::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
