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

test("VPWS show mpls l2-circuit 可查询到已配置实例", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("mpls l2-circuit t1 200 192.168.11.10 raw");
    await dut.safeExec("end");

    /** 未绑定 AC 时 vc-table 为空，需用 l2-circuit 查询已配置实例 */
    const output = await dut.safeExec("show mpls l2-circuit");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no mpls l2-circuit t1");
    await dut.safeExec("end");

    return /t1\s+200/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
