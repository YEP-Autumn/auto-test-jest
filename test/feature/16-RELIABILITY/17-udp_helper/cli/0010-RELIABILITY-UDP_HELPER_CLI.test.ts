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

test("使能 UDP Helper 后默认端口出现在运行配置中", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip udp-helper enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include udp-helper", [
    "ip udp-helper enable",
    "ip udp-helper port 53",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "ip udp-helper disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
