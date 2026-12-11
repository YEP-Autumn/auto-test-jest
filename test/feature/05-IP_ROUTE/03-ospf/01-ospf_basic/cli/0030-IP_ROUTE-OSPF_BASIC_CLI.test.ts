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

test("创建 OSPF 进程并配置 router-id 与 area 后状态可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf 1",
    "router-id 1.1.1.1",
    "network 10.0.0.0/8 area 0",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ospf",
    "router ospf 1",
  );
  testHelper.ExecRetMatchDutA("show ip ospf", [
    'Routing Process "ospf 1" with ID 1.1.1.1',
    "Area 0 (BACKBONE)",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no router ospf 1", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
