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

/**
 * 需求要求 VPLS stacking AC 只能与 tagged 模式 PW 组合使用。
 * 当前镜像未执行该校验，raw 模式会被接受；本用例保留负向预期以暴露问题。
 */
test("VPLS stacking AC 先配置时，后续创建 raw 模式 PW 应被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-vpls v1 vlan 100 stacking-vlan 200",
    "exit",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const hasError = (output: string) => /(^|\n)% /.test(output);

    await dut.safeExec("configure terminal");
    await dut.safeExec("mpls vpls v1 100");
    const rawPeer = await dut.safeExec("vpls-peer 11.11.4.4 raw");
    await dut.safeExec("end");

    return hasError(rawPeer) && /tagged/.test(rawPeer);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 100 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no mpls vpls v1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
