import { TestHelper } from "@/utils";

import { aclRuleCases } from "./acl-rule-cases";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeEach(async () => {
  testHelper = await new TestHelper().init();
});

afterEach(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 * ACL CLI 满参数 rule 矩阵：
 * IPv4/IPv4 basic/MAC/MAC basic/MPLS/MPLS extend/ARP/control-plane/UDF 共 9 类。
 *
 * 原实现是 0010-0090 九个复制脚本；这里用 test.each + 统一 fixture，
 * 每个 case 只保留自己的配置、期望回显与清理命令。
 */
// MPLS ACL 命令仅在 mpls profile 下验证；default/ipv6 等 profile 过滤掉这两条 case。
const profile = (globalThis as { PROFILE?: string }).PROFILE;
const activeCases = aclRuleCases.filter(
  (item) => !item.title.startsWith("MPLS ACL") || profile === "mpls",
);

test.each(activeCases)(
  "$title",
  async ({ config, expected, notMatch, cleanup }) => {
    testHelper.ExecConfigDutA(config);
    testHelper.ExecRetMatchDutA("show running-config", expected, notMatch);
    testHelper.CleanConfigDutA(cleanup);

    await testHelper.startTest();
    expect(testHelper.result()).toBeTruthy();
  },
);
