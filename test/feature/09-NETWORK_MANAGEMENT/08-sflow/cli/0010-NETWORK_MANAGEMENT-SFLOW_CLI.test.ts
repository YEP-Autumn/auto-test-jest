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

test("使能 sFlow 并配置 agent 与采样间隔后 show sflow 显示对应参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "sflow enable",
    "sflow agent ip 3.3.3.1",
    "sflow counter interval 15",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show sflow", [
    "Agent IPv4 address            : 3.3.3.1",
    "Counter Sampling Interval     : 15 seconds",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no sflow agent ip",
    "no sflow enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
