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

test("UDP Helper 支持追加自定义目的端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip udp-helper enable",
    "ip udp-helper port 53",
    "ip udp-helper port 5353",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include udp-helper", [
    "ip udp-helper enable",
    "ip udp-helper port 5353",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip udp-helper port 5353",
    "ip udp-helper disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
