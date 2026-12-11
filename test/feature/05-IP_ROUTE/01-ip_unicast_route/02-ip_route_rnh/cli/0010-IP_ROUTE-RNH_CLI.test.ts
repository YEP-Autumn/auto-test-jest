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

test("递归下一跳 host-route 参数写入运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip route 11.11.11.0/24 99.99.99.99 recursive-lookup host-route",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ip route",
    "ip route 11.11.11.0/24 99.99.99.99 recursive-lookup host-route",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip route 11.11.11.0/24 99.99.99.99",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
