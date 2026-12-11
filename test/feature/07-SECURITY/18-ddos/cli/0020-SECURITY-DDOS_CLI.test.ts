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

test("DDoS 防护支持 ICMP/TCP/UDP 最大计数分别配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip icmp intercept maxcount 100",
    "ip tcp intercept maxcount 200",
    "ip udp intercept maxcount 300",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include intercept", [
    "ip icmp intercept maxcount 100",
    "ip tcp intercept maxcount 200",
    "ip udp intercept maxcount 300",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip tcp intercept",
    "no ip udp intercept",
    "no ip icmp intercept",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
