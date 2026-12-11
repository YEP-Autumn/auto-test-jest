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

test("端口组成员可添加与删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "port-group tc_pg",
    `member interface ${Port.A}`,
    `member interface ${Port.B}`,
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    `member interface ${Port.A}`,
    `member interface ${Port.B}`,
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "port-group tc_pg",
    `no member interface ${Port.B}`,
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config",
    `member interface ${Port.B}`,
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config",
    `member interface ${Port.A}`,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "port-group tc_pg",
    `no member interface ${Port.A}`,
    "exit",
    "no port-group tc_pg",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
