import { Port, TestHelper } from "@/utils";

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

test("多 class QoS 策略应用到接口后各 class 保留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm_c1",
    "match cos 1",
    "exit",
    "class-map type qos cm_c2",
    "match dscp ef",
    "exit",
    "policy-map type qos pm_c",
    "class type qos cm_c1",
    "set cos 2",
    "exit",
    "class type qos cm_c2",
    "set traffic-class 5",
    "exit",
    "exit",
    `interface ${Port.A}`,
    "service-policy type qos input pm_c",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show policy-map pm_c", [
    "POLICY-MAP-NAME: pm_c (qos)",
    "CLASS-MAP-NAME: cm_c1",
    "CLASS-MAP-NAME: cm_c2",
    "set cos                  : 2",
    "set traffic-class        : 5",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no service-policy type qos input",
    "exit",
    "no policy-map pm_c",
    "no class-map cm_c1",
    "no class-map cm_c2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
