import { DutHandle, TestHelper } from "@/utils";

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

test("配置 bgp dampening 后设备应写入运行配置，删除后应无残留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "bgp dampening 15 750 2000 60",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "bgp dampening",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "bgp dampening",
  ], true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
