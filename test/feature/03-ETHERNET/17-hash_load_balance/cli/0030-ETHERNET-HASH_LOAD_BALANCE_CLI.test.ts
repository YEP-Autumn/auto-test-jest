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

test("用户 HASH 字段支持 L2/L3/L4 字段组合查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hash-field user2",
    "l2 macda",
    "ip ipda sourceport destport ip-protocol",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show hash-field", [
    "hash-field name: user2",
    new RegExp("l2:\\s+macda"),
    new RegExp("ip:\\s+ipda"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include hash",
    "hash-field user2",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no hash-field user2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
