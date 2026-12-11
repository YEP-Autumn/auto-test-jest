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

test("QoS policy-map 支持重标记 COS 与 policer 限速", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm5",
    "match cos 5",
    "exit",
    "policy-map type qos pm5",
    "class type qos cm5",
    "set cos 3",
    "policer color-blind cir 1000 cbs 2000",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show policy-map pm5", [
    "POLICY-MAP-NAME: pm5 (qos)",
    "CLASS-MAP-NAME: cm5",
    "set cos                  : 3",
    "policer color-blind cir 1000 cbs 2000",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map pm5",
    "no class-map cm5",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
