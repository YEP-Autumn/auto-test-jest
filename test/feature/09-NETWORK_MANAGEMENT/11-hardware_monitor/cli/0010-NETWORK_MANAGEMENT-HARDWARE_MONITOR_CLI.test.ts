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

test("配置 buffer micro-burst 监控后状态查询显示使能与阈值", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hardware buffer-monitor micro-burst enable",
    "hardware buffer-monitor micro-burst threshold low 64 high 3200",
    `interface ${Port.A}`,
    "hardware buffer-monitor enable",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show hardware buffer-monitor status", [
    "Hardware buffer micro-burst event: enable",
    "Hardware buffer micro-burst threshold low: 64     high: 3200",
    new RegExp(`${Port.A}\\s+enable`),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no hardware buffer-monitor enable",
    "exit",
    "no hardware buffer-monitor micro-burst threshold",
    "no hardware buffer-monitor micro-burst enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
