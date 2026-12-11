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

test("LDP 进程可创建并出现在运行配置中", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback0",
    "ip address 1.1.1.1/32",
    "exit",
    "router ldp",
    "router-id 1.1.1.1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include router", [
    "router ldp",
    "router-id 1.1.1.1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ldp",
    "interface loopback0",
    "no ip address",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
