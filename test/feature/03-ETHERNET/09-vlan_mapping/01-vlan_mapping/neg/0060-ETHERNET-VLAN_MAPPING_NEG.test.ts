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

test("非法 raw VLAN 被拒绝且删除映射后表项回退", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10,200",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 200",
    "exit",
    "vlan mapping table vm",
    "raw-vlan 10 evc 1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show vlan mapping table",
    new RegExp("vm\\s+1\\s+200\\s+10"),
  );

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan mapping table vm");
    const high = await dut.safeExec("raw-vlan 4095 evc 1");
    const zero = await dut.safeExec("raw-vlan 0 evc 1");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return /Invalid Raw VLAN ID/.test(high) && /Invalid Raw VLAN ID/.test(zero);
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan mapping table vm",
    "no raw-vlan 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show vlan mapping table",
    new RegExp("vm\\s+1\\s+200\\s+10"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no vlan mapping table vm",
    "no ethernet evc 1",
    "vlan database",
    "no vlan 10,200",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
