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

/**
 * OSPF LFA tie-break 命令能力探测与配置校验（不依赖拓扑与邻居）：
 *   1. 用代表命令探测 `fast-reroute per-prefix tie-break` 是否被设备接受；
 *   2. 逐项配置 7 种 tie-break 类型并校验 running-config；
 *   3. 配置 4 种 required 形式，覆盖 required 关键字；
 *   4. 校验 index 1、254、20、255 的写入行为，index 30 为默认值不显示在
 *      running-config，校验 index 0、256 的拒绝行为；
 *   5. 验证逐项删除和整体删除，检查 running-config 无残留。
 *
 * 设备异常时（守护进程崩溃）立即退出并返回失败，避免影响后续用例。
 */
test("OSPF LFA tie-break 命令在支持时可按类型和 index 配置，不支持时被明确拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut) => {
    const rejected = (text: string) =>
      text.includes("Unrecognized command") ||
      text.includes("Invalid input detected");
    const daemonDown = (text: string) =>
      text.includes("Protocol daemon is not running") ||
      text.includes("Cannot get reply from protocol daemon");
    const tieBreakConfig = () =>
      dut.safeExec("show running-config | include tie-break");
    const leaveConfig = async () => {
      await dut.safeExec("exit");
      await dut.safeExec("end");
    };
    const hasLine = (
      output: string,
      keyword: string,
      index: number,
      required = false,
    ) =>
      output
        .split("\n")
        .some(
          (line) =>
            line.includes(keyword) &&
            line.includes(String(index)) &&
            (!required || line.includes("required")),
        );
    const logFailure = async (message: string) => {
      console.log(`[tie-break] ${message}`);
      await leaveConfig();
      return false;
    };

    await dut.safeExec("configure terminal");
    await dut.safeExec("router ospf");
    await dut.safeExec("fast-reroute per-prefix enable");

    // 用代表命令判断能力，避免仅依赖帮助回显导致误判。
    const probe = await dut.safeExec(
      "fast-reroute per-prefix tie-break node-protecting index 10",
    );
    if (rejected(probe)) {
      const running = await tieBreakConfig();
      await dut.safeExec("no fast-reroute per-prefix enable");
      await leaveConfig();
      return !running.includes("tie-break");
    }
    if (daemonDown(probe)) {
      return logFailure(`探测命令触发守护进程异常：${probe.trim()}`);
    }
    await dut.safeExec("no fast-reroute per-prefix tie-break node-protecting");

    // 第一组：逐项配置 7 种类型，使用设备已确认可接受的 index。
    const entries: Array<{ type: string; keyword: string; index: number }> = [
      { type: "node-protecting", keyword: "node-protecting", index: 10 },
      { type: "downstream", keyword: "downstream", index: 10 },
      { type: "downstream-path", keyword: "downstream", index: 10 },
      { type: "primary-path", keyword: "primary-path", index: 10 },
      { type: "interface-disjoint", keyword: "interface-disjoint", index: 10 },
      {
        type: "broadcast-interface-disjoint",
        keyword: "broadcast-interface-disjoint",
        index: 10,
      },
      { type: "secondary-path", keyword: "secondary-path", index: 10 },
    ];
    for (const entry of entries) {
      const out = await dut.safeExec(
        `fast-reroute per-prefix tie-break ${entry.type} index ${entry.index}`,
      );
      if (daemonDown(out)) {
        return logFailure(
          `${entry.type} index ${entry.index} 触发守护进程异常`,
        );
      }
      const running = await tieBreakConfig();
      if (!hasLine(running, entry.keyword, entry.index)) {
        return logFailure(
          `${entry.type} index ${entry.index} 未写入 running-config：${out.trim()}`,
        );
      }
      await dut.safeExec(`no fast-reroute per-prefix tie-break ${entry.type}`);
      if ((await tieBreakConfig()).includes("tie-break")) {
        return logFailure(`${entry.type} 删除后 running-config 仍有残留`);
      }
    }

    // 第二组：4 种 required 形式。
    for (const type of [
      "node-protecting",
      "downstream",
      "downstream-path",
      "primary-path",
    ]) {
      const out = await dut.safeExec(
        `fast-reroute per-prefix tie-break ${type} required index 80`,
      );
      if (daemonDown(out)) {
        return logFailure(`${type} required index 80 触发守护进程异常`);
      }
      const running = await tieBreakConfig();
      const keyword = type === "downstream-path" ? "downstream" : type;
      if (!hasLine(running, keyword, 80, true)) {
        return logFailure(
          `${type} required index 80 未写入 running-config：${out.trim()}`,
        );
      }
      await dut.safeExec(`no fast-reroute per-prefix tie-break ${type}`);
    }

    // index 边界：1~255 应被接受，0 和 256 应被拒绝；index 30 为默认值，
    // 配置后 running-config 不显示属于正常行为。
    let boundaryOk = true;
    for (const index of [1, 254, 20, 30, 255]) {
      await dut.safeExec(
        "no fast-reroute per-prefix tie-break node-protecting",
      );
      const out = await dut.safeExec(
        `fast-reroute per-prefix tie-break node-protecting index ${index}`,
      );
      if (daemonDown(out)) {
        return logFailure(`index ${index} 触发守护进程异常`);
      }
      const stored = (await tieBreakConfig()).includes("node-protecting");
      const accepted = !rejected(out);
      console.log(
        `[tie-break] index ${index}: stored=${stored}; accepted=${accepted}; output=${JSON.stringify(out.trim())}`,
      );
      if (index === 30) {
        if (!accepted) boundaryOk = false;
      } else if (!accepted || !stored) {
        boundaryOk = false;
      }
      await dut.safeExec(
        "no fast-reroute per-prefix tie-break node-protecting",
      );
    }

    const invalidZero = await dut.safeExec(
      "fast-reroute per-prefix tie-break node-protecting index 0",
    );
    const invalidMax = await dut.safeExec(
      "fast-reroute per-prefix tie-break node-protecting index 256",
    );
    if (!rejected(invalidZero) || !rejected(invalidMax)) {
      console.log(
        `[tie-break] index 0/256 未按预期拒绝：zero=${JSON.stringify(invalidZero.trim())} max=${JSON.stringify(invalidMax.trim())}`,
      );
      boundaryOk = false;
    }

    // 验证不带类型的整体删除命令。
    await dut.safeExec(
      "fast-reroute per-prefix tie-break node-protecting index 10",
    );
    await dut.safeExec("no fast-reroute per-prefix tie-break");
    const running = await tieBreakConfig();

    await dut.safeExec("no fast-reroute per-prefix enable");
    await leaveConfig();

    return boundaryOk && !running.includes("tie-break");
  });

  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
