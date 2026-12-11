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

test("非法 VXLAN 目的端口与远端 VTEP 地址被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("overlay");
    const port0 = await dut.safeExec("vxlan udp-dest-port 0");
    const portHigh = await dut.safeExec("vxlan udp-dest-port 70000");
    const vtep = await dut.safeExec(
      "remote-vtep 50 ip-address 300.1.1.1 type vxlan",
    );
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(port0) &&
      /Invalid input/.test(portHigh) &&
      /Invalid input/.test(vtep)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
