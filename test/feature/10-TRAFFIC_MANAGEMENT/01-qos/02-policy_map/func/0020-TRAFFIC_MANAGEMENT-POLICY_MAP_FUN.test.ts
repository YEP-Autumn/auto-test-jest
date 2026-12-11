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

test("QoS policy-map 支持多个 class 优先级顺序", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm_a",
    "match cos 1",
    "exit",
    "class-map type qos cm_b",
    "match cos 2",
    "exit",
    "policy-map type qos pm_multi",
    "class type qos cm_a",
    "set cos 3",
    "exit",
    "class type qos cm_b",
    "set cos 4",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show policy-map pm_multi", [
    "POLICY-MAP-NAME: pm_multi (qos)",
    "CLASS-MAP-NAME: cm_a",
    "CLASS-MAP-NAME: cm_b",
    "set cos                  : 3",
    "set cos                  : 4",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map pm_multi",
    "no class-map cm_a",
    "no class-map cm_b",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
