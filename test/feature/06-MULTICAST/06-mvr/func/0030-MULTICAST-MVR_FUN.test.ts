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

test("MVR 使能并配置组后 show mvr 显示运行状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip multicast-routing",
    "ip igmp snooping",
    "mvr",
    "mvr group 239.1.1.1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mvr", [
    "MVR Running:",
    "MVR Max Multicast Groups: 2048",
    "MVR Current Multicast Groups: 1",
  ]);
  testHelper.ExecRetMatchDutA("show resource mvr", [
    "MVR",
    "MVR Entry",
    "MVR Member",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mvr group 239.1.1.1",
    "no mvr",
    "no ip igmp snooping",
    "ip multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
