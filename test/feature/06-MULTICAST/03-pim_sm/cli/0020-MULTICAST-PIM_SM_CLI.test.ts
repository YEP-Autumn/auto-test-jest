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

test("PIM-SM 支持 sparse-mode、hello 间隔、DR 优先级与 RP 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.91.0.1/24",
    "ip pim sparse-mode",
    "ip pim hello-interval 20",
    "ip pim dr-priority 10",
    "exit",
    "ip pim rp-address 10.91.0.2",
    "ip pim spt-switch-threshold infinity",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include pim", [
    "ip pim hello-interval 20",
    "ip pim dr-priority 10",
    "ip pim sparse-mode",
    "ip pim rp-address 10.91.0.2",
    "ip pim spt-switch-threshold infinity",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip pim spt-switch-threshold infinity",
    "no ip pim rp-address 10.91.0.2",
    `interface ${Port.A}`,
    "no ip pim dr-priority",
    "no ip pim hello-interval",
    "no ip pim sparse-mode",
    "no ip address",
    "switchport",
    "exit",
    "no ip multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
