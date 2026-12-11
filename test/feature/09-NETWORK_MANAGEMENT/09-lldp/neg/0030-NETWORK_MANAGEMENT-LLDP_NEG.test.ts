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

test("LLDP tx-delay 超出间隔约束被拒绝，reinit-delay 可配置", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("lldp enable");
    const txDelay = await dut.safeExec("lldp timer tx-delay 10");
    await dut.safeExec("lldp timer reinit-delay 5");
    await dut.safeExec("end");
    return /TxDelay should less than or equal/.test(txDelay);
  });

  testHelper.ExecRetMatchDutA(
    "show running-config | include lldp",
    "lldp timer reinit-delay 5",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no lldp timer reinit-delay",
    "no lldp timer tx-delay",
    "lldp disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
