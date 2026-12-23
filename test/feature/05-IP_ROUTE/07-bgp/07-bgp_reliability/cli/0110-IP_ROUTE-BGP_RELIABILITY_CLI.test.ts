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

test("配置 debug bgp 后设备应开启对应调试项，关闭后应清除调试状态", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const onOut = await dut.safeExec("debug bgp all");
    const show1 = await dut.safeExec("show debugging bgp");
    const offOut = await dut.safeExec("no debug bgp all");
    const show2 = await dut.safeExec("show debugging bgp");
    return (
      !/% /.test(onOut) &&
      /BGP debugging is on/.test(show1) &&
      !/% /.test(offOut) &&
      !/BGP debugging is on/.test(show2)
    );
  });
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
