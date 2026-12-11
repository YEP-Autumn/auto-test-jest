import { TestHelper } from "@/utils";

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

test("MVR6 支持 VLAN 与 IPv6 组播组配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ipv6 multicast-routing",
    "ipv6 mld snooping",
    "vlan database",
    "vlan 100",
    "exit",
    "interface vlan100",
    "ipv6 address 2001:db8:100::1/64",
    "exit",
    "mvr6",
    "mvr6 vlan 100",
    "mvr6 group ff1e::1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mvr6", [
    "MVR6 Running: TRUE",
    "MVR6 Multicast VLAN: 100",
    "MVR6 Current Multicast Groups: 1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mvr6 group ff1e::1",
    "no mvr6",
    "no interface vlan100",
    "vlan database",
    "no vlan 100",
    "exit",
    "no ipv6 mld snooping",
    "ipv6 multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
