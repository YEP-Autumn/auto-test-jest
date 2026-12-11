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

test("配置 MST 区域修订号与实例映射后 show spanning-tree mst config 显示映射", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "exit",
    "spanning-tree mode mstp",
    "spanning-tree mst configuration",
    "revision 1",
    "instance 1 vlan 10",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show spanning-tree mst config", [
    "Revision Level : 1",
    "Instance  Vlans mapped",
    new RegExp("1\\s+10"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "spanning-tree mst configuration",
    "no instance 1 vlan 10",
    "no revision",
    "exit",
    "spanning-tree mode rstp",
    "vlan database",
    "no vlan 10",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
