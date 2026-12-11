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

test("PBR 下一跳配置非法 IP 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("route-map negpbr permit 10");
    const out = await dut.safeExec("set ip next-hop 300.1.1.1");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no route-map negpbr");
    await dut.safeExec("end");
    return /Invalid input|Incomplete command/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
