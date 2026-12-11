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

test("IGMP 接口支持静态组与接口组播组数量限制", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "ip pim sparse-mode",
    "ip igmp static-group 239.1.1.1",
    "ip igmp limit 1000",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ip igmp static-group 239.1.1.1",
    "ip igmp limit 1000",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip igmp static-group 239.1.1.1",
    "no ip igmp limit",
    "no ip pim sparse-mode",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
