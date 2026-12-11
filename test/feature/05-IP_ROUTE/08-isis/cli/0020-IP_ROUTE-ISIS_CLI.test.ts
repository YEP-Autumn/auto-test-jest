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

test("IS-IS 支持在三层接口使能并查询运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router isis",
    "net 49.0001.0000.0000.0001.00",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip router isis",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include isis", [
    "router isis",
    "ip router isis",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip router isis",
    "switchport",
    "exit",
    "no router isis",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
