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

test("fdb-loop 检测计数与排除 VLAN 配置可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "errdisable fdb-loop count 5",
    "errdisable fdb-loop exclude-vlan 1,5-7",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show errdisable fdb-loop", [
    "Errdisable FDB loop information",
    "Exclude VLAN-list                  : 1,5-7",
    "Detecting count                    : 5",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no errdisable fdb-loop count",
    "no errdisable fdb-loop exclude-vlan 1,5-7",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
