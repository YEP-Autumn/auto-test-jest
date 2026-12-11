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

test("DNS 支持配置多个服务器和多个静态主机并逐条删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dns domain tc.example",
    "dns server 8.8.8.8",
    "dns server 9.9.9.9",
    "ip host tc1.example.com 192.0.2.1",
    "ip host tc2.example.com 192.0.2.2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dns server", ["8.8.8.8", "9.9.9.9"]);
  testHelper.ExecRetMatchDutA("show ip host", [
    "tc1.example.com",
    "192.0.2.1",
    "tc2.example.com",
    "192.0.2.2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip host tc1.example.com",
    "no ip host tc2.example.com",
    "no dns server 8.8.8.8",
    "no dns server 9.9.9.9",
    "no dns domain tc.example",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip host", "tc1.example.com", true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
