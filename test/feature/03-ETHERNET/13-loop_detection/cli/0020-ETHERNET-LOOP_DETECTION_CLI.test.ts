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

test("配置环路检测报文间隔后 show loopback-detect 显示间隔与接口状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "loopback-detect enable",
    "loopback-detect packet-interval 10",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "loopback-detect enable",
  );

  testHelper.ExecRetMatchDutA("show loopback-detect", [
    "Loopback detection packet interval(second): 10",
    new RegExp(`${Port.A}\\s+trap\\s+NORMAL`),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no loopback-detect packet-interval",
    `interface ${Port.A}`,
    "no loopback-detect enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
