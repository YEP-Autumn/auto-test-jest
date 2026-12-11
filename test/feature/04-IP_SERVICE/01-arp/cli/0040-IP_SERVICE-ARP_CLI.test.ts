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

test("ARP fake 支持全局与端口使能并在摘要中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "arp fake global enable",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.31.8.1/24",
    "arp fake enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip arp summary", [
    "ARP fake global is enabled",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include arp",
    "arp fake global enable",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no arp fake enable",
    "no ip address",
    "switchport",
    "exit",
    "no arp fake global enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
