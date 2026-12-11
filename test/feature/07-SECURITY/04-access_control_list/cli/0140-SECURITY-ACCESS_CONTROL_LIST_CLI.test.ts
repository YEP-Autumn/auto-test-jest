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

test("ARP ACL 支持 host IP + MAC 规则查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "arp access-list aa1",
    "permit ip host 1.1.1.1 mac any",
    "permit ip host 1.1.1.2 mac any",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show access-list arp aa1", [
    "arp access-list aa1",
    "permit ip host 1.1.1.1 mac any",
    "permit ip host 1.1.1.2 mac any",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no arp access-list aa1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
