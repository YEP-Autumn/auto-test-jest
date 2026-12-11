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

test("配置 CPU 流量限速后运行配置与统计查询可用", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "cpu-traffic-limit total rate 3000",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include cpu-traffic",
    "cpu-traffic-limit total rate 3000",
  );

  testHelper.ExecRetMatchDutA("show cpu traffic-limit", "cpu");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no cpu-traffic-limit total rate",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
