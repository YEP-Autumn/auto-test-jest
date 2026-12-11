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

test("IPFIX exporter 显示端口、TTL、数据与模板周期", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipfix exporter exp2",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipfix exporter exp2", [
    "Name                                : exp2",
    "IPFIX message protocol              : UDP",
    "IPFIX message destination Port      : 2055",
    "IPFIX message TTL value             : 255",
    "IPFIX data interval(s)              : 600",
    "IPFIX template interval(s)          : 1800",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipfix exporter exp2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
