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

test("PTP 支持 priority2 与 domain 0 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ptp priority2 128",
    "ptp domain 0",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ptp", [
    "Domain                      : 0",
    "Priority2                   : 128",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ptp domain",
    "no ptp priority2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
