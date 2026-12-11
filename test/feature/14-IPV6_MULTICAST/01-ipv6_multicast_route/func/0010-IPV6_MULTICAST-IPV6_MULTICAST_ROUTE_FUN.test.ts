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

test("使能 IPv6 组播路由后 show ipv6 mroute 显示路由表", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 multicast-routing",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 mroute", [
    "IPv6 Multicast Routing Table",
    "Flags: I - Immediate Stat",
    "Interface State: Interface",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
