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

test("MSTP 定时器 hello/forward/max-age 配置生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "spanning-tree mode mstp",
    "spanning-tree max-age 6",
    "spanning-tree forward-time 4",
    "spanning-tree hello-time 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include spanning-tree", [
    "spanning-tree hello-time 1",
    "spanning-tree max-age 6",
    "spanning-tree forward-time 4",
  ]);
  testHelper.ExecRetMatchDutA(`show spanning-tree interface ${Port.A}`, [
    "Forward Delay 4 - Hello Time 1 - Max Age 6",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no spanning-tree forward-time",
    "no spanning-tree max-age",
    "no spanning-tree hello-time",
    "spanning-tree mode rstp",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
