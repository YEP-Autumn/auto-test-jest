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

test("IPv6 PBR 非法下一跳被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ipv6 enable");
    const output = await dut.safeExec("route-map bad_p6 permit 10");
    const setOut = await dut.safeExec("set ipv6 next-hop 3000::zz");
    await dut.safeExec("exit");
    await dut.safeExec("no route-map bad_p6");
    await dut.safeExec("no ipv6 enable");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(setOut) && /Invalid input/.test(output) === false
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
