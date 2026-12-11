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

test("Overlay 支持源地址与 VXLAN UDP 目的端口配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "overlay",
    "source 1.1.1.1",
    "vxlan udp-dest-port 8888",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show overlay", [
    "Source VTEP      : 1.1.1.1",
    "ECMP Mode        : Normal",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include vxlan",
    "vxlan udp-dest-port 8888",
  );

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
