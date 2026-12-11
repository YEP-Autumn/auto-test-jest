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

test("VPWS show mpls vc-table 可查询到已配置实例", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("mpls l2-circuit t1 200 192.168.11.10 raw");
    const output = await dut.safeExec("show mpls vc-table");
    await dut.safeExec("no mpls l2-circuit t1");
    await dut.safeExec("end");
    return /200.*?192\.168\.11\.10/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
