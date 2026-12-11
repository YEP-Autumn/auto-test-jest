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

test("环路检测 block 动作与默认恢复时间可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "loopback-detect enable",
    "loopback-detect action block",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show loopback-detect", [
    new RegExp(`${Port.A}\\s+block\\s+NORMAL.*?15`, "s"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no loopback-detect action",
    "no loopback-detect enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
