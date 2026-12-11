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

test("配置 Monitor-Link 上下行接口后 show monitor-link group 显示成员", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "monitor-link group 1",
    `monitor-link uplink interface ${Port.A}`,
    `monitor-link downlink interface ${Port.B}`,
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include monitor-link", [
    "monitor-link group 1",
    `monitor-link uplink interface ${Port.A}`,
    `monitor-link downlink interface ${Port.B}`,
  ]);

  testHelper.ExecRetMatchDutA("show monitor-link group", [
    "Group Id: 1",
    Port.A,
    Port.B,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no monitor-link group 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
