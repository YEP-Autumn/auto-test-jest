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

test("mpls l2-circuit 拒绝非法 VC-ID 且不产生残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const zero = await dut.safeExec("mpls l2-circuit badzero 0 1.1.1.1 manual");
    const max = await dut.safeExec(
      "mpls l2-circuit badmax 4294967296 1.1.1.1 manual",
    );
    await dut.safeExec("end");
    return /Invalid input/.test(zero) && /Invalid input/.test(max);
  });

  testHelper.ExecRetMatchDutA(
    "show mpls l2-circuit",
    new RegExp("badzero|badmax"),
    true,
  );

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no mpls l2-circuit badzero");
    await dut.safeExec("no mpls l2-circuit badmax");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
