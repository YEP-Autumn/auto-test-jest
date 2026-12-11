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

test("ERSPAN 隧道支持自定义 TTL 64", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback0",
    "ip address 192.168.1.1/32",
    "exit",
    "interface tunnel17",
    "tunnel mode erspan",
    "tunnel source 192.168.1.1",
    "tunnel destination 1.1.1.5",
    "tunnel ttl 64",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show interface tunnel17", [
    "Tunnel protocol/transport gre/erspan, Status Valid",
    "Tunnel DSCP inherit,  Tunnel TTL 64",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel17",
    "no interface loopback0",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
