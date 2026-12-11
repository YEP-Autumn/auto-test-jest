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

test("配置 ERSPAN 隧道后 show interface tunnel0 显示 erspan 封装与源地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback0",
    "ip address 192.168.1.1/32",
    "exit",
    "interface tunnel0",
    "tunnel mode erspan",
    "tunnel source 192.168.1.1",
    "tunnel destination 1.1.1.2",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel0",
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ExecRetMatchDutA("show interface tunnel0", [
    "Tunnel protocol/transport gre/erspan, Status Valid",
    "Tunnel source 192.168.1.1(loopback0)",
    "Tunnel destination 1.1.1.2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel0",
    "no interface loopback0",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
