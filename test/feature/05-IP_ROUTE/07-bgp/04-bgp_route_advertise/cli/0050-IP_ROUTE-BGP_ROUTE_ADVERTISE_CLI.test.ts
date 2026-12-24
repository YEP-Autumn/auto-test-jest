import { TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 synchronization 后设备应写入运行配置，删除后应无残留", async () => {
  const syncLine = new RegExp("^\\s*synchronization\\s*$", "m");
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "synchronization",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [syncLine]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "no synchronization",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [syncLine], true);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "synchronization",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [syncLine]);
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [syncLine], true);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
