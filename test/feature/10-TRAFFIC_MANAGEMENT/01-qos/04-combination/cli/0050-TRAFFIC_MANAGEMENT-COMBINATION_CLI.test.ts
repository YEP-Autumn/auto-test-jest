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

test("组合 time-range 与 ACL 到 QoS class-map 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "time-range tr_qos",
    "periodic 08:00 daily to 18:00",
    "exit",
    "ip access-list acl_qos",
    "10 permit tcp any any time-range tr_qos",
    "exit",
    "class-map type qos cm_qos",
    "match access-group acl_qos",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include qos", [
    "time-range tr_qos",
    "ip access-list acl_qos",
    "class-map type qos cm_qos",
    "match access-group acl_qos",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no class-map cm_qos",
    "no ip access-list acl_qos",
    "no time-range tr_qos",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
