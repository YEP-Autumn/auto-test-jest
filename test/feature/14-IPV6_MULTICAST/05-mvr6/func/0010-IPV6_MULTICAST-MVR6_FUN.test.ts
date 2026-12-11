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

test("配置 MVR6 与 IPv6 组播组后 show mvr6 显示运行状态与组数量", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ipv6 multicast-routing",
    "ipv6 mld snooping",
    "vlan database",
    "vlan 10",
    "exit",
    "interface vlan10",
    "ipv6 address 2001:10::1/64",
    "exit",
    "mvr6",
    "mvr6 vlan 10",
    "mvr6 group ff0e::1 10",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mvr6", [
    "MVR6 Running: TRUE",
    "MVR6 Multicast VLAN: 10",
    "MVR6 Current Multicast Groups: 10",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mvr6 group ff0e::1 10",
    "no mvr6",
    "no interface vlan10",
    "vlan database",
    "no vlan 10",
    "exit",
    "no ipv6 mld snooping",
    "ipv6 multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
