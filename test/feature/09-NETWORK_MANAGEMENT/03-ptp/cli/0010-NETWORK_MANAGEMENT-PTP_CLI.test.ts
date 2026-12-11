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

test("设备可查询 PTP 全局状态且包含时钟域与状态字段", async () => {
  testHelper.ExecRetMatchDutA("show ptp", [
    new RegExp("PTP State\\s*:"),
    new RegExp("Domain\\s*:"),
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
