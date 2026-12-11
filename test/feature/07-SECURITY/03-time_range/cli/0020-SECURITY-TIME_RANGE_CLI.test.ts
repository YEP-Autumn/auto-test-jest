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

test("ACL 规则可绑定 Time-Range", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "time-range tr3",
    "periodic 08:00 daily to 18:00",
    "exit",
    "ip access-list acl_tr",
    "permit tcp any any time-range tr3",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "time-range tr3",
    "permit tcp any any time-range tr3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip access-list acl_tr",
    "no time-range tr3",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
