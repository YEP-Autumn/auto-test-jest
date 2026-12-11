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

test("接口使能 DHCP Client 后运行配置与客户端状态可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "ip address dhcp",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.B}`,
    "ip address dhcp",
  );

  testHelper.ExecRetMatchDutA("show dhcp client", "DHCP client information");

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
