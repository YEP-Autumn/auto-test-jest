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

/**
 *
 *          +--------+
 *          |  DUTA  |--PortA
 *          +--------+
 */

test("相同的 raw-vlan 不能映射到不同的 EVC", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10,200,210",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 200",
    "exit",
    "ethernet evc 2",
    "dot1q mapped-vlan 210",
    "exit",
    "vlan mapping table vm",
    "raw-vlan 10 evc 1",
    "exit",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan mapping table vm");
    const out = await dut.safeExec("raw-vlan 10 evc 2");
    await dut.safeExec("end");
    return out.includes("% VLAN mapping entry exist for raw vlan 10");
  });

  testHelper.ExecCustomDutA(async (dut) => {
    const out = await dut.safeExec("show vlan mapping table");
    return /vm\s+1\s+200\s+10/.test(out) && !/210/.test(out);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no vlan mapping table vm",
    "no ethernet evc 1",
    "no ethernet evc 2",
    "vlan database",
    "no vlan 10,200,210",
    "exit",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
