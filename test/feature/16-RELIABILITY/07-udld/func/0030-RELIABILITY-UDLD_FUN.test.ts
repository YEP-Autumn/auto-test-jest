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

test("UDLD 接口显示模式、链路状态与报文定时器", async () => {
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
    "Message interval: 7 s",
    "Message timeout : 3 s",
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
