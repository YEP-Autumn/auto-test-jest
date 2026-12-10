import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("当前版本不支持 OVSDB 相关命令", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const ovsdb = await dut.safeExec("ovsdb");
    const enable = await dut.safeExec("ovsdb enable");
    const ovs = await dut.safeExec("openvswitch");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(ovsdb) &&
      /Invalid input/.test(enable) &&
      /Invalid input/.test(ovs)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
