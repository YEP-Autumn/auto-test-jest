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

test("配置静态 ARP 表项后可在运行配置中查询并删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "arp 10.1.1.2 0000.0000.0001",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include arp",
    "arp 10.1.1.2 0000.0000.0001",
  );

  testHelper.CleanConfigDutA(["configure terminal", "no arp 10.1.1.2", "end"]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include arp",
    "arp 10.1.1.2",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
