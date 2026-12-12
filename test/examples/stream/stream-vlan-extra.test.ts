/**
 * VLAN 扩展场景：优先级 1~6、DEI、不同 QinQ 组合和 VLAN + IPv6。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import { LinkConstraint, PacketBuilder, TestHelper } from "@/utils";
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

test.each([1, 2, 3, 4, 5, 6])(
  "VLAN 100 优先级 %i 的报文可转发",
  async (prio) => {
    const result = await runForward(testHelper, {
      packet: vlanPacket({ vlan: 100, prio }),
      expected: vlanPacket({ vlan: 100, prio }),
      expectedCount: 1,
      transmit: step(1),
    });
    expect(result).toBeTruthy();
  },
);

test("VLAN 100 优先级 7、DEI=1 的报文可转发", async () => {
  const result = await runForward(testHelper, {
    packet: vlanPacket({ vlan: 100, prio: 7, dei: 1 }),
    expected: vlanPacket({ vlan: 100, prio: 7, dei: 1 }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("QinQ VLAN 10/20 可转发", async () => {
  const result = await runForward(testHelper, {
    packet: vlanPacket({ vlan: 10, innerVlan: 20 }),
    expected: vlanPacket({ vlan: 10, innerVlan: 20 }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("QinQ VLAN 4094/1 可转发", async () => {
  const result = await runForward(testHelper, {
    packet: vlanPacket({ vlan: 4094, innerVlan: 1 }),
    expected: vlanPacket({ vlan: 4094, innerVlan: 1 }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("VLAN 100 内承载 IPv6 报文可转发", async () => {
  const packet = new PacketBuilder()
    .setEthernet({ ...MAC, type: 0x8100 })
    .setVLAN({ vlan: 100, type: 0x86dd })
    .setIPv6({ src: "2001:db8::100", dst: "2001:db8::200", hlim: 64 });

  const result = await runForward(testHelper, {
    packet,
    expected: new PacketBuilder()
      .setEthernet({ type: 0x8100 })
      .setVLAN({ vlan: 100, type: 0x86dd })
      .setIPv6({ src: "2001:db8::100", dst: "2001:db8::200" }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});
