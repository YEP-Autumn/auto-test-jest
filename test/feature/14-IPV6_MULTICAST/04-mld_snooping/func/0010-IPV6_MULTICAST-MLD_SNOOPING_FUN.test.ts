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

test("使能 MLD Snooping 与 fast-leave 后全局状态显示对应功能", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 mld snooping",
    "ipv6 mld snooping vlan 1",
    "ipv6 mld snooping fast-leave",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 mld snooping global", [
    "Mld Snooping                             :Enabled",
    "Mld Snooping Fast-Leave                  :Enabled",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 mld snooping fast-leave",
    "no ipv6 mld snooping vlan 1",
    "no ipv6 mld snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
