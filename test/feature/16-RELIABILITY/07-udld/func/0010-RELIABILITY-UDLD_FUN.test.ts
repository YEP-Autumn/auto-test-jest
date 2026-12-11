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

test("接口使能 UDLD 并配置消息间隔后运行配置与状态查询正确", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "udld port",
    "exit",
    "udld enable",
    "udld message interval 10",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include udld", [
    "udld enable",
    "udld message interval 10",
    "udld port",
  ]);

  testHelper.ExecRetMatchDutA(`show udld ${Port.A}`, new RegExp(Port.A));

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no udld message interval",
    "no udld enable",
    `interface ${Port.A}`,
    "no udld port",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
