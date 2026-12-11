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

test("非法 COS 9 与非法 DSCP 名称被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("class-map type qos cm_bad");
    const cos = await dut.safeExec("match cos 9");
    const dscp = await dut.safeExec("match dscp foo");
    await dut.safeExec("exit");
    await dut.safeExec("no class-map cm_bad");
    await dut.safeExec("end");
    return /Invalid input/.test(cos) && /Invalid input/.test(dscp);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
