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

test("MLD Snooping 支持版本 2 与 max-member-num 100", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 mld snooping",
    "ipv6 mld snooping version 2",
    "ipv6 mld snooping max-member-num 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 mld snooping global", [
    "Mld Snooping Version                     :2",
    "Mld Snooping Max-Member-Number           :100",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 mld snooping max-member-num",
    "no ipv6 mld snooping version",
    "no ipv6 mld snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
