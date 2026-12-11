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

test("使能 DHCP Snooping 并指定 VLAN 后可查询运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "exit",
    "dhcp snooping",
    "dhcp snooping vlan 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include dhcp snooping", [
    "dhcp snooping",
    "dhcp snooping vlan 2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcp snooping vlan 2",
    "no dhcp snooping",
    "vlan database",
    "no vlan 2",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
