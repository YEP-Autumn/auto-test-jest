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

test("Overlay 非法源地址与非法端口被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("overlay");
    const source = await dut.safeExec("source 300.1.1.1");
    const port = await dut.safeExec("vxlan udp-dest-port 70000");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return /Invalid input/.test(source) && /Invalid input/.test(port);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
