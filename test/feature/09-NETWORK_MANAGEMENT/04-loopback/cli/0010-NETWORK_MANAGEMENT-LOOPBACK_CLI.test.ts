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

test("创建 Loopback 接口并配置地址后接口 UP 且本机地址可达", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback99",
    "ip address 10.99.99.99/32",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface loopback99",
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ExecRetMatchDutA("show interface loopback99", "10.99.99.99/32");

  testHelper.ExecRetMatchDutA("ping 10.99.99.99", " 0% packet loss");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface loopback99",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show interface loopback99",
    "Can't find interface loopback99",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
