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

test("接口引用不存在的 policy-map 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const output = await dut.safeExec(
      "service-policy type qos input not-exist",
    );
    await dut.safeExec("end");
    return /not exist|doesn't exist|Can't find policy-map|Invalid/i.test(
      output,
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
