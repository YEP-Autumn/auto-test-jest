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

test("VLAN 三层接口支持描述、MTU、ARP 定时器与 shutdown 恢复", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 300",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 300",
    "exit",
    "interface vlan300",
    "ip address 10.99.30.1/24",
    "description VLAN_IF",
    "mtu 1400",
    "arp timeout 1200",
    "arp retry-interval 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config interface vlan300", [
    "description VLAN_IF",
    "mtu 1400",
    "arp timeout 1200",
    "arp retry-interval 2",
  ]);

  testHelper.ExecRetMatchDutA("show interface vlan300", [
    "Description: VLAN_IF",
    "The maximum transmit unit (MTU) is 1400 bytes",
    "ARP timeout 00:20:00",
    "ARP retry interval 2s",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface vlan300",
    "shutdown",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show interface vlan300",
    "Interface current state: Administratively DOWN",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface vlan300",
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show interface vlan300",
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "interface vlan300",
    "no shutdown",
    "exit",
    "no interface vlan300",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 300",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
