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

test("RIPng 删除进程后运行配置不再包含 router ipv6 rip", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 rip",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no router ipv6 rip",
    "no ipv6 enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include router ipv6 rip",
    "router ipv6 rip",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
