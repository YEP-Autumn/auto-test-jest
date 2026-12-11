import { TestHelper } from "@/utils";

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

test("BHM 心跳监控使能后显示各协议模块状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "heart-beat-monitor enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show heart-beat-monitor", [
    "heart-beat-monitor enable.",
    "reactivation for the protocal modules:",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no heart-beat-monitor enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
