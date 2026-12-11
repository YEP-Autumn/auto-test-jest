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

test("sFlow 支持 IPv6 agent 地址配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "sflow enable",
    "sflow agent ipv6 2001:db8::1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show sflow", [
    "Agent IPv6 address            : 2001:db8::1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no sflow agent ipv6",
    "no sflow enable",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show sflow", "2001:db8::1", true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
