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

test("三层接口配置 MLD 版本与查询间隔后接口状态显示对应参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "ipv6 multicast-routing",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:1::1/64",
    "ipv6 pim sparse-mode",
    "ipv6 mld version 2",
    "ipv6 mld query-interval 120",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ipv6 mld query-interval 120",
    "ipv6 mld version 2",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 mld interface", [
    "Configured for Version 2",
    "MLD query interval is 120 seconds",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ipv6 mld query-interval",
    "no ipv6 mld version",
    "no ipv6 pim sparse-mode",
    "no ipv6 address 2001:1::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
