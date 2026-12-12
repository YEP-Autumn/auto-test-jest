/**
 * VLAN 标签收发与 exact_layer_types。
 *
 * 通过直连拓扑验证单层 VLAN、优先级、DEI、QinQ，以及 VLAN 层数严格匹配。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import { FieldType, LinkConstraint, PacketBuilder, TestHelper } from "@/utils";
import { IP, MAC, runForward, step } from "./support/stream-case";

jest.setTimeout(1000 * 60 * 30);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

function vlanPacket(options: {
  vlan: number;
  prio?: number;
  dei?: number;
  innerVlan?: number;
}): PacketBuilder {
  const packet = new PacketBuilder()
    .setEthernet({ ...MAC, type: 0x8100 })
    .setVLAN({
      vlan: options.vlan,
      prio: options.prio,
      dei: options.dei,
      type: options.innerVlan === undefined ? 0x0800 : 0x8100,
    });

  if (options.innerVlan !== undefined) {
    packet
      .setVLAN({ vlan: options.innerVlan, type: 0x0800 })
      .setIPv4({ src: IP.src, dst: IP.dst, proto: 17 })
      .setUDP({ sport: 1234, dport: 5678 });
  } else {
    packet
      .setIPv4({ src: IP.src, dst: IP.dst, proto: 17 })
      .setUDP({ sport: 1234, dport: 5678 });
  }

  return packet;
}

const vlanCases = [
  { name: "VLAN 1", vlan: 1 },
  { name: "VLAN 100", vlan: 100 },
  { name: "VLAN 4094", vlan: 4094 },
  { name: "VLAN 优先级 0", vlan: 100, prio: 0 },
  { name: "VLAN 优先级 7", vlan: 100, prio: 7 },
  { name: "VLAN DEI=0", vlan: 100, dei: 0 },
  { name: "VLAN DEI=1", vlan: 100, dei: 1 },
];

test.each(vlanCases)("$name：单层 VLAN 报文可转发", async (item) => {
  const packet = vlanPacket({
    vlan: item.vlan,
    prio: item.prio,
    dei: item.dei,
  });
  const result = await runForward(testHelper, {
    packet,
    expected: vlanPacket({
      vlan: item.vlan,
      prio: item.prio,
      dei: item.dei,
    }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("QinQ 双层 VLAN 100/200 可转发", async () => {
  const result = await runForward(testHelper, {
    packet: vlanPacket({ vlan: 100, innerVlan: 200 }),
    expected: vlanPacket({ vlan: 100, innerVlan: 200 }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("exact_layer_types=[VLAN] 时单层 VLAN 精确匹配 1 层", async () => {
  const packet = vlanPacket({ vlan: 100 });
  const result = await runForward(testHelper, {
    packet,
    expected: new PacketBuilder()
      .setEthernet({ ...MAC, type: 0x8100 })
      .setVLAN({ vlan: 100 }),
    expectedCount: 1,
    exactLayerTypes: [FieldType.VLAN],
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("exact_layer_types=[VLAN] 时 QinQ 精确匹配 2 层", async () => {
  const packet = vlanPacket({ vlan: 100, innerVlan: 200 });
  const result = await runForward(testHelper, {
    packet,
    expected: new PacketBuilder()
      .setEthernet({ ...MAC, type: 0x8100 })
      .setVLAN({ vlan: 100 })
      .setVLAN({ vlan: 200 }),
    expectedCount: 1,
    exactLayerTypes: [FieldType.VLAN],
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("VLAN 100 + TCP 字段可同时解析", async () => {
  const packet = new PacketBuilder()
    .setEthernet({ ...MAC, type: 0x8100 })
    .setVLAN({ vlan: 100, type: 0x0800 })
    .setIPv4({ src: IP.src, dst: IP.dst, proto: 6 })
    .setTCP({ sport: 12345, dport: 443 });
  const result = await runForward(testHelper, {
    packet,
    expected: new PacketBuilder()
      .setVLAN({ vlan: 100 })
      .setTCP({ sport: 12345, dport: 443 }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("VLAN 100 发送 20 个报文时全部收到", async () => {
  const result = await runForward(testHelper, {
    packet: vlanPacket({ vlan: 100 }),
    expected: vlanPacket({ vlan: 100 }),
    expectedCount: 20,
    transmit: step(20),
  });
  expect(result).toBeTruthy();
});
