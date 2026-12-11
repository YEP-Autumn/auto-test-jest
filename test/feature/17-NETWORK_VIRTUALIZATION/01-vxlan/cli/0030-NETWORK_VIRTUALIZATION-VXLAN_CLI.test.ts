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

test("VXLAN Overlay 支持配置多个远端 VTEP", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "overlay",
    "source 1.1.1.1",
    "remote-vtep 20 ip-address 2.2.2.2 type vxlan src-ip 1.1.1.1",
    "remote-vtep 30 ip-address 3.3.3.3 type vxlan src-ip 1.1.1.1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include remote-vtep", [
    "remote-vtep 20 ip-address 2.2.2.2 type vxlan src-ip 1.1.1.1",
    "remote-vtep 30 ip-address 3.3.3.3 type vxlan src-ip 1.1.1.1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no remote-vtep 30",
    "no remote-vtep 20",
    "no source",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
