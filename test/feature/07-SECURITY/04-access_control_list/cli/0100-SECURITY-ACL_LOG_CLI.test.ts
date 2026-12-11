import { TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 20);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 * 功能用例：含 log 的 ACL 规则可配置，并能在 show running-config 中显示。
 * 若设备的 log 表项已被历史泄漏占满，则打印警告并跳过断言（重启后可复测）。
 */
test("含 log 的 ACL 规则可配置并能在 show running-config 显示", async () => {
  let full = false;
  let run = "";

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ip access-list ACL_LOG_FUNC");
    await dut.safeExec("ip access-list ACL_LOG_FUNC");
    const out = await dut.safeExec("10 permit tcp any any log");
    full = /acl log entry is full/i.test(out);
    await dut.safeExec("end");
    run = await dut.safeExec("show running-config");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ip access-list ACL_LOG_FUNC");
    await dut.safeExec("end");
    return true;
  });

  await testHelper.startTest();

  /**
   * 不能因为 log 表项已满就直接 return：那会让本用例零断言通过，
   * 无法区分“功能正常”和“设备被历史泄漏污染”。这里显式判失败，
   * 并给出可执行的恢复建议；清理泄漏后本用例应重新通过。
   */
  if (full) {
    throw new Error(
      "[ACL-LOG] 设备 log 表项已耗尽（历史泄漏），本用例无法验证 ACL log 配置；请重启设备或清理泄漏后复测。",
    );
  }
  expect(run).toContain("10 permit tcp any any log");
});

/**
 * 泄漏用例：反复「创建含 log 规则的 ACL -> 删除」，若资源正常释放则不会耗尽。
 *
 * Blocked：当前固件删除 ACL 后不释放 log 表项（上限 128），运行本用例会污染
 * 同一设备的 log 表，导致后续功能用例进入 full 分支。需要独立 DUT 才能执行，
 * 因此先 skip；修复固件或提供独立设备后改为普通 test。
 */
test.skip(
  "反复创建并删除含 log 规则的 ACL 不应耗尽 log 表项（当前固件会泄漏）",
  async () => {
    let capacity = 0;
    let failedAt = -1;

    testHelper.ExecCustomDutA(async (dut) => {
      for (let i = 1; i <= 140; i++) {
        const name = `ACL_LEAK_${i}`;
        await dut.safeExec("end");
        await dut.safeExec("configure terminal");
        await dut.safeExec(`ip access-list ${name}`);
        const out = await dut.safeExec("10 permit tcp any any log");
        await dut.safeExec("end");
        await dut.safeExec("configure terminal");
        await dut.safeExec(`no ip access-list ${name}`);
        await dut.safeExec("end");

        if (
          /acl log entry is full/i.test(out) ||
          /(?:^|\r?\n)\s*%\s/.test(out)
        ) {
          failedAt = i;
          console.error(
            `[ACL-LOG] 第 ${i} 次创建 log 规则失败：${out.trim().split("\n").slice(-1)[0]}`,
          );
          break;
        }
        capacity = i;
      }
      console.log(
        `[ACL-LOG] create+delete 成功次数(容量)=${capacity}，失败于第 ${failedAt} 次；` +
          `failedAt=-1 表示无泄漏。`,
      );
      return true;
    });

    await testHelper.startTest();

    expect(failedAt).toBe(-1);
  },
);
