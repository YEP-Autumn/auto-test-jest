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

test("PIM-DM 已使能时不能再切换为 PIM-SM", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.92.1.1/24",
    "ip pim dense-mode",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const output = await dut.safeExec("ip pim sparse-mode");
    await dut.safeExec("end");
    return /PIM-DM has already enabled/.test(output);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip pim dense-mode",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
