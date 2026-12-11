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

test("创建 Port-Group 并加入成员接口后可查询运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "port-group port_group_1",
    `member interface ${Port.A}`,
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "port-group port_group_1",
    `member interface ${Port.A}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "port-group port_group_1",
    `no member interface ${Port.A}`,
    "exit",
    "no port-group port_group_1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
