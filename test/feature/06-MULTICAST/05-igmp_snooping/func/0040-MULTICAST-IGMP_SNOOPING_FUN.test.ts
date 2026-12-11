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

test("IGMP Snooping 版本与全局参数可配置查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip igmp snooping",
    "ip igmp snooping version 3",
    "ip igmp snooping max-member-num 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip igmp snooping global", [
    "Igmp Snooping                             :Enabled",
    "Igmp Snooping Version                     :3",
    "Igmp Snooping Max-Member-Number           :100",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip igmp snooping max-member-num",
    "no ip igmp snooping version",
    "no ip igmp snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
