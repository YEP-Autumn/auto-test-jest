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

test("VLANIF 接口支持 Proxy ARP 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 60",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 60",
    "exit",
    "interface vlan60",
    "ip address 10.60.0.1/24",
    "proxy-arp enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config interface vlan60", [
    "proxy-arp enable",
    "ip address 10.60.0.1/24",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "interface vlan60",
    "no proxy-arp enable",
    "no ip address",
    "exit",
    "no interface vlan60",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 60",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
