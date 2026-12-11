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

test("全局 ACL 未重载时 access-group global input 不可应用", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip access-list gacl");
    await dut.safeExec("permit tcp any any");
    await dut.safeExec("exit");
    await dut.safeExec("global-acl enable");
    const output = await dut.safeExec("access-group global input gacl");
    await dut.safeExec("no ip access-list gacl");
    await dut.safeExec("no global-acl enable");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
