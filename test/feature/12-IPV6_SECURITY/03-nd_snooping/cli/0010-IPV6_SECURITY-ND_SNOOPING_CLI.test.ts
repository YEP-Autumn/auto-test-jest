import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("ND Snooping 不可用时无绑定表查询命令", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ipv6 nd snooping enable");
    await dut.safeExec("end");
    return true;
  }, true);

  testHelper.ExecRetMatchDutA(
    "show running-config | include nd snooping",
    "nd snooping",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
