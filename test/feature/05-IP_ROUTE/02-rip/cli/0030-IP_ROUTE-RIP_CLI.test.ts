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

test("RIP 支持版本、网络、被动接口与定时器配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router rip",
    "version 2",
    "network 10.90.0.0/24",
    "passive-interface eth-0-2",
    "default-information originate",
    "timers basic 10 30 60",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "router rip",
    "network 10.90.0.0/24",
    "passive-interface eth-0-2",
    "timers basic 10 30 60",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no router rip", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
