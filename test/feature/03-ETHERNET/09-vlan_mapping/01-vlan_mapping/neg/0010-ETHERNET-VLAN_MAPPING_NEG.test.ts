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

test("带 VLAN tag 的 raw-vlan 不能关联双层 tag 的 EVC", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 30,100,200",
    "exit",
    "ethernet evc 5",
    "dot1q mapped-double-vlan 100 200",
    "exit",
    "vlan mapping table vm",
    "exit",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan mapping table vm");
    const out = await dut.safeExec("raw-vlan 30 evc 5");
    await dut.safeExec("end");
    return out.includes("% Only untagged packet can be added two tags");
  });

  testHelper.ExecRetMatchDutA(
    "show vlan mapping table",
    new RegExp("\\b30\\b"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no vlan mapping table vm",
    "no ethernet evc 5",
    "vlan database",
    "no vlan 30,100,200",
    "exit",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
