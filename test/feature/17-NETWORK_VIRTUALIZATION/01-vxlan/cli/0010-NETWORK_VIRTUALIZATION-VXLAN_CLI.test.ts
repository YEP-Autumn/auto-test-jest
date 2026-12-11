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

test("配置 VXLAN VLAN 映射与远端 VTEP 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 20",
    "vlan 20 overlay enable",
    "exit",
    "overlay",
    "vlan 20 vni 10000",
    "remote-vtep 20 ip-address 2.2.2.2 type vxlan src-ip 1.1.1.1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include vlan 20", [
    "vlan 20 overlay enable",
    "vlan 20 vni 10000",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include remote-vtep",
    "remote-vtep 20 ip-address 2.2.2.2 type vxlan src-ip 1.1.1.1",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no remote-vtep 20",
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
