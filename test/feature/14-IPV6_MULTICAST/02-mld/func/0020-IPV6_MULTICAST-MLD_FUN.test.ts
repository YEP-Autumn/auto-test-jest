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

test("MLD 支持版本、查询间隔与健壮变量配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:db8:1::1/64",
    "ipv6 mld version 2",
    "ipv6 mld query-interval 60",
    "ipv6 mld robustness-variable 3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show ipv6 mld interface`, [
    "Configured for Version 2",
    "MLD query interval is 60 seconds",
    "Robustness Variable is 3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ipv6 mld robustness-variable",
    "no ipv6 mld query-interval",
    "no ipv6 mld version",
    "no ipv6 address 2001:db8:1::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
