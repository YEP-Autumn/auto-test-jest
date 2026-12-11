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

test("EFD syslog 与 notify 目的可配置并查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "efd syslog enable",
    "efd notify enable 10.0.0.2 20007",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show efd configuration", [
    "EFD syslog                 : Enable",
    "EFD notify                 : 10.0.0.2 20007",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no efd notify enable",
    "no efd syslog enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
