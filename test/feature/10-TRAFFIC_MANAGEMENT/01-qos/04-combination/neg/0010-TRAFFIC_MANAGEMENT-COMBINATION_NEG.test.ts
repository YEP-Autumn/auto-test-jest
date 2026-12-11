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

test("QoS class-map CLI 引用不存在 ACL 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("class-map type qos cmneg");
    const out = await dut.safeExec("match access-group acl_missing_xyz");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no class-map cmneg");
    await dut.safeExec("end");
    return /No access-list|Invalid input/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
