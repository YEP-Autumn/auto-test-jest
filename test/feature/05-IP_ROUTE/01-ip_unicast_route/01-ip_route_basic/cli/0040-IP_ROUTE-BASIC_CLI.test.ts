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

test("指定可达下一跳的静态路由被解析并显示下一跳状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.95.0.1/24",
    "exit",
    "ip route 10.94.0.0/24 10.95.0.2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip route 10.94.0.0/24", [
    "Routing entry for 10.94.0.0/24",
    'Known via "static", distance 1',
    "10.95.0.2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip route 10.94.0.0/24 10.95.0.2",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
