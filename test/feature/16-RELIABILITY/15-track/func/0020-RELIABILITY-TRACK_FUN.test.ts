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

test("Track 支持 BFD 会话状态监测", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "exit",
    `track 3 bfd source interface ${Port.A} destination 10.10.10.2`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show track", [
    "Track 3",
    "Type                : BFD",
    Port.A,
    "10.10.10.2",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include track",
    `track 3 bfd source interface ${Port.A} destination 10.10.10.2`,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no track 3",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
