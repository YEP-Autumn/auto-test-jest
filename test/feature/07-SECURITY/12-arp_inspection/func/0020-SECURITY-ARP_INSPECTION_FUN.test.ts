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

test("ARP Inspection 接口默认状态为 untrusted", async () => {
  testHelper.ExecRetMatchDutA("show ip arp inspection interface", [
    "Interface       Trust State",
    new RegExp(`${Port.A}\\s+untrusted`),
  ]);
  testHelper.ExecRetMatchDutA("show ip arp inspection", [
    "No VLAN enabled ARP Inspection on switch",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
