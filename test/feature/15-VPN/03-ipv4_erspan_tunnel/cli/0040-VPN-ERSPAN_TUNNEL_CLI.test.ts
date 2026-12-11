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

test("ERSPAN ECMP 模式支持多个目的地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback0",
    "ip address 192.168.1.1/32",
    "exit",
    "interface tunnel13",
    "tunnel mode erspan ecmp-dst-gre",
    "tunnel source 192.168.1.1",
    "tunnel ecmp-destination 3.3.3.3",
    "tunnel ecmp-destination 4.4.4.4",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show interface tunnel13", [
    "Tunnel protocol/transport gre/ecmp-dst, Status Valid",
    "Tunnel ecmp-destination 3.3.3.3",
    "4.4.4.4",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel13",
    "no interface loopback0",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
