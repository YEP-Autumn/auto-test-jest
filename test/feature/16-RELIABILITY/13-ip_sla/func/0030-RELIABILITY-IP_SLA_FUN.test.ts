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

test("IP SLA 支持 icmp-echo 参数配置与调度", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip sla monitor 5",
    "type icmp-echo 192.0.2.1",
    "frequency 30",
    "timeout 3",
    "exit",
    "ip sla monitor schedule 5",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip sla monitor", [
    "Entry 5",
    "Type                 : Echo",
    "Admin State          : Enable",
    "Destination Address  : 192.0.2.1",
    "Frequency            : 30s",
    "Timeout              : 3s",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include sla", [
    "ip sla monitor 5",
    "ip sla monitor schedule 5",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip sla monitor schedule 5",
    "no ip sla monitor 5",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
