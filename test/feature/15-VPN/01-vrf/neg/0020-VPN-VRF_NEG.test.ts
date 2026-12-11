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

test("非法 route-target 格式被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip vrf vbad");
    await dut.safeExec("rd 100:1");
    const invalid = await dut.safeExec("route-target both invalid");
    const incomplete = await dut.safeExec("route-target both 100");
    await dut.safeExec("exit");
    await dut.safeExec("no ip vrf vbad");
    await dut.safeExec("end");
    return /Invalid value/.test(invalid) && /Invalid value/.test(incomplete);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
