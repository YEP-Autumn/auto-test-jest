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

test("LACP 成员端口支持优先级与 fast 超时配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "channel-group 1 mode active",
    "lacp port-priority 200",
    "lacp timeout short",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show lacp internal", [
    "Channel group 1",
    `${Port.A}`,
    "FA",
    "200",
  ]);
  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "lacp port-priority 200",
    "lacp timeout short",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no channel-group",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
