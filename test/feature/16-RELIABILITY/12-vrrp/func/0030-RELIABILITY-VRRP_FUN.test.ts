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

test("VRRP 支持优先级与抢占延迟配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "exit",
    "router vrrp 1",
    "virtual-ip 10.10.10.100",
    `interface ${Port.A}`,
    "priority 200",
    "preempt-mode true",
    "preempt delay 30",
    "advertisement-interval 5",
    "enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vrrp", [
    "Conf pri            : 200",
    "Preempt mode        : TRUE",
    "Preempt delay       : 30 second(s)",
    "Advt timer          : 5 second(s)",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
