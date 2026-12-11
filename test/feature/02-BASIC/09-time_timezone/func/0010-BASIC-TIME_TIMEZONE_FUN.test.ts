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

test("配置时区后 show clock detail 显示对应时区并可恢复默认", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "clock set timezone beijing add 8",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show clock detail",
    new RegExp("beijing|\\+ 08:00"),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no clock set timezone",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show clock detail",
    new RegExp("beijing|\\+ 08:00"),
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
