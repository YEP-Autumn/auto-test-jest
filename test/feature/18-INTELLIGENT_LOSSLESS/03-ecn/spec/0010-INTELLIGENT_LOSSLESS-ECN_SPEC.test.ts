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

test("ECN 通过 random-detect 阈值配置生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type traffic-class ecn_tc",
    "match traffic-class 4",
    "exit",
    "policy-map type traffic-class ecn_tc_pm",
    "class type traffic-class ecn_tc",
    "random-detect maximum-threshold 200 minimum-threshold 100 ecn",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show policy-map ecn_tc_pm", [
    "POLICY-MAP-NAME: ecn_tc_pm (traffic-class)",
    "CLASS-MAP-NAME: ecn_tc",
    "match traffic-class 4",
    "random-detect maximum-threshold 200 ecn",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map ecn_tc_pm",
    "no class-map ecn_tc",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
