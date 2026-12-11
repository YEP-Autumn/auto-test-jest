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

test("配置 MVR 与组播组后 show mvr 显示运行状态与组数量", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip multicast-routing",
    "ip igmp snooping",
    "vlan database",
    "vlan 10",
    "exit",
    "interface vlan10",
    "ip address 10.10.10.1/24",
    "exit",
    "mvr",
    "mvr vlan 10",
    "mvr group 239.1.1.1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mvr", [
    "MVR Running: TRUE",
    "MVR Multicast VLAN: 10",
    "MVR Current Multicast Groups: 1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mvr group 239.1.1.1",
    "no mvr",
    "no interface vlan10",
    "vlan database",
    "no vlan 10",
    "exit",
    "no ip igmp snooping",
    "ip multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
