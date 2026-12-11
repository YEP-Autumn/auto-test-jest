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

test("traceroute 拒绝未定义的 hop 与 source 参数", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const hop = await dut.safeExec("traceroute 127.0.0.1 5");
    const source = await dut.safeExec("traceroute 127.0.0.1 source 127.0.0.1");
    return /Invalid input/.test(hop) && /Invalid input/.test(source);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
