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

test("DHCP Snooping 可为已创建 VLAN 使能", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 120",
    "exit",
    "dhcp snooping vlan 120",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include dhcp snooping",
    "dhcp snooping vlan 120",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcp snooping vlan 120",
    "vlan database",
    "no vlan 120",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
