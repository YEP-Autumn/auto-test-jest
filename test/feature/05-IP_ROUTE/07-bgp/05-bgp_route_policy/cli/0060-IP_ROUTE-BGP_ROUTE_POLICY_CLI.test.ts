import { DutHandle, TestHelper } from "@/utils";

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

test("配置 ip community-list expanded 后设备应写入运行配置，删除后应无残留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip community-list expanded CLIST permit ^65002:",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [
    "ip community-list expanded CLIST permit ^65002:",
  ]);
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip community-list expanded CLIST permit ^65002:",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["ip community-list expanded CLIST permit ^65002:"],
    true,
  );
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
