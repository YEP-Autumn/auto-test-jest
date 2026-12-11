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

test("errdisable recovery 支持多原因使能、定时器与单原因关闭", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "errdisable recovery reason storm-control",
    "errdisable recovery reason link-flap",
    "errdisable recovery interval 60",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show errdisable recovery", [
    new RegExp("link-flap\\s+Enabled"),
    new RegExp("storm-control\\s+Enabled"),
    "Timer interval: 60 seconds",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no errdisable recovery reason link-flap",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show errdisable recovery", [
    new RegExp("link-flap\\s+Disabled"),
    new RegExp("storm-control\\s+Enabled"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no errdisable recovery reason storm-control",
    "no errdisable recovery interval",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
