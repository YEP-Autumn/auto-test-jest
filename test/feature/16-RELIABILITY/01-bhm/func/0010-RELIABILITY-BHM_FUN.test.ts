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

test("使能 BHM 心跳监控后 show heart-beat-monitor 显示监控状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "sysmon enable",
    "heart-beat-monitor enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show heart-beat-monitor", [
    "heart-beat-monitor enable",
    "module",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no heart-beat-monitor enable",
    "no sysmon enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
