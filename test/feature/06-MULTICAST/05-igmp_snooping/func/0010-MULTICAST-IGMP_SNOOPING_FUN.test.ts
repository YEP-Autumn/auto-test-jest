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

test("使能 IGMP Snooping 与 fast-leave 后全局状态显示对应功能", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip igmp snooping",
    "ip igmp snooping vlan 1",
    "ip igmp snooping fast-leave",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip igmp snooping global", [
    "Igmp Snooping                             :Enabled",
    "Igmp Snooping Fast-Leave                  :Enabled",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip igmp snooping fast-leave",
    "no ip igmp snooping vlan 1",
    "no ip igmp snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
