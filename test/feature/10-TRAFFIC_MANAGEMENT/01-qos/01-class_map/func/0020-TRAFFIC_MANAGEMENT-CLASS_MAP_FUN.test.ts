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

test("QoS class-map 支持 COS 与 DSCP 同时匹配", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm5",
    "match cos 5",
    "match dscp ef",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show class-map cm5", [
    "CLASS-MAP-NAME: cm5",
    "match cos 5",
    "match dscp ef",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no class-map cm5", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
