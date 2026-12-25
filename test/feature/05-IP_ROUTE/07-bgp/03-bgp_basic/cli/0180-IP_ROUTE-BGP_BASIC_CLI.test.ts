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

test("执行 show ip bgp 后设备应返回对应查询回显", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface loopback99",
    "ip address 203.0.113.1/32",
    "exit",
    "router bgp 65001",
    "network 203.0.113.1/32",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ip bgp",
    new RegExp("203\\.0\\.113\\.1/32"),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no interface loopback99",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );
  testHelper.ExecRetMatchDutA("show running-config", ["loopback99"], true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
