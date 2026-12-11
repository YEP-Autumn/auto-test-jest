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

test("同一前缀可配置多条等价静态路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip route 10.96.0.0/24 10.10.10.2",
    "ip route 10.96.0.0/24 10.10.10.3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include ip route", [
    "ip route 10.96.0.0/24 10.10.10.2",
    "ip route 10.96.0.0/24 10.10.10.3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip route 10.96.0.0/24 10.10.10.3",
    "no ip route 10.96.0.0/24 10.10.10.2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
