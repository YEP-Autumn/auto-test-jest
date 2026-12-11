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

const bannerText =
  "Authorized access only for lab environment 0123456789 " +
  "abcdefghijklmnopqrstuvwxyz ABCDEFGHIJKLMNOPQRSTUVWXYZ end-of-banner";

test("MOTD banner 支持长文本并完整回显", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `banner motd # ${bannerText} #`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include Authorized", [
    "Authorized access only for lab environment 0123456789",
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ end-of-banner",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no banner motd", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
