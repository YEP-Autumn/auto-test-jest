/**
 * modifier 扩展：递减步长、较大步长、多字段同时修改、MAC 双字段修改。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import {
  LinkConstraint,
  ModifierField,
  ModifierMode,
  PacketBuilder,
  TestHelper,
} from "@/utils";
import {
  IP,
  MAC,
  ipv4UdpPacket,
  runForward,
  step,
  type ModifierParams,
} from "./support/stream-case";

jest.setTimeout(1000 * 60 * 30);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

function tcpPacket(): PacketBuilder {
  return new PacketBuilder()
    .setEthernet({ ...MAC, type: 0x0800 })
    .setIPv4({ src: IP.src, dst: IP.dst, proto: 6 })
    .setTCP({ sport: 1000, dport: 2000 });
}

test("IPv4 源地址递减 step=2，末值为 .82", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.100" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.82" }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Decrement,
        start_value: "198.51.100.100",
        step: 2,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("IPv4 目的地址递减 step=5，末值为 .155", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ dst: "203.0.113.200" }),
    expected: new PacketBuilder().setIPv4({ dst: "203.0.113.155" }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_DST,
        mode: ModifierMode.Decrement,
        start_value: "203.0.113.200",
        step: 5,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("IPv4 源地址递增 step=10，末值为 .91", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.1" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.91" }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "198.51.100.1",
        step: 10,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("IPv4 源地址递增 20 个报文，末值为 .20", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.1" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.20" }),
    expectedCount: 1,
    transmit: step(20),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "198.51.100.1",
        step: 1,
        count: 20,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("UDP 源端口递减 step=2，末值为 1982", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ sport: 2000 }),
    expected: new PacketBuilder().setUDP({ sport: 1982 }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.UDP_PORT_SRC,
        mode: ModifierMode.Decrement,
        start_value: "2000",
        step: 2,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("TCP 源端口递增 step=5，末值为 1045", async () => {
  const result = await runForward(testHelper, {
    packet: tcpPacket(),
    expected: new PacketBuilder().setTCP({ sport: 1045 }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.TCP_PORT_SRC,
        mode: ModifierMode.Increment,
        start_value: "1000",
        step: 5,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("TCP 源端口和目的端口同时递增，末值分别为 1009/2009", async () => {
  const modifiers: ModifierParams = [
    {
      modifier_field: ModifierField.TCP_PORT_SRC,
      mode: ModifierMode.Increment,
      start_value: "1000",
      step: 1,
      count: 10,
    },
    {
      modifier_field: ModifierField.TCP_PORT_DST,
      mode: ModifierMode.Increment,
      start_value: "2000",
      step: 1,
      count: 10,
    },
  ];

  const result = await runForward(testHelper, {
    packet: tcpPacket(),
    expected: new PacketBuilder().setTCP({ sport: 1009, dport: 2009 }),
    expectedCount: 1,
    transmit: step(10),
    modifiers,
  });
  expect(result).toBeTruthy();
});

test("Ethernet 源 MAC 和目的 MAC 同时递增，末值都正确", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: new PacketBuilder().setEthernet({
      src: "66:77:88:99:aa:c4",
      dst: "00:11:22:33:44:5e",
    }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.EthernetII_MAC_SRC,
        mode: ModifierMode.Increment,
        start_value: MAC.src,
        step: 1,
        count: 10,
      },
      {
        modifier_field: ModifierField.EthernetII_MAC_DST,
        mode: ModifierMode.Increment,
        start_value: MAC.dst,
        step: 1,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("IPv4 源地址递增 50 个报文，末值为 .50", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.1" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.50" }),
    expectedCount: 1,
    transmit: step(50),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "198.51.100.1",
        step: 1,
        count: 50,
      },
    ],
  });
  expect(result).toBeTruthy();
});
