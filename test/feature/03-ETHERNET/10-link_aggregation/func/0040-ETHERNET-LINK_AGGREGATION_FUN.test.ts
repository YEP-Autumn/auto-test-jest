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

test("LACP passive 模式在 show lacp internal 显示 SP 标志", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "channel-group 1 mode passive",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show lacp internal", [
    "Channel group 1",
    `${Port.A}`,
    new RegExp(`${Port.A}\\s+SP\\s+indep`),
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
