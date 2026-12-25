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

test("clear logging buffer 可清空日志缓冲区", async () => {
  testHelper.ExecRetMatchDutA(
    "clear logging buffer",
    new RegExp("Invalid|error", "i"),
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
