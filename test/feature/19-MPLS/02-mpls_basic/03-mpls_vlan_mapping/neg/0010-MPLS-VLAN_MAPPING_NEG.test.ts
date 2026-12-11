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

test("raw vlan group 支持合法范围，非法 0/4095/逆序被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "raw vlan group 9 flex-vlan 30-40,50-60",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include raw",
    "raw vlan group 9 flex-vlan 30-40,50-60",
  );

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const zero = await dut.safeExec("raw vlan group 9 flex-vlan 0-10");
    const max = await dut.safeExec("raw vlan group 9 flex-vlan 4095");
    const reverse = await dut.safeExec("raw vlan group 9 flex-vlan 60-50");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(zero) &&
      /Invalid input/.test(max) &&
      /Invalid input/.test(reverse)
    );
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no raw vlan group 9",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
