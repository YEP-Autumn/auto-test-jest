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

test("Track 支持 RTR reachability 与 state 跟踪", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip sla monitor 20",
    "type icmp-echo 10.0.0.2",
    "frequency 30",
    "timeout 3",
    "exit",
    "ip sla monitor schedule 20",
    "track 20 rtr 20 reachability",
    "exit",
    "track 21 rtr 20 state",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show track", [
    "Track 20",
    "Type                : Response Time Reporter(RTR) Reachability",
    "RTR entry number    : 20",
    "Track 21",
    "Type                : Response Time Reporter(RTR) State",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no track 20",
    "no track 21",
    "no ip sla monitor schedule 20",
    "no ip sla monitor 20",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
