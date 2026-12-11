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

test("VPWS raw 模式 PW 先配置时，stacking AC 被拒绝而切换 tagged 后可配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls l2-circuit v1 200 192.168.11.10 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const hasError = (output: string) => /(^|\n)% /.test(output);

    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const rawAc = await dut.safeExec(
      "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    );

    await dut.safeExec("exit");
    await dut.safeExec("no mpls l2-circuit v1");
    await dut.safeExec("mpls l2-circuit v1 200 192.168.11.10 tagged");
    await dut.safeExec(`interface ${Port.A}`);
    const taggedAc = await dut.safeExec(
      "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    );
    await dut.safeExec("end");

    return (
      hasError(rawAc) && /needs a tagged pw/.test(rawAc) && !hasError(taggedAc)
    );
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no mpls l2-circuit v1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
