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

test("非法 sFlow agent 地址与 collector 端口被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("sflow enable");
    const agent = await dut.safeExec("sflow agent ip 300.1.1.1");
    const collector = await dut.safeExec("sflow collector 10.0.0.2 70000");
    await dut.safeExec("no sflow enable");
    await dut.safeExec("end");
    return (
      /Invalid input|Invalid IPv4 address/.test(agent) &&
      /Invalid input/.test(collector)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
