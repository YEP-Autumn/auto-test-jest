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

test("RIP 支持版本、默认 Metric 与定时器参数配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router rip",
    "version 2",
    "default-metric 3",
    "timers basic 10 60 30",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include rip",
    "router rip",
  );
  testHelper.ExecRetMatchDutA("show ip protocols", [
    "Sending updates every 10 seconds",
    "Timeout after 60 seconds",
    "Garbage collect after 30 seconds",
    "Default redistribution metric is 3",
    "send version 2, receive version 2",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no router rip", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
