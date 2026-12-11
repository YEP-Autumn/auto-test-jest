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

test("sFlow 支持 agent、collector 与 counter interval 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "sflow enable",
    "sflow agent ip 10.0.0.1",
    "sflow collector 10.0.0.2 6343",
    "sflow counter interval 30",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show sflow", [
    "sFlow Version: 5",
    "Agent IPv4 address            : 10.0.0.1",
    "Counter Sampling Interval     : 30 seconds",
    "IPv4 Address: 10.0.0.2",
    "Port: 6343",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no sflow enable", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
