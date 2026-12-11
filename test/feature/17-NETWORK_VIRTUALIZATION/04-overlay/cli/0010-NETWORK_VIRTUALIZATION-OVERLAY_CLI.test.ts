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

test("配置 Overlay 源地址与 VXLAN 目的端口后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "overlay",
    "source 1.1.1.1",
    "vxlan udp-dest-port 8888",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include vxlan", [
    "vxlan udp-dest-port 8888",
  ]);

  testHelper.ExecRetMatchDutA("show overlay", "Source VTEP      : 1.1.1.1");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no source",
    "no vxlan udp-dest-port",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
