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

test("DDoS 防护支持 TCP 最大计数与统计查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip tcp intercept maxcount 200",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include intercept",
    "ip tcp intercept maxcount 200",
  );
  testHelper.ExecRetMatchDutA("show ip-intercept statistics", [
    "Current DDoS Prevent statistics:",
    "Resist SYN Flood packets number",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip tcp intercept",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
