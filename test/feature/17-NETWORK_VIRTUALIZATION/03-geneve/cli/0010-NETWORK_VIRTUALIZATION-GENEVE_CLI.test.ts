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

test("配置 GENEVE 远端 VTEP 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "overlay",
    "remote-vtep 40 ip-address 4.4.4.4 type geneve",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include remote-vtep",
    "remote-vtep 40 ip-address 4.4.4.4 type geneve",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no remote-vtep 40",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
