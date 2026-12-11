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

test("VPWS stacking AC 先配置时，后续创建 raw 模式 PW 被拒绝而 tagged 模式可创建", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const hasError = (output: string) => /(^|\n)% /.test(output);

    await dut.safeExec("configure terminal");
    const rawPw = await dut.safeExec(
      "mpls l2-circuit v1 200 192.168.11.10 raw",
    );
    const taggedPw = await dut.safeExec(
      "mpls l2-circuit v1 200 192.168.11.10 tagged",
    );
    await dut.safeExec("end");

    return (
      hasError(rawPw) && /must be tagged/.test(rawPw) && !hasError(taggedPw)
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
