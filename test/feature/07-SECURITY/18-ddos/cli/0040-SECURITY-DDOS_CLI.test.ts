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

test("DDoS 支持 UDP/TCP 最大计数分别配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip udp intercept maxcount 200",
    "ip tcp intercept maxcount 300",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include intercept", [
    "ip udp intercept maxcount 200",
    "ip tcp intercept maxcount 300",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip udp intercept",
    "no ip tcp intercept",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
