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

test("clear ipv6 mroute * 可清空组播路由", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const output = await dut.safeExec("clear ipv6 mroute *");
    return !/Invalid|error/i.test(output);
  }, true);

  testHelper.ExecRetMatchDutA("show ipv6 mroute", [
    "IPv6 Multicast Routing Table",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
