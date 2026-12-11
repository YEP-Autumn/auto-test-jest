import { DutHandle, Port, TestHelper } from "@/utils";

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

test("VRF 可绑定三层接口并在 show ip vrf 中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpn2",
    "rd 200:2",
    "route-target both 200:2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.20.0.1/24",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("ip vrf forwarding vpn2");
    await dut.safeExec("end");
    return true;
  });

  testHelper.ExecRetMatchDutA("show ip vrf", [
    "VRF vpn2, FIB ID",
    "Interfaces:",
    `${Port.A}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip vrf forwarding",
    "no ip address",
    "switchport",
    "exit",
    "no ip vrf vpn2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
