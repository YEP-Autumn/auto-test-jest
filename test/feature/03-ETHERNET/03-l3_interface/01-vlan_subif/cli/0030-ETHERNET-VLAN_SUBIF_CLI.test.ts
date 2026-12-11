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

test("VLAN 子接口支持配置 ARP 超时与重试间隔", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "exit",
    `interface ${Port.A}.100`,
    "dot1q termination vid 100",
    "ip address 10.1.1.1/24",
    "arp timeout 1200",
    "arp retry-interval 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}.100`, [
    "dot1q termination vid 100",
    "ip address 10.1.1.1/24",
    "arp timeout 1200",
    "arp retry-interval 2",
  ]);

  testHelper.ExecRetMatchDutA(`show interface ${Port.A}.100`, [
    "ARP timeout 00:20:00",
    "ARP retry interval 2s",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `no interface ${Port.A}.100`,
    `interface ${Port.A}`,
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
