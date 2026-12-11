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

test("扩展 ACL 非法协议与非法端口被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip access-list acl_bad extend");
    const proto = await dut.safeExec("10 permit foo any any");
    const port = await dut.safeExec("20 permit tcp any any eq 70000");
    await dut.safeExec("exit");
    await dut.safeExec("no ip access-list acl_bad extend");
    await dut.safeExec("end");
    return /Invalid input/.test(proto) && /Invalid input/.test(port);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
