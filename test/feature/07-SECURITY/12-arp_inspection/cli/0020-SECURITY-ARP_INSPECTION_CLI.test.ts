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

test("ARP Inspection 支持启用 IP 合法性校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip arp inspection validate ip",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include arp inspection",
    "ip arp inspection validate ip",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip arp inspection validate ip",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
