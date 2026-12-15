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

test("show ipv6 ospf 显示进程 ID 与路由器 ID", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 ospf 201",
    "router-id 2.2.2.3",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 ospf", [
    'Routing Process "OSPFv3 (201)" with ID 2.2.2.3',
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ipv6 ospf 201",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
