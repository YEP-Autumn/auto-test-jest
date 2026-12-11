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

test("LLDP 支持 system-description 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "lldp enable",
    "lldp system-description test-lldp",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include lldp", [
    "lldp enable",
    "lldp system-description test-lldp",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no lldp system-description",
    "lldp disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
