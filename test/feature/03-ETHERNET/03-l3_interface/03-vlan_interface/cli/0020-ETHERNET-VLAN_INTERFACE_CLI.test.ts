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

test("VLAN 三层接口支持配置 IPv6 地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 320",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 320",
    "exit",
    "interface vlan320",
    "ip address 10.99.20.1/24",
    "ipv6 address 2001:db8:20::1/64",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config interface vlan320", [
    "ip address 10.99.20.1/24",
    "ipv6 address 2001:db8:20::1/64",
  ]);
  testHelper.ExecRetMatchDutA("show ipv6 interface brief", [
    "vlan320",
    "2001:db8:20::1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface vlan320",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 320",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
