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

test("配置 MOTD、Login 与 Exec banner 后可在运行配置中查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "banner motd # This is a switch for test #",
    "banner login # Authorized access only #",
    "banner exec # Do not reboot the switch #",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "banner motd",
    "This is a switch for test",
    "banner login",
    "Authorized access only",
    "banner exec",
    "Do not reboot the switch",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no banner motd",
    "no banner login",
    "no banner exec",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
