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

test("接口加入 VRF 后原有 IP 配置被移除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vr",
    "rd 600:6",
    "route-target both 600:6",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.60.0.1/24",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("ip vrf forwarding vr");
    await dut.safeExec("end");
    return true;
  });

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "no switchport",
    "ip vrf forwarding vr",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "ip address 10.60.0.1/24",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip vrf forwarding",
    "no ip address",
    "switchport",
    "exit",
    "no ip vrf vr",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
