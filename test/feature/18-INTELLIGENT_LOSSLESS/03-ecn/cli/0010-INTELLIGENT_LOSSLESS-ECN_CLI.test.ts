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

test("配置 QoS class-map 与 policy-map 后运行配置包含 ECN 相关策略", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos ecn_test",
    "match dscp ef",
    "exit",
    "policy-map type qos ecn_pmap",
    "class type qos ecn_test",
    "set traffic-class 4",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include ecn", [
    "class-map type qos ecn_test",
    "policy-map type qos ecn_pmap",
    "class type qos ecn_test",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map ecn_pmap",
    "no class-map ecn_test",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
