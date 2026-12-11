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

test("OSPF CLI 变体拒绝非法网络地址", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router ospf 1");
    const out = await dut.safeExec("network 300.1.1.0/24 area 0");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no router ospf 1");
    await dut.safeExec("end");
    return /Invalid input|Incomplete command/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
