import { TestHelper } from "@/utils";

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

test("errdisable recovery reason all 恢复所有错误类型定时器", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "errdisable recovery reason all",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show errdisable recovery", [
    "ErrDisable Reason        Timer Status",
    new RegExp("link-flap\\s+Enabled"),
    new RegExp("fdb-loop\\s+Enabled"),
    new RegExp("storm-control\\s+Enabled"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no errdisable recovery reason all",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
