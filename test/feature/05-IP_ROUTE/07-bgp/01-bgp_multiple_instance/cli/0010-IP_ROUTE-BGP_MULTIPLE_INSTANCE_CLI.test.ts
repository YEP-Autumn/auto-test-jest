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

test("创建 BGP 实例并配置 router-id 后运行配置包含实例", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 100",
    "bgp router-id 1.1.1.1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include bgp", [
    "router bgp 100",
    "bgp router-id 1.1.1.1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 100",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", ["router bgp 100"], true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
