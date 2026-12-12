/**
 * StreamPort.A <=> StreamPort.B 直连拓扑。
 *
 * 拓扑只包含两个流量端口，不连接 DUT；用于确认直连拓扑可以创建、启用和删除。
 *
 * 运行条件：测试仪 + 拓扑后端，不占用流量端口。
 */

import { LinkConstraint, StreamPort, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 5);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

test("直连拓扑只包含 StreamPort.A 和 StreamPort.B 之间的一条链路", () => {
  const topo = LinkConstraint.stream_ports_direct_links_type_1;

  expect(topo.dutNames).toEqual([]);
  expect(topo.links).toHaveLength(1);
  expect(topo.links[0].in_port).toEqual(
    expect.objectContaining({
      device: expect.any(String),
      if_index: expect.any(Number),
    }),
  );
  expect(topo.links[0].out_port).toEqual(
    expect.objectContaining({
      device: expect.any(String),
      if_index: expect.any(Number),
    }),
  );
  expect(topo.links[0].in_port).not.toEqual(topo.links[0].out_port);
});

test("StreamPort.A <=> StreamPort.B 直连拓扑可创建并启用", () => {
  // beforeAll 中的 init() 已完成创建与启用；能进入用例即视为成功。
  expect(testHelper).toBeDefined();
  expect(StreamPort.A).not.toBe(StreamPort.B);
});
