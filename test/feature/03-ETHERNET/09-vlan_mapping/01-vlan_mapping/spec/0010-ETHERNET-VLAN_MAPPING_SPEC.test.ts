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

test("VLAN 映射表支持 raw-vlan 范围映射并在表中显示范围条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10-20,100",
    "exit",
    "ethernet evc 10",
    "dot1q mapped-vlan 100",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 10-20 evc 10",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vlan mapping table", [
    "vmrange",
    "10-20",
    "100",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan 10-20 evc 10",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no vlan mapping table vmrange",
    "no ethernet evc 10",
    "vlan database",
    "no vlan 10-20,100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
