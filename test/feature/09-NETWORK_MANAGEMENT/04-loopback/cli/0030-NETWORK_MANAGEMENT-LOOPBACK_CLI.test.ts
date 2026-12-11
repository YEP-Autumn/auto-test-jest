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

test("Loopback 支持主地址与 secondary 地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback2",
    "ip address 10.255.255.2/32",
    "ip address 10.255.255.3/32 secondary",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config interface loopback2", [
    "ip address 10.255.255.2/32",
    "ip address 10.255.255.3/32 secondary",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface loopback2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
