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

test("EFD 支持 TCP-only、最小包长、IPG 与重定向接口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "efd tcp-only enable",
    "efd detect min-pkt-size 64",
    "efd ipg enable",
    `efd redirect to interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show efd configuration", [
    "EFD detect packet type     : All TCP packets",
    "EFD IPG                    : enable",
    `EFD redirect interface     : ${Port.B}`,
    "EFD min-pkt-size           : 64 bytes",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no efd redirect",
    "no efd ipg enable",
    "no efd detect min-pkt-size",
    "no efd tcp-only enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
