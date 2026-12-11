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

test("三层接口配置 IGMP 版本与查询间隔后接口状态显示对应参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.10/24",
    "ip pim sparse-mode",
    "ip igmp version 2",
    "ip igmp query-interval 120",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ip igmp query-interval 120",
    "ip pim sparse-mode",
  ]);

  testHelper.ExecRetMatchDutA("show ip igmp interface", [
    "IGMP query interval is 120 seconds",
    "Version 2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip igmp query-interval",
    "no ip igmp version",
    "no ip pim sparse-mode",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
