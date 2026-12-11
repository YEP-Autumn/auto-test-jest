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

test("VLANIF 接口支持本地 Proxy ARP 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 61",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 61",
    "exit",
    "interface vlan61",
    "ip address 10.61.1.1/24",
    "local-proxy-arp enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config interface vlan61", [
    "local-proxy-arp enable",
    "ip address 10.61.1.1/24",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "interface vlan61",
    "no local-proxy-arp enable",
    "no ip address",
    "exit",
    "no interface vlan61",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 61",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
