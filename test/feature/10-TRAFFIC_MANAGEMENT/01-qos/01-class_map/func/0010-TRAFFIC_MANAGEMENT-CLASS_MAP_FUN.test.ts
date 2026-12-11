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

test("QoS class-map 支持 DSCP 匹配并可在 policy-map 查询中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos tc_dscp",
    "match dscp ef",
    "exit",
    "policy-map type qos tc_pmap",
    "class type qos tc_dscp",
    "set traffic-class 5",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show policy-map", [
    "POLICY-MAP-NAME: tc_pmap (qos)",
    "CLASS-MAP-NAME: tc_dscp",
    "match dscp ef",
    "set traffic-class        : 5",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map tc_pmap",
    "no class-map tc_dscp",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
