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

test("三层接口使能 PIM-SM 后接口状态与运行配置包含 sparse-mode", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 11.1.1.1/24",
    "ip pim sparse-mode",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ip pim sparse-mode",
    "ip address 11.1.1.1/24",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip pim sparse-mode",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
