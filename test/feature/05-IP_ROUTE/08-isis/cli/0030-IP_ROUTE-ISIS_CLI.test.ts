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

test("IS-IS 支持 NET 与 level-1 类型配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router isis 1",
    "net 49.0001.0000.0000.0001.00",
    "is-type level-1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "router isis 1",
    "is-type level-1",
    "net 49.0001.0000.0000.0001.00",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no router isis 1", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
