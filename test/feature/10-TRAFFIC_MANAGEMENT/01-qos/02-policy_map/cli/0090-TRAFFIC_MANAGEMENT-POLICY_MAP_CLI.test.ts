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

test("traffic-class policy-map 支持随机早丢弃 random-detect", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type traffic-class tc_tc",
    "match traffic-class 4",
    "exit",
    "policy-map type traffic-class tc_tcpm",
    "class type traffic-class tc_tc",
    "random-detect maximum-threshold 5000 minimum-threshold 2100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include random-detect",
    "random-detect maximum-threshold 5000 minimum-threshold 2100",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "policy-map type traffic-class tc_tcpm",
    "class type traffic-class tc_tc",
    "no random-detect",
    "exit",
    "exit",
    "no policy-map tc_tcpm",
    "no class-map tc_tc",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
