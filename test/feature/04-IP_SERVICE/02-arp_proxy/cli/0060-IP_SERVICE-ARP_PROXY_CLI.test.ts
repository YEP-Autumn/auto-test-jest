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

test("全局免费 ARP 学习开关可关闭并重新使能", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no gratuitous-arp-learning enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ip arp summary",
    "Gratuitous ARP learning is disabled",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "gratuitous-arp-learning enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ip arp summary",
    "Gratuitous ARP learning is enabled",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
