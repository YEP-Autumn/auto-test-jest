import { DutHandle, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;
let lldpWasEnabled = false;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("LLDP 支持接口 txrx 使能并显示全局状态", async () => {
  /** 记录执行前全局状态，清理时恢复原基线 */
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const out = await dut.safeExec("show lldp local config");
    lldpWasEnabled = /global enabled\s*:\s*YES/i.test(out);
    return true;
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "lldp enable",
    `interface ${Port.A}`,
    "lldp enable txrx",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show lldp local config", [
    "LLDP function global enabled : YES",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "lldp enable txrx",
    "exit",
    lldpWasEnabled ? "lldp enable" : "lldp disable",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show lldp local config",
    `LLDP function global enabled : ${lldpWasEnabled ? "YES" : "NO"}`,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include lldp",
    "lldp enable txrx",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
