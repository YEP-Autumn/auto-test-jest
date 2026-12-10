import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("当前多芯片设备不支持 stack member 与 stack priority", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const member = await dut.safeExec("stack member 2");
    const priority = await dut.safeExec("stack priority 200");
    await dut.safeExec("end");
    return /Invalid input/.test(member) && /Invalid input/.test(priority);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
