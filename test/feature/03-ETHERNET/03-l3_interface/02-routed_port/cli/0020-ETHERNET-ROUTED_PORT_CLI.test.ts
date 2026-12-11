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

test("二层口切换为路由口后清除 VLAN access 属性", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 310",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 310",
    "no switchport",
    "ip address 10.99.31.1/24",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "no switchport",
    "ip address 10.99.31.1/24",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport access vlan 310",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "vlan database",
    "no vlan 310",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
