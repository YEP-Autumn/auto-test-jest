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

test("三层接口使能 PIM-DM 后接口状态与运行配置包含 dense-mode", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 12.1.1.1/24",
    "ip pim dense-mode",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.B}`, [
    "ip pim dense-mode",
    "ip address 12.1.1.1/24",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "no ip pim dense-mode",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
