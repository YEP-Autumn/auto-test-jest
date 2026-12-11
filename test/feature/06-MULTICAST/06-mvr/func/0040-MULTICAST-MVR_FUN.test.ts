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

test("MVR VLAN 需先配置 VLAN 接口，配置后显示 Multicast VLAN", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip multicast-routing",
    "ip igmp snooping",
    "vlan database",
    "vlan 100",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 100",
    "exit",
    "interface vlan100",
    "ip address 10.100.0.1/24",
    "exit",
    "mvr",
    "mvr vlan 100",
    "mvr group 239.2.2.2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include mvr", [
    "mvr vlan 100",
    "mvr group 239.2.2.2",
  ]);
  testHelper.ExecRetMatchDutA("show mvr", [
    "MVR Running: TRUE",
    "MVR Multicast VLAN: 100",
    "MVR Current Multicast Groups: 1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mvr group 239.2.2.2",
    "no mvr",
    "no interface vlan100",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 100",
    "exit",
    "no ip igmp snooping",
    "ip multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
