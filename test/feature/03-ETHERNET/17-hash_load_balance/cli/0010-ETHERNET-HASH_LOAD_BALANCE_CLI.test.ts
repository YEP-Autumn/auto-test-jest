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

test("创建用户 HASH 字段并选择 L2/L3 字段后可查询到配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hash-field user",
    "l2 macsa",
    "ip ipsa",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include hash",
    "hash-field user",
  );

  testHelper.ExecRetMatchDutA("show hash-field", [
    "hash-field name: user",
    new RegExp("l2:\\s+macsa"),
    new RegExp("ip:\\s+ipsa"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no hash-field user",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
