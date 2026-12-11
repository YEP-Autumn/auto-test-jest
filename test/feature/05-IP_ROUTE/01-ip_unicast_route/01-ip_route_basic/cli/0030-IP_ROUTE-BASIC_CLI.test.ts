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

test("静态路由支持配置管理距离并在路由查询中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip route 10.98.0.0/24 10.10.10.2 200",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ip route",
    "ip route 10.98.0.0/24 10.10.10.2 200",
  );
  testHelper.ExecRetMatchDutA("show ip route 10.98.0.0/24", [
    "Routing entry for 10.98.0.0/24",
    "distance 200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip route 10.98.0.0/24 10.10.10.2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
