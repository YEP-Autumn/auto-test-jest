import { TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 no network synchronization 后设备应写入运行配置，恢复默认后应无残留", async () => {
  const disabledLine = new RegExp("^\\s*no network synchronization\\s*$", "m");
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "no network synchronization",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [disabledLine]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "network synchronization",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [disabledLine], true);
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
