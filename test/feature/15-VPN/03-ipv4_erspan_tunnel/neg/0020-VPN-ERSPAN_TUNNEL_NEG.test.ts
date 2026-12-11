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

test("ERSPAN ECMP 非法目的地址被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("interface loopback0");
    await dut.safeExec("ip address 192.168.1.1/32");
    await dut.safeExec("exit");
    await dut.safeExec("interface tunnel16");
    await dut.safeExec("tunnel mode erspan ecmp-dst-gre");
    await dut.safeExec("tunnel source 192.168.1.1");
    const output = await dut.safeExec("tunnel ecmp-destination 300.1.1.1");
    await dut.safeExec("exit");
    await dut.safeExec("no interface tunnel16");
    await dut.safeExec("no interface loopback0");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
