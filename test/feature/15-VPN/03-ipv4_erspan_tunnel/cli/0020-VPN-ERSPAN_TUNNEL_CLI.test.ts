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

test("ERSPAN 隧道支持 DSCP 与 GRE key 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback0",
    "ip address 192.168.1.1/32",
    "exit",
    "interface tunnel9",
    "tunnel mode erspan",
    "tunnel source 192.168.1.1",
    "tunnel destination 1.1.1.2",
    "tunnel dscp 10",
    "tunnel gre key 200",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show interface tunnel9", [
    "Tunnel protocol/transport gre/erspan, Status Valid",
    "Tunnel DSCP 10",
    "Tunnel GRE key enable: 200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel9",
    "no interface loopback0",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
