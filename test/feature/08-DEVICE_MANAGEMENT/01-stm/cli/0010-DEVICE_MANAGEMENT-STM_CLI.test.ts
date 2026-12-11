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

async function setStmProfile(dut: DutHandle, profile: string) {
  await dut.safeExec("configure terminal");
  await dut.safeExec(`stm prefer ${profile}`);
  await dut.safeExec("end");
}

test("切换 STM profile 后 show stm prefer 显示下次生效的 profile", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await setStmProfile(dut, "layer3");
    return true;
  });

  testHelper.ExecRetMatchDutA("show stm prefer", "Next profile is: layer3");

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await setStmProfile(dut, "default");
    return true;
  }, true);

  testHelper.ExecRetMatchDutA("show stm prefer", "Next profile is: default");

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
