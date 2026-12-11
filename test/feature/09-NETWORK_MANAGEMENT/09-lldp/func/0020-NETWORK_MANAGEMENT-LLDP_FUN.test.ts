import { Port, TestHelper } from "@/utils";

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

test("LLDP 统计显示端口收发、丢弃与 TLV 计数", async () => {
  testHelper.ExecRetMatchDutA("show lldp statistics", [
    "LLDP statistics information:",
    `LLDP Port statistics for ${Port.A}`,
    "Frames transmitted:",
    "Frames Discarded:",
    "TLVs unrecognized:",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
