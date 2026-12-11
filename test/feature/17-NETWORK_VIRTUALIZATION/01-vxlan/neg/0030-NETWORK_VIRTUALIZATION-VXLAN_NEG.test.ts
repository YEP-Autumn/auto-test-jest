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

test("VXLAN VNI 边界 16777215 可配置，16777216 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 50",
    "vlan 50 overlay enable",
    "exit",
    "overlay",
    "vlan 50 vni 16777215",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include vni",
    "vlan 50 vni 16777215",
  );

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("overlay");
    const output = await dut.safeExec("vlan 50 vni 16777216");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no vlan 50 vni",
    "exit",
    "vlan database",
    "no vlan 50",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
