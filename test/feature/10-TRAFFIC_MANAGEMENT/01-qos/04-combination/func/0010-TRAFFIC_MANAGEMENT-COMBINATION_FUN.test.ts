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

test("ACL 与 time-range 组合到 QoS 策略并应用接口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "time-range qos_tr",
    "periodic 08:00 daily to 18:00",
    "exit",
    "ip access-list qos_acl",
    "permit tcp any any time-range qos_tr",
    "exit",
    "class-map type qos cm_combo",
    "match access-group qos_acl",
    "exit",
    "policy-map type qos pm_combo",
    "class type qos cm_combo",
    "set traffic-class 3",
    "exit",
    "exit",
    `interface ${Port.A}`,
    "service-policy type qos input pm_combo",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show policy-map pm_combo", [
    "POLICY-MAP-NAME: pm_combo (qos)",
    "match access-group: qos_acl",
    "set traffic-class        : 3",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "service-policy type qos input pm_combo",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no service-policy type qos input",
    "exit",
    "no policy-map pm_combo",
    "no class-map cm_combo",
    "no ip access-list qos_acl",
    "no time-range qos_tr",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
