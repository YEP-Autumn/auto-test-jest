import { DutHandle, TestHelper } from "@/utils";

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

test("协议分类规则只能加入 Group 31", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "vlan classifier rule 4 protocol arp vlan 100",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const rejected = await dut.safeExec("vlan classifier group 2 add rule 4");
    await dut.safeExec("vlan classifier group 31 add rule 4");
    await dut.safeExec("end");
    return /only can be added to Group 31/.test(rejected);
  });

  testHelper.ExecRetMatchDutA("show running-config | include vlan classifier", [
    "vlan classifier rule 4 protocol arp vlan 100",
    "vlan classifier group 31 add rule 4",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no vlan classifier group 31",
    "no vlan classifier rule 4",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
