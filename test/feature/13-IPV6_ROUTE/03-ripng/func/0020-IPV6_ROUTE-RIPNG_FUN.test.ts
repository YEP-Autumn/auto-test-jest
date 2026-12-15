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

test("RIPng 支持静态路由重发布与定时器配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 rip",
    "redistribute static",
    "timers basic 10 60 30",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 protocols rip", [
    "Sending updates every 10 seconds",
    "Timeout after 60 seconds",
    "garbage collect after 30 seconds",
    "static     metric default",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ipv6 rip",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
