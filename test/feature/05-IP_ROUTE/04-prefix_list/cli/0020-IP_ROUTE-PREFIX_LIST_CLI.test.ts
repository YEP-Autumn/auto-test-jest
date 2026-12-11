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

test("Prefix List 支持多序列 permit/deny 与详细命中信息查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip prefix-list tc seq 10 permit 10.0.0.0/8 le 24",
    "ip prefix-list tc seq 20 deny 10.1.0.0/16",
    "ip prefix-list tc seq 30 permit any",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip prefix-list detail tc", [
    "count: 3, range entries: 0, sequences: 10 - 30",
    "seq 10 permit 10.0.0.0/8 le 24",
    "seq 20 deny 10.1.0.0/16",
    "seq 30 permit any",
    "hit count: 0, refcount: 0",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip prefix-list tc",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
