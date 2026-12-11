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

test("ACL 规则可按名称查询显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list acl_apply",
    "permit tcp any any",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show access-list ip acl_apply", [
    "ip access-list acl_apply",
    "permit tcp any any",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip access-list acl_apply",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
