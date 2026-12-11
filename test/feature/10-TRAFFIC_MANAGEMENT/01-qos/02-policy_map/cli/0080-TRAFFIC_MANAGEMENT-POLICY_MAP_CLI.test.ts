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

test("traffic-class policy-map 支持队列尾丢弃 queue-limit", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type traffic-class tc_tc",
    "match traffic-class 4",
    "exit",
    "policy-map type traffic-class tc_tcpm",
    "class type traffic-class tc_tc",
    "queue-limit dynamic 5",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "policy-map type traffic-class tc_tcpm",
    "class type traffic-class tc_tc",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include queue-limit",
    "queue-limit dynamic 5",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map tc_tcpm",
    "no class-map tc_tc",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
