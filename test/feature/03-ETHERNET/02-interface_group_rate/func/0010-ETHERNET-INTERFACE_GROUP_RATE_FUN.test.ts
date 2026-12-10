import { DutHandle, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("当前接口不支持 group-speed，接口组信息可查询", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const output = await dut.safeExec("group-speed 1000");
    await dut.safeExec("end");
    return /Unsupported CLI/.test(output);
  });

  testHelper.ExecRetMatchDutA("show group-id info", [
    "Group Id",
    new RegExp(`0\\s+${Port.A}`),
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
