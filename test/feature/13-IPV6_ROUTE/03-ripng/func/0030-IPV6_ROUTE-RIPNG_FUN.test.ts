import { Port, TestHelper } from "@/utils";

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

test("RIPng 支持静态路由重发布与接口使能", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 rip",
    "timers basic 10 180 120",
    "redistribute static metric 2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:db8:10::1/64",
    "ipv6 router rip",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 protocols rip", [
    'Routing Protocol is "ripng"',
    "Sending updates every 10 seconds",
    "static     metric 2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ipv6 router rip",
    "no ipv6 address 2001:db8:10::1/64",
    "switchport",
    "exit",
    "no router ipv6 rip",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
