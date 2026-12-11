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

test("ACL 支持按序号删除单条规则", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list acl_seq",
    "10 permit tcp any any",
    "20 deny udp any any",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show access-list ip acl_seq", [
    "10 permit tcp any any",
    "20 deny udp any any",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list acl_seq",
    "no sequence-num 10",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show access-list ip acl_seq",
    "10 permit tcp any any",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show access-list ip acl_seq",
    "20 deny udp any any",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip access-list acl_seq",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
