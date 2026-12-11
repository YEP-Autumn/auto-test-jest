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

test("两个物理接口加入静态聚合组后 show channel-group 显示成员", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "static-channel-group 1",
    "exit",
    `interface ${Port.B}`,
    "static-channel-group 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show channel-group summary", [
    "agg1",
    new RegExp(`${Port.A}\\(B\\).*?${Port.B}\\(B\\)`, "s"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no static-channel-group",
    "exit",
    `interface ${Port.B}`,
    "no static-channel-group",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
