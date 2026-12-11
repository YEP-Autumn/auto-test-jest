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

test("Telnet 服务使能后运行配置包含 service telnet enable", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "service telnet enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include telnet",
    "service telnet enable",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
