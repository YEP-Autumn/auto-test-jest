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

test("RMON 无配置时统计/历史表显示空提示", async () => {
  testHelper.ExecRetMatchDutA(
    "show rmon statistics",
    "% Ethernet Statistics table is empty",
  );
  testHelper.ExecRetMatchDutA(
    "show rmon history",
    "% History Control Table is empty",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
