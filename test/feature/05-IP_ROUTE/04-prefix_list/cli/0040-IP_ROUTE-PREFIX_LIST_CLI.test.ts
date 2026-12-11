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

test("删除前缀列表后运行配置与查询结果同步清除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip prefix-list tc2 permit 10.0.0.0/8",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include prefix-list",
    "ip prefix-list tc2 seq 5 permit 10.0.0.0/8",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip prefix-list tc2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include prefix-list",
    "ip prefix-list tc2",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
