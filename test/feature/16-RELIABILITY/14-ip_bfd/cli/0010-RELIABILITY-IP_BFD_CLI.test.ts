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

test("三层接口配置 BFD 参数后运行配置包含 bfd interval", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "bfd interval mintx 3 minrx 3 multiplier 3",
  );

  testHelper.ExecRetMatchDutA("show bfd session", "Number of Sessions");

  // BFD tx/rx interval 的最小更新间隔为 3s；清理前等待，避免 no bfd interval 被拒绝。
  testHelper.sleep(1000 * 4);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no bfd interval",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
