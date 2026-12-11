import { Port, TestHelper } from "@/utils";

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

test("端口组支持批量绑定物理端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "port-group tc_pg",
    `member interface ${Port.A}`,
    `member interface ${Port.B}`,
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "port-group tc_pg",
    `member interface ${Port.A}`,
    `member interface ${Port.B}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "port-group tc_pg",
    `no member interface ${Port.A}`,
    `no member interface ${Port.B}`,
    "exit",
    "no port-group tc_pg",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
