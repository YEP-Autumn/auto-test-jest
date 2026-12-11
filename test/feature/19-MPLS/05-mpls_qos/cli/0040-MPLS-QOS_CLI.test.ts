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

test("MPLS QoS short-pipe 模式支持 EXP 7，EXP 8 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls lsp-model short-pipe exp 7",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls",
    "mpls lsp-model short-pipe exp 7",
  );

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("mpls lsp-model short-pipe exp 8");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mpls lsp-model",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
