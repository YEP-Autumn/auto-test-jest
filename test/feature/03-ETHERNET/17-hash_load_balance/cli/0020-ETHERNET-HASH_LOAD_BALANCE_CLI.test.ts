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

test("配置 port-channel HASH 字段后 show hash-field 显示 L2/L3 选择字段", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hash-field port-channel",
    "l2 macsa",
    "ip ipsa",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include hash",
    "hash-field port-channel",
  );

  testHelper.ExecRetMatchDutA("show hash-field", [
    "hash-field name: port-channel",
    new RegExp("l2:\\s+macsa"),
    new RegExp("ip:\\s+ipsa"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "hash-field port-channel",
    "no l2",
    "no ip",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
