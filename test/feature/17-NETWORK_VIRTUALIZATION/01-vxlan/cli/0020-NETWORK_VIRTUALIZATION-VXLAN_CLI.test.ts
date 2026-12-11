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

test("VXLAN 支持 VNI 关闭水平分割", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 20",
    "vlan 20 overlay enable",
    "exit",
    "overlay",
    "vlan 20 vni 10000",
    "vni 10000 split-horizon-disable",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include vni", [
    "vlan 20 vni 10000",
    "vni 10000 split-horizon-disable",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no vni 10000 split-horizon-disable",
    "no vlan 20 vni",
    "exit",
    "vlan database",
    "no vlan 20",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
