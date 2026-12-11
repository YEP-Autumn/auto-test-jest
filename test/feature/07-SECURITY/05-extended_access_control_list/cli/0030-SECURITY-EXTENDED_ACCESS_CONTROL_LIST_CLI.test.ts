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

test("扩展 ACL 支持 TCP/UDP 端口匹配规则", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list acl_ext extend",
    "10 permit tcp any any dst-port eq 80",
    "20 deny udp any any dst-port eq 53",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show access-list ip acl_ext extend", [
    "ip access-list acl_ext",
    "10 permit tcp any any dst-port eq 80",
    "20 deny udp any any dst-port eq 53",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip access-list acl_ext extend",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
