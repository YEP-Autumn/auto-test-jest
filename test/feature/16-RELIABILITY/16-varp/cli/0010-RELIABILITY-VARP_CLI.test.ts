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

test("配置 VARP 虚拟路由器 MAC 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip virtual-router mac a.a.a",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include virtual-router",
    "ip virtual-router mac 000a.000a.000a",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip virtual-router mac",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
