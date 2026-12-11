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

test("EVPN VXLAN VNI 映射支持 10000 并显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 60",
    "vlan 60 overlay enable",
    "exit",
    "overlay",
    "vlan 60 vni 10000",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include vlan 60", [
    "vlan 60 overlay enable",
    "vlan 60 vni 10000",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no vlan 60 vni",
    "exit",
    "vlan database",
    "no vlan 60",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
