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

test("非法前缀长度 33 与非法下一跳 300.1.1.1 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const prefix = await dut.safeExec("ip route 10.0.0.1/33 10.10.10.2");
    const nexthop = await dut.safeExec("ip route 10.0.0.0/24 300.1.1.1");
    await dut.safeExec("end");
    return /Invalid input/.test(prefix) && /Invalid input/.test(nexthop);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
