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

test("配置 DNS 域名、域名服务器与静态主机后查询结果正确", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dns domain server1",
    "dns server 202.100.10.20",
    "ip host www.example1.com 192.0.2.141",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dns server", "202.100.10.20");
  testHelper.ExecRetMatchDutA("show ip host", [
    "www.example1.com",
    "192.0.2.141",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip host www.example1.com",
    "no dns server 202.100.10.20",
    "no dns domain server1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
