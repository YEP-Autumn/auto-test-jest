import { DutHandle, Port, TestHelper } from "@/utils";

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

test("非法 group-speed 速率与方向参数被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const zero = await dut.safeExec("group-speed 0");
    const direction = await dut.safeExec("group-speed 100 egress");
    await dut.safeExec("end");
    return (
      /Invalid input|Unsupported CLI/.test(zero) &&
      /Invalid input|Unsupported CLI/.test(direction)
    );
  });

  testHelper.ExecRetMatchDutA("show group-id info", [
    "Group Id    Member Ports",
    `${Port.A}`,
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
