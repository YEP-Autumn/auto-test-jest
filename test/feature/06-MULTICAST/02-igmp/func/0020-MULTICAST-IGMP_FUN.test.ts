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

test("IGMP 接口支持版本、查询间隔与健壮变量配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.90.0.1/24",
    "ip igmp version 2",
    "ip igmp query-interval 60",
    "ip igmp robustness-variable 3",
    "ip igmp query-max-response-time 5",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ip igmp query-interval 60",
    "ip igmp robustness-variable 3",
    "ip igmp query-max-response-time 5",
  ]);
  testHelper.ExecRetMatchDutA("show ip igmp interface", [
    `${Port.A}`,
    "Version 2",
    "IGMP query interval is 60 seconds",
    "Robustness Variable is 3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip igmp query-max-response-time",
    "no ip igmp robustness-variable",
    "no ip igmp query-interval",
    "no ip igmp version",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
