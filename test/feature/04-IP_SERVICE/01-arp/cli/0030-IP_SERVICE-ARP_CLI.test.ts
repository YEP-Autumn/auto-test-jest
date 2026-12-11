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

test("静态 ARP 表项在 show ip arp 中显示为 S 类型", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "arp 10.31.7.19 0800.0900.1834",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip arp", [
    "10.31.7.19",
    "0800.0900.1834",
    "S",
  ]);
  testHelper.ExecRetMatchDutA("show ip arp summary", [new RegExp("Static:1")]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no arp 10.31.7.19",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip arp summary", [new RegExp("Static:0")]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
