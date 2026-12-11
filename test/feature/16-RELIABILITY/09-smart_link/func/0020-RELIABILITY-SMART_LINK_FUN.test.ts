import { Port, TestHelper } from "@/utils";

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

test("Smart-Link 支持主备端口与恢复时间配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "spanning-tree port disable",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port disable",
    "exit",
    "smart-link group 1",
    `interface ${Port.A} master`,
    `interface ${Port.B} slave`,
    "restore enable",
    "restore time 30",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show smart-link group 1", [
    "Smart-link group 1 information:",
    "enabled     30",
    `MASTER ${Port.A}`,
    `SLAVE  ${Port.B}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "smart-link group 1",
    "no restore enable",
    "no interface all",
    "exit",
    "no smart-link group 1",
    `interface ${Port.A}`,
    "spanning-tree port enable",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
