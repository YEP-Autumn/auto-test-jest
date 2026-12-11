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

test("删除静态路由后路由表与运行配置同步移除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip route 10.93.0.0/24 10.10.10.2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ip route",
    "ip route 10.93.0.0/24 10.10.10.2",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip route 10.93.0.0/24 10.10.10.2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ip route",
    "ip route 10.93.0.0/24",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show ip route 10.93.0.0/24",
    "Network not in table",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
