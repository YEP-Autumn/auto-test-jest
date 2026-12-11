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

test("OVSDB 非法子命令被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const bare = await dut.safeExec("ovsdb");
    const unknown = await dut.safeExec("openvswitch");
    const badSubcommand = await dut.safeExec("ovsdb invalid-subcommand");
    await dut.safeExec("end");
    return (
      /Invalid input|Incomplete command/.test(bare) &&
      /Invalid input/.test(unknown) &&
      /Invalid input/.test(badSubcommand)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
