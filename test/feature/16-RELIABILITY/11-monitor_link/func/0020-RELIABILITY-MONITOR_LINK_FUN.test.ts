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

test("Monitor-Link 支持 recover-time 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "monitor-link recover-time 10",
    "monitor-link group 1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show monitor-link group", [
    "Group Id: 1",
    "Recover time: 10 S",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include monitor-link", [
    "monitor-link recover-time 10",
    "monitor-link group 1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no monitor-link group 1",
    "no monitor-link recover-time",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
