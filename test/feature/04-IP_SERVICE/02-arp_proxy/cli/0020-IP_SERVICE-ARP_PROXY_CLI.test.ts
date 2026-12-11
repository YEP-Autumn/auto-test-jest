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

test("三层接口支持普通 ARP 代理与本地 ARP 代理", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.1.1.1/24",
    "proxy-arp enable",
    "local-proxy-arp enable",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.2.2.1/24",
    "proxy-arp enable",
    "local-proxy-arp enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "proxy-arp enable",
    "local-proxy-arp enable",
  ]);
  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.B}`, [
    "proxy-arp enable",
    "local-proxy-arp enable",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no local-proxy-arp enable",
    "no proxy-arp enable",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no local-proxy-arp enable",
    "no proxy-arp enable",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
