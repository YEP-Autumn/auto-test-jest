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

test("删除用户 HASH 字段后配置与查询结果同步清除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hash-field user4",
    "l2 macsa",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show hash-field", "hash-field name: user4");

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no hash-field user4",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show hash-field",
    "hash-field name: user4",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include hash",
    "hash-field user4",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
