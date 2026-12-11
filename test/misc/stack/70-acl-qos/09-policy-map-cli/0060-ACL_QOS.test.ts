import { TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 20);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("policy-map type performance-monitor 创建与 class", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos TC_PMF_C",
    "match cos 0",
    "end",
    "configure terminal",
    "policy-map type performance-monitor TC_PM_PERF",
    "class type qos TC_PMF_C",
    "end",
  ]);

  testHelper.CleanConfigDutA(["stack connect slot 2"]);

  testHelper.ExecRetMatchDutA(
    "show running-config",
    "policy-map type performance-monitor TC_PM_PERF",
    false,
  );

  testHelper.CleanConfigDutA(["exit"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map TC_PM_PERF",
    "no class-map TC_PMF_C",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
