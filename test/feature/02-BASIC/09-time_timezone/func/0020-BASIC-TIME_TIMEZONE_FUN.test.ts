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

test("配置夏令时后 show clock detail 显示起止时间与偏移", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "clock set summer-time dst date 6 1 2013 02:00:00 10 31 2013 02:00:00 120",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show clock detail", [
    "Summer time  :",
    "Name       : dst",
    "Mode       : date",
    "Start time : 06/01 02:00:00",
    "End time   : 10/31 02:00:00",
    "Offset     : 120 minutes",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no clock set summer-time",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show clock detail", "Summer time", true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
