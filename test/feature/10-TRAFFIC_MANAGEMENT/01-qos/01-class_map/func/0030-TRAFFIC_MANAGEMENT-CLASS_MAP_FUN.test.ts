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

test("QoS class-map 支持引用 ACL 作为匹配条件", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list qos_acl",
    "permit tcp any any",
    "exit",
    "class-map type qos cm_acl",
    "match access-group qos_acl",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show class-map cm_acl", [
    "CLASS-MAP-NAME: cm_acl",
    "match access-group qos_acl",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no class-map cm_acl",
    "no ip access-list qos_acl",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
