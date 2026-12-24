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

test("黑洞 MAC 可配置并可在运行配置中查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mac-address-table 0022.3344.5566 discard",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include mac-address-table",
    "mac-address-table 0022.3344.5566 discard",
  );
  testHelper.ExecRetMatchDutA("show mac address-table", "Mac Address Table");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mac-address-table 0022.3344.5566 discard",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
