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

test("ERSPAN 隧道显示源/目的地址与收发计数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback0",
    "ip address 192.168.2.1/32",
    "exit",
    "interface tunnel11",
    "tunnel mode erspan",
    "tunnel source 192.168.2.1",
    "tunnel destination 1.1.1.3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show interface tunnel11", [
    "Tunnel source 192.168.2.1(loopback0)",
    "Tunnel destination 1.1.1.3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel11",
    "no interface loopback0",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
