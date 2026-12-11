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

test("CPU 流量统计显示 reason 计数与速率", async () => {
  testHelper.ExecRetMatchDutA("show cpu traffic-statistics receive all", [
    "statistics rate time is",
    "reason           count(packets)    rate(pps)",
    "bpdu",
    "Total",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
