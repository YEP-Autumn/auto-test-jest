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

test("RMON etherStats 统计组可采集接口计数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "rmon collection stats 1 owner test",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show rmon statistics", [
    "Rmon collection index 1",
    "Statistics ifindex = 1",
    "Owner: test",
    "Input packets",
    "CRC alignment errors",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no rmon collection stats 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
