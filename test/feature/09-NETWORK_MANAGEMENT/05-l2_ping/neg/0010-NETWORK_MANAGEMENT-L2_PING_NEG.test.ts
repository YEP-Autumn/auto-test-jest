import { DutHandle, Port, TestHelper } from "@/utils";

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

test("非法 l2 ping MAC 地址被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const output = await dut.safeExec(
      `l2 ping zzzz.zzzz.zzzz interface ${Port.A} vlan 1`,
    );
    return /Invalid|Unable to translate MAC address/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
