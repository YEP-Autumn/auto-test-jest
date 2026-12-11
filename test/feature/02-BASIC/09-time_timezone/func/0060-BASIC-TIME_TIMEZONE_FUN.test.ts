import { TestHelper } from "@/utils";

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

test("夏令时 recurring 模式显示默认起止年份与偏移", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "clock set summer-time stime recurring 6 1 02:00:00 10 31 02:00:00 60",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show clock detail", [
    "Summer time  :",
    "Name       : stime",
    "Mode       : recurring",
    "Start year : 2000",
    "End year   : 2037",
    "Offset     : 60 minutes",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no clock set summer-time",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
