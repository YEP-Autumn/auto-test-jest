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

test("OSPFv3 进程支持 router-id 与管理距离配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 ospf 200",
    "router-id 2.2.2.2",
    "distance 110",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 protocols", [
    'Routing Protocol is "OSPFv3 (200)" with ID 2.2.2.2',
    "Distance: (default is 110)",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ipv6 ospf 200",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
