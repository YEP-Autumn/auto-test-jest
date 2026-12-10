import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("当前版本不支持 ND Snooping 命令", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const ipv6 = await dut.safeExec("ipv6 nd snooping");
    const plain = await dut.safeExec("nd snooping");
    await dut.safeExec("end");
    return /Invalid input/.test(ipv6) && /Invalid input/.test(plain);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
