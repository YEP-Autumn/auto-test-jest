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

test("ERSPAN 支持多目的地址 ECMP 模式", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback0",
    "ip address 192.168.1.1/32",
    "exit",
    "interface tunnel0",
    "tunnel mode erspan ecmp-dst-gre",
    "tunnel source 192.168.1.1",
    "tunnel ecmp-destination 2.2.2.2",
    "tunnel ecmp-destination 1.1.1.2",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show interface tunnel0", [
    "Interface current state: UP",
    "Tunnel protocol/transport gre/ecmp-dst, Status Valid",
    "Tunnel ecmp-destination 2.2.2.2",
    "1.1.1.2",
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
