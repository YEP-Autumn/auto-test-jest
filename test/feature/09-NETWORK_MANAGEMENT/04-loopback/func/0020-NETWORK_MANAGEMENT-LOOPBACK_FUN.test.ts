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

test("Loopback 支持 IPv6 /128 地址配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "interface loopback4",
    "ipv6 address 2001:db8:ff::1/128",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config interface loopback4", [
    "ipv6 address 2001:db8:ff::1/128",
  ]);
  testHelper.ExecRetMatchDutA(
    "show ipv6 interface loopback4",
    "Interface current state: UP",
  );
  testHelper.sleep(3000);
  testHelper.ExecRetMatchDutA("ping ipv6 2001:db8:ff::1", [
    "5 packets transmitted, 5 received, 0% packet loss",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface loopback4",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
