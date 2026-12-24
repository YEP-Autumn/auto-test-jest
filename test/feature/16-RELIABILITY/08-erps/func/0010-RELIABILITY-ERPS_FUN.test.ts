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

test("ERPS 支持域创建、控制 VLAN 与定时器配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip igmp snooping",
    "vlan database",
    "vlan 300",
    "exit",
    "erps 1 tc_erps",
    "erps 1 primary control vlan 300",
    "erps 1 hellotime 1",
    "erps 1 failtime 3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show erps 1", [
    "ERPS domain ID: 1",
    "ERPS domain primary control VLAN ID: 300",
    "ERPS domain hello timer interval: 100 millisecond(s)",
    "ERPS domain fail timer interval: 300 millisecond(s)",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no erps 1",
    "vlan database",
    "no vlan 300",
    "exit",
    "ip igmp snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
