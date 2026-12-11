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

test("IPFIX exporter 支持描述信息并显示默认导出参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipfix exporter expd",
    "description test-exp",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipfix exporter expd", [
    "Name                                : expd",
    "Description                         : test-exp",
    "IPFIX message destination Port      : 2055",
    "IPFIX data interval(s)              : 600",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipfix exporter expd",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
