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

test("PIMv6-SM 支持静态 RP 与 PIMv6-SSM 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "ipv6 multicast-routing",
    "ipv6 pim rp-address 2001::1",
    "ipv6 pim ssm default",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 pim sparse-mode rp mapping", [
    "PIM Group-to-RP Mappings",
    "RP: 2001::1",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include ipv6 pim", [
    "ipv6 pim rp-address 2001::1",
    "ipv6 pim ssm default",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 pim ssm",
    "no ipv6 pim rp-address 2001::1",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
