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

test("UDLD 支持全局使能与端口 aggressive 模式", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "udld enable",
    `interface ${Port.A}`,
    "udld port aggressive",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show udld", [
    `Interface ${Port.A}`,
    "UDLD mode       : aggressive",
    "Operation state : LinkUp",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include udld", [
    "udld enable",
    "udld port aggressive",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no udld port",
    "exit",
    "no udld enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
