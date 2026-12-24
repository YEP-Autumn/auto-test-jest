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

test("PTP 支持时钟类型、domain 与 priority1 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ptp device-type bc",
    "ptp domain 1",
    "ptp priority1 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ptp", [
    "PTP State",
    "Domain                      : 1",
    "Priority1                   : 100",
    "Clock Type                  : bc",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ptp priority1",
    "no ptp domain",
    "ptp device-type e2e-tc",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
