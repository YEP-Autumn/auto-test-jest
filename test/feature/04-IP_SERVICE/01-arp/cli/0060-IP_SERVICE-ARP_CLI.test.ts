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

test("ARP as-layer-3 全局使能后运行配置可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "arp as-layer-3 enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include arp",
    "arp as-layer-3 enable",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no arp as-layer-3 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
