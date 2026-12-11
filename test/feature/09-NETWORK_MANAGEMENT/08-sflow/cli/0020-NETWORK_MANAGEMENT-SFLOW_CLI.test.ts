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

test("sFlow 支持配置 collector 并显示地址与端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "sflow enable",
    "sflow collector 3.3.3.2 6342",
    "sflow counter interval 15",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show sflow", [
    "Counter Sampling Interval     : 15 seconds",
    "IPv4 Address: 3.3.3.2",
    "Port: 6342",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no sflow collector 3.3.3.2 6342",
    "no sflow enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
