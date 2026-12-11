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

test("EFD 支持仅检测 TCP 流量并配置重定向接口与老化倍数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "efd tcp-only enable",
    "efd aging-period 5",
    `efd redirect to interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include efd", [
    "efd tcp-only enable",
    "efd aging-period 5",
    `efd redirect to interface ${Port.B}`,
  ]);
  testHelper.ExecRetMatchDutA("show efd configuration", [
    "EFD aging period           : 5 times",
    "EFD detect packet type     : All TCP packets",
    `EFD redirect interface     : ${Port.B}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no efd redirect",
    "efd aging-period 4",
    "no efd tcp-only enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
