import { Port, TestHelper } from "@/utils";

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

test("MLD 接口限制与组记录状态可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:db8:2::1/64",
    "ipv6 mld limit 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 mld interface", [
    "MLD interface limit is 100",
    "MLD interface has 0 group-record states",
  ]);
  testHelper.ExecRetMatchDutA(
    "show ipv6 mld groups count",
    new RegExp("group|Group"),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ipv6 mld limit",
    "no ipv6 address 2001:db8:2::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
