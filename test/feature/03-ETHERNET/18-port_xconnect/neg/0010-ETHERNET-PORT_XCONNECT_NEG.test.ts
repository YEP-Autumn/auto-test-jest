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

test("聚合成员端口不允许配置 PORT-XCONNECT", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("static-channel-group 1");
    const output = await dut.safeExec(
      `port-xconnect destination-interface ${Port.B}`,
    );
    await dut.safeExec("no static-channel-group");
    await dut.safeExec("end");
    return /Cannot configure aggregator member/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
