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

test("DHCP Server 地址池支持网段、DNS、域名与租期配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcp server",
    "dhcp pool tcpool",
    "network 10.80.0.0/24",
    "dns-server 8.8.8.8",
    "domain-name switch.org",
    "lease 1 0 0",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dhcp server pool tcpool", [
    "Pool                           : tcpool",
    "Lease                          : 1 Days 0 Hours 0 Minutes",
    "Total addresses                : 254",
    "Free addresses                 :",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcp pool tcpool",
    "no dhcp server",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
