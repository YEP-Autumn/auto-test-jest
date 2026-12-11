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

test("链路级流控使能时 PFC 无法开启，关闭后可开启", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("flowcontrol send on");
    await dut.safeExec("flowcontrol receive on");
    const conflict = await dut.safeExec("priority-flow-control mode on");
    await dut.safeExec("flowcontrol send off");
    await dut.safeExec("flowcontrol receive off");
    await dut.safeExec("priority-flow-control mode on");
    await dut.safeExec("end");
    return /Unable to enable PFC as link-level flow control is enabled/.test(
      conflict,
    );
  });

  testHelper.ExecRetMatchDutA(
    "show priority-flow-control",
    new RegExp(`${Port.A}\\s+on\\s+on`),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no priority-flow-control",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
