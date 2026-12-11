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

test("show startup-config 可读取启动配置文件内容", async () => {
  testHelper.ExecRetMatchDutA("show startup-config", [
    "no service password-encryption",
    "vlan database",
    `interface ${Port.A}`,
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
