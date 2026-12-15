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

test("使能组播路由后 show ip mroute 显示组播路由表", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip mroute", [
    "IP Multicast Routing Table",
    "Flags: I - Immediate Stat",
    "Interface State: Interface (TTL)",
  ]);
  testHelper.ExecRetMatchDutA("show ip mroute summary", [
    "IP Multicast Routing Table",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    // 设备默认已使能组播路由；no 会留下显式配置行，恢复默认需重新使能。
    "ip multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
