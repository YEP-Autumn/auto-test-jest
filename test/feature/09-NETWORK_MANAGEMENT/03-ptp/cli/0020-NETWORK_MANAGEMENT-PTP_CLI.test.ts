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

test("PTP 支持配置时钟域与边界时钟类型", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ptp domain 10",
    "ptp device-type bc",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ptp", [
    "Domain                      : 10",
    "Clock Type                  : bc",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include ptp", [
    "ptp device-type bc",
    "ptp domain 10",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "ptp device-type e2e-tc",
    "no ptp domain",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ptp",
    "Clock Type                  : e2e-tc",
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include ptp",
    "ptp device-type",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
