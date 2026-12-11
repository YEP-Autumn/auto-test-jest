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

test("静态 NULL0 黑洞路由安装为直接连接 null0", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip route 10.99.0.0/24 null0",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip route 10.99.0.0/24", [
    "Routing entry for 10.99.0.0/24",
    'Known via "static"',
    "directly connected, null0",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include ip route",
    "ip route 10.99.0.0/24 null0",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip route 10.99.0.0/24 null0",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
