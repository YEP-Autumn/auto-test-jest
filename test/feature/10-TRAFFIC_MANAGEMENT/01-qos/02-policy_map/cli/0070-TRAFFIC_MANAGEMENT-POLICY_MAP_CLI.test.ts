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

test("创建 QoS policy-map 并绑定 class 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm1",
    "match cos 1",
    "exit",
    "policy-map type qos pm1",
    "class type qos cm1",
    "set traffic-class 1",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "policy-map type qos pm1",
    "class type qos cm1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map pm1",
    "no class-map cm1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
