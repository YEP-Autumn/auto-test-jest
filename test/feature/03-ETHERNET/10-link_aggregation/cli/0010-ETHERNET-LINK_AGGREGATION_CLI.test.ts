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

test("LACP 系统优先级可配置并在系统 ID 中生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "lacp system-priority 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show lacp sys-id",
    new RegExp("System ID: 100,"),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include lacp",
    "lacp system-priority 100",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no lacp system-priority",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
