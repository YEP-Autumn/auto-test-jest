import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("当前版本 traceroute 不支持 hop 与 source 选项", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const hop = await dut.safeExec("traceroute 127.0.0.1 5");
    const source = await dut.safeExec("traceroute 127.0.0.1 source 127.0.0.1");
    return /Invalid input/.test(hop) && /Invalid input/.test(source);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
