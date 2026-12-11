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

test("show timezones 列出内置时区及 UTC 偏移", async () => {
  testHelper.ExecRetMatchDutA("show timezones", [
    "Europe/Andorra",
    "Asia/Dubai",
    "America/Argentina/Buenos_Aires",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
