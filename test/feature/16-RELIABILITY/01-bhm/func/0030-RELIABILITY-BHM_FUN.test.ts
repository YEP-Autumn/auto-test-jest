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

test("BHM 使能后显示模块心跳状态与重激活信息", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "heart-beat-monitor enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show heart-beat-monitor", [
    "heart-beat-monitor enable.",
    "heart-beat-monitor global reactivation: none.",
    "reactivation for the protocal modules:",
    "module    process",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no heart-beat-monitor enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
