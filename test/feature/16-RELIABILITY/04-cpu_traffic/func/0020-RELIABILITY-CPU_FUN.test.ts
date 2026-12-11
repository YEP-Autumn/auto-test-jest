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

test("CPU 流量限速支持总量与分 reason 速率配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "cpu-traffic-limit total rate 3000",
    "cpu-traffic-limit reason bpdu rate 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show cpu traffic-limit", [
    "bpdu                       100",
    "Total rate:      3000 (pps)",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include cpu-traffic-limit",
    [
      "cpu-traffic-limit total rate 3000",
      "cpu-traffic-limit reason bpdu rate 100",
    ],
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no cpu-traffic-limit reason bpdu rate",
    "no cpu-traffic-limit total rate",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
