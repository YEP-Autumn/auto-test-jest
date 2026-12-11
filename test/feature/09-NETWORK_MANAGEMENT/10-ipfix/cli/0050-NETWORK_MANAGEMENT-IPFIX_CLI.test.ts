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

test("IPFIX sampler 默认速率与采样模式可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipfix sampler smp2",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipfix sampler smp2", [
    "Name                             : smp2",
    "Rate                             : 100",
    "Sample mode                      : determinate",
    "Flow mode                        : all",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipfix sampler smp2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
