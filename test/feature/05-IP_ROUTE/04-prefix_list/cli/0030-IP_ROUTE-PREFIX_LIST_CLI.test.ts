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

test("前缀列表支持 seq、permit/deny 与 ge/le 范围", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip prefix-list tc seq 10 permit 10.0.0.0/8 le 24",
    "ip prefix-list tc seq 20 deny 192.168.0.0/16 ge 20 le 24",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip prefix-list tc", [
    "ip prefix-list tc: 2 entries",
    "seq 10 permit 10.0.0.0/8 le 24",
    "seq 20 deny 192.168.0.0/16 ge 20 le 24",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip prefix-list tc",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
