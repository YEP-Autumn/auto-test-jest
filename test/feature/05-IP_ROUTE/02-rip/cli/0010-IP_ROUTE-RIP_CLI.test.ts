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

test("配置 RIP 进程与 network 后 show ip protocols 显示对应网络", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router rip",
    "network 10.0.0.0/8",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include rip",
    "router rip",
  );
  testHelper.ExecRetMatchDutA("show ip protocols", [
    'Routing protocol is "rip"',
    "10.0.0.0/8",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no router rip", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
