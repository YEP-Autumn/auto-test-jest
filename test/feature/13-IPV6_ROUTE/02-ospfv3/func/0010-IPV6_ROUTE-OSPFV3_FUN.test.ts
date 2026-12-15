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

test("创建 OSPFv3 进程并配置 router-id 后协议状态可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 ospf 100",
    "router-id 1.1.1.1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 protocols", [
    'Routing Protocol is "OSPFv3 (100)" with ID 1.1.1.1',
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 ospf", [
    'Routing Process "OSPFv3 (100)" with ID 1.1.1.1',
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ipv6 ospf 100",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
