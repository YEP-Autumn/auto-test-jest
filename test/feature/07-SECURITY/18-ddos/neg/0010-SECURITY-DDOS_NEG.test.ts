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

test("DDoS 最大计数支持 0 边界，超上限 100000 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip icmp intercept maxcount 0",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include intercept",
    "ip icmp intercept maxcount 0",
  );

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("ip icmp intercept maxcount 100000");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip icmp intercept",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
