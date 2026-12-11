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

test("配置 Errdisable 恢复定时器后 show errdisable recovery 显示对应间隔", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "errdisable recovery interval 60",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include errdisable",
    "errdisable recovery interval 60",
  );

  testHelper.ExecRetMatchDutA(
    "show errdisable recovery",
    "Timer interval: 60 seconds",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no errdisable recovery interval",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
