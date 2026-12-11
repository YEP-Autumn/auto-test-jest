import { Port, TestHelper } from "@/utils";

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

test("PORT-XCONNECT 目的接口变更时旧目的接口被覆盖", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    `port-xconnect destination-interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    `port-xconnect destination-interface ${Port.B}`,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no port-xconnect destination-interface",
    `port-xconnect destination-interface ${Port.C}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    `port-xconnect destination-interface ${Port.C}`,
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    `port-xconnect destination-interface ${Port.B}`,
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no port-xconnect destination-interface",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
