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

test("Overlay 源地址、VXLAN 端口与远端 VTEP 可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "overlay",
    "source 1.1.1.1",
    "vxlan udp-dest-port 8888",
    "remote-vtep 20 ip-address 2.2.2.2 type vxlan src-ip 1.1.1.1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show overlay", ["Source VTEP      : 1.1.1.1"]);
  testHelper.ExecRetMatchDutA("show overlay remote-vtep", [
    "20    VxLAN",
    "2.2.2.2",
    "1.1.1.1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no remote-vtep 20",
    "no source",
    "no vxlan udp-dest-port",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
