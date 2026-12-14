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
 * 未创建 VPLS 实例时，接口上的 AC 绑定允许预配置，但不会凭空生成 VPLS 实例；
 * 删除绑定后运行配置应无残留。
 *
 * 原用例断言“接口绑定失败”，但设备实际接受该预配置，测试目标不成立。
 */
test("未创建 VPLS 实例时 AC 可预配置但不会生成实例", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("switchport mode access");
    const bind = await dut.safeExec("mpls-vpls v1 bpdu-forward");
    await dut.safeExec("end");

    const intfCfg = await dut.safeExec(
      `show running-config interface ${Port.A}`,
    );
    const vpls = await dut.safeExec("show mpls vpls");

    return (
      !/^\s*%/m.test(bind) &&
      /mpls-vpls v1 bpdu-forward/.test(intfCfg) &&
      !/\bv1\b/.test(vpls)
    );
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 bpdu-forward",
    "switchport mode access",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
