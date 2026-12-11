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

test("DHCPv6 Snooping 支持 remote-id option 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcpv6 snooping remote-id option",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include dhcpv6 snooping",
    "dhcpv6 snooping remote-id option",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcpv6 snooping remote-id option",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
