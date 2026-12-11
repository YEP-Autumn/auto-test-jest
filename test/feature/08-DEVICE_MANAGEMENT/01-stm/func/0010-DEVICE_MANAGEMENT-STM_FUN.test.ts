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

test("STM 支持 profile 切换与容量信息查询", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("stm prefer layer3");
    await dut.safeExec("end");
    return true;
  });

  testHelper.ExecRetMatchDutA("show stm prefer", [
    "Next profile is: layer3",
    "number of unicast mac address",
    "number of multicast ipv4 routes",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("stm prefer default");
    await dut.safeExec("end");
    return true;
  }, true);

  testHelper.ExecRetMatchDutA("show stm prefer", "Next profile is: default");

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
