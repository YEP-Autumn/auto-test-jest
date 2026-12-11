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

test("VLAN 使能 ARP Inspection 后可查询运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "exit",
    "ip arp inspection vlan 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include arp inspection",
    "ip arp inspection vlan 2",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip arp inspection vlan 2",
    "vlan database",
    "no vlan 2",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
