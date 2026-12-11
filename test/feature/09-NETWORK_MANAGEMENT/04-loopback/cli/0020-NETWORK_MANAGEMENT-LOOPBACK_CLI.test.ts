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

test("Loopback 接口支持地址配置并生成直连路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback 1",
    "ip address 10.255.255.1/32",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config interface loopback1", [
    "interface loopback1",
    "ip address 10.255.255.1/32",
  ]);
  testHelper.ExecRetMatchDutA("show interface loopback1", [
    "Interface current state: UP",
    "Hardware is Loopback",
    "10.255.255.1/32",
  ]);
  testHelper.ExecRetMatchDutA("show ip route 10.255.255.1/32", [
    'Known via "connected"',
    "directly connected, loopback1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface loopback 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
