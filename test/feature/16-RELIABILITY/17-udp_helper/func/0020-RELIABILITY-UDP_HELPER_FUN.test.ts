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

test("UDP Helper 服务器表显示转发统计字段", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip udp-helper enable",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.40.1/24",
    "ip udp-helper server 192.0.2.20",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip udp-helper server", [
    "Interface Server IP",
    `${Port.A}   192.0.2.20`,
    "TRP",
    "TSP",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip udp-helper server 192.0.2.20",
    "no ip address",
    "switchport",
    "exit",
    "ip udp-helper disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
