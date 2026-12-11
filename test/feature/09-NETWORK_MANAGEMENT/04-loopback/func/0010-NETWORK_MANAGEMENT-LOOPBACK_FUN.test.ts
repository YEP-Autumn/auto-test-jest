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

test("删除 Loopback 后直连路由同步撤销", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback3",
    "ip address 10.255.255.4/32",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip route 10.255.255.4/32", [
    'Known via "connected"',
    "directly connected, loopback3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface loopback3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ip route 10.255.255.4/32",
    "Network not in table",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
