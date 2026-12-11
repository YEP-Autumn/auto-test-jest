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

test("接口应用 QoS service-policy 后状态显示 attached", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm7",
    "match cos 1",
    "exit",
    "policy-map type qos pm7",
    "class type qos cm7",
    "set cos 2",
    "exit",
    "exit",
    `interface ${Port.A}`,
    "service-policy type qos input pm7",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "service-policy type qos input pm7",
  );
  testHelper.ExecRetMatchDutA("show policy-map pm7", [
    "POLICY-MAP-NAME: pm7 (qos)",
    "State: attached",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no service-policy type qos input",
    "exit",
    "no policy-map pm7",
    "no class-map cm7",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
