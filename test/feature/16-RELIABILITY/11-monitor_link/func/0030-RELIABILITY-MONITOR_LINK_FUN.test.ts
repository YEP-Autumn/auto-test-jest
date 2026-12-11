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

test("Monitor-Link 支持上下联端口并显示状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "monitor-link group 1",
    `monitor-link uplink interface ${Port.A}`,
    `monitor-link downlink interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show monitor-link group", [
    "Group Id: 1",
    "Monitor link status: UP",
    `UpLk 1    ${Port.A}`,
    `DwLk 1    ${Port.B}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no monitor-link group 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
