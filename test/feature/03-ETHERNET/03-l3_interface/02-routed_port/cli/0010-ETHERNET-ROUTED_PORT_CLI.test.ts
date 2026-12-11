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

test("路由端口支持描述、MTU 与 ARP 定时器配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.99.0.1/24",
    "description ROUTED_PORT",
    "mtu 1400",
    "arp timeout 1200",
    "arp retry-interval 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "description ROUTED_PORT",
    "mtu 1400",
    "arp timeout 1200",
    "arp retry-interval 2",
  ]);

  testHelper.ExecRetMatchDutA(`show interface ${Port.A}`, [
    "Description: ROUTED_PORT",
    "ARP timeout 00:20:00",
    "ARP retry interval 2s",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no description",
    "no mtu",
    "no arp timeout",
    "no arp retry-interval",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
