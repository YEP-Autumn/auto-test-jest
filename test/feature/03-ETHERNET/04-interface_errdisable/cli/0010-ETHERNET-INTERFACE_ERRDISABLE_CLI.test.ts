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

test("使能 link-flap 检测后 errdisable 检测状态显示 Enabled", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "errdisable detect reason link-flap",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show errdisable detect",
    new RegExp("link-flap\\s+Enabled"),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no errdisable detect reason link-flap",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show errdisable detect",
    new RegExp("link-flap\\s+Disabled"),
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
