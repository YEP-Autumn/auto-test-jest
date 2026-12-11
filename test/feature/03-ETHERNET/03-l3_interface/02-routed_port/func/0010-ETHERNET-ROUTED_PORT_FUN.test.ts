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

test("路由端口支持配置 IP 地址并本机可达", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.99.0.1/24",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "no switchport",
    "ip address 10.99.0.1/24",
  ]);
  testHelper.ExecRetMatchDutA(
    `show interface ${Port.A}`,
    "Internet primary address:",
  );
  testHelper.ExecRetMatchDutA("ping 10.99.0.1", " 0% packet loss");

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
