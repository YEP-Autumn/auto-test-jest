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

test("ERPS 控制 VLAN 与 hello/fail 定时器配置生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip igmp snooping",
    "vlan database",
    "vlan 200",
    "exit",
    "erps 2 erps2",
    "erps 2 primary control vlan 200",
    "erps 2 hellotime 2",
    "erps 2 failtime 5",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show erps 2", [
    "ERPS domain ID: 2",
    "ERPS domain name: erps2",
    "ERPS domain primary control VLAN ID: 200",
    "ERPS domain hello timer interval: 200 millisecond(s)",
    "ERPS domain fail timer interval: 500 millisecond(s)",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no erps 2",
    "vlan database",
    "no vlan 200",
    "exit",
    "ip igmp snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
