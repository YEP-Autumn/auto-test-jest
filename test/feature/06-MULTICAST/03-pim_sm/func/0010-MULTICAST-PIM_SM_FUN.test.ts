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

test("PIM-SM 支持静态 RP 与 PIM-SSM 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    "ip pim rp-address 10.10.10.1",
    "ip pim ssm default",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip pim sparse-mode rp mapping", [
    "PIM group-to-RP mappings",
    "RP: 10.10.10.1",
    "Static rp-address count:1",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include pim", [
    "ip pim rp-address 10.10.10.1",
    "ip pim ssm default",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip pim ssm",
    "no ip pim rp-address 10.10.10.1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
