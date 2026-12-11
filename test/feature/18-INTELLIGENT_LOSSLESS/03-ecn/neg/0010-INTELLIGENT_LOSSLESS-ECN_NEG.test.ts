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

test("ECN 最小阈值大于最大阈值被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("class-map type traffic-class ecn_bad");
    await dut.safeExec("match traffic-class 4");
    await dut.safeExec("exit");
    await dut.safeExec("policy-map type traffic-class ecn_bad_pm");
    await dut.safeExec("class type traffic-class ecn_bad");
    const output = await dut.safeExec(
      "random-detect maximum-threshold 100 minimum-threshold 200 ecn",
    );
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no policy-map ecn_bad_pm");
    await dut.safeExec("no class-map ecn_bad");
    await dut.safeExec("end");
    return /minimum threshold can't be greater than maximum threshold/.test(
      output,
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
