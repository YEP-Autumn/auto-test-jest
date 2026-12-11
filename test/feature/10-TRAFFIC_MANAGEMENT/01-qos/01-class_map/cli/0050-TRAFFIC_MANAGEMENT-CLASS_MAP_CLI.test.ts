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

test("创建 QoS class-map 并配置匹配规则后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm1",
    "match cos 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "class-map type qos cm1",
    "match cos 1",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no class-map cm1", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
