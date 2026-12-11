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

test("配置周期时间段后 show time-range 显示周期规则", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "time-range tr1",
    "periodic 08:00 daily to 18:00",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show time-range", [
    "time-range tr1",
    "periodic 08:00 daily to 18:00",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no time-range tr1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
