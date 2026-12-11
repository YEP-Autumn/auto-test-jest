import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;
let telnetWasEnabled = false;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("Telnet 服务使能后运行配置包含 service telnet enable", async () => {
  /** 记录执行前状态：原状态为 enable 时，清理阶段不能直接 disable，否则会改变设备基线 */
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const before = await dut.safeExec(
      "show running-config | include service telnet",
    );
    telnetWasEnabled = /service telnet enable/.test(before);
    return true;
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "service telnet enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include telnet",
    "service telnet enable",
  );

  /** 仅当执行前为 disable 时才恢复为 disable，并反向校验无残留 */
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    if (telnetWasEnabled) return true;
    await dut.safeExec("configure terminal");
    await dut.safeExec("service telnet disable");
    await dut.safeExec("end");
    const after = await dut.safeExec(
      "show running-config | include service telnet",
    );
    return !/service telnet enable/.test(after);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
