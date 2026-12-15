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

test("配置 RIPng 基本定时器后协议状态显示对应时间参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 rip",
    "timers basic 10 180 120",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 protocols rip", [
    "Sending updates every 10 seconds",
    "Timeout after 180 seconds",
    "garbage collect after 120 seconds",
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
