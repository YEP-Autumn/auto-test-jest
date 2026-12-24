import { DutHandle, TestHelper } from "@/utils";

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

test("配置 21 字符的 peer-group TAG/WORD 时设备应拒绝且无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    const out0 = await dut.safeExec(
      "neighbor ppppppppppppppppppppp peer-group",
    );
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed|characters|greater than/.test(out0) &&
      !cfg.includes("p".repeat(21))
    );
  });
  testHelper.CleanConfigDutA([
    "configure terminal",

    "no router bgp 65001",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
