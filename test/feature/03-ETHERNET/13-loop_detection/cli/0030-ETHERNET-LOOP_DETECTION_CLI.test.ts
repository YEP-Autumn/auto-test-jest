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

test("环路检测 shutdown 动作与恢复/延迟时间可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "loopback-detect enable",
    "loopback-detect action shutdown",
    "loopback-detect recovery-time 10",
    "loopback-detect delay-time 5",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show loopback-detect", [
    "Loopback detection packet interval(second): 5",
    new RegExp(`${Port.A}\\s+shutdown\\s+NORMAL\\s+5\\s+-\\s+10`),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no loopback-detect delay-time",
    "no loopback-detect recovery-time",
    "no loopback-detect action",
    "no loopback-detect enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
