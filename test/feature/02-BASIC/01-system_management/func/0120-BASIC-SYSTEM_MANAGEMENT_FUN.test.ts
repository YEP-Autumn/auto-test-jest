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

test("连续多次查询 show version 返回一致的版本信息", async () => {
  for (let i = 0; i < 3; i += 1) {
    testHelper.ExecRetMatchDutA("show version", [
      "Version 3.4.0.3",
      "System serial number is",
    ]);
  }

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
