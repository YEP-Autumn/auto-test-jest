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

test("ARP 超时与重试间隔在三层接口生效并显示默认值恢复", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.1.1.1/24",
    "arp timeout 1200",
    "arp retry-interval 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "arp timeout 1200",
    "arp retry-interval 2",
  ]);
  testHelper.ExecRetMatchDutA(`show interface ${Port.A}`, [
    "ARP timeout 00:20:00",
    "ARP retry interval 2s",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no arp timeout",
    "no arp retry-interval",
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show interface ${Port.A}`,
    "ARP timeout 01:00:00",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
