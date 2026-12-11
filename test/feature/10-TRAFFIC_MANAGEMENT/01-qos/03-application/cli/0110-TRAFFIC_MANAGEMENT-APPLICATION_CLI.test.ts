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

test("同一 QoS 策略可分别应用到两个接口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm8",
    "match cos 2",
    "exit",
    "policy-map type qos pm8",
    "class type qos cm8",
    "set cos 4",
    "exit",
    "exit",
    `interface ${Port.A}`,
    "service-policy type qos input pm8",
    "exit",
    `interface ${Port.B}`,
    "service-policy type qos input pm8",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "service-policy type qos input pm8",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.B}`,
    "service-policy type qos input pm8",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no service-policy type qos input",
    "exit",
    `interface ${Port.B}`,
    "no service-policy type qos input",
    "exit",
    "no policy-map pm8",
    "no class-map cm8",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
