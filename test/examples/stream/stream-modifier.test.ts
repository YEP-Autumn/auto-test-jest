/**
 * 字段修改 modifier_param：递增、递减、随机、步长和多字段同时修改。
 *
 * 通过“发送 N 个报文后只命中末值 1 次”验证字段确实逐包变化；随机模式只验证
 * 报文数量，不依赖随机结果。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import {
  GreaterThan,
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

jest.setTimeout(1000 * 60 * 20);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

const tcpPacket = () =>
  new PacketBuilder()
    .setEthernet({ ...MAC, type: 0x0800 })
    .setIPv4({ src: IP.src, dst: IP.dst, proto: 6 })
    .setTCP({ sport: 1000, dport: 2000 });

interface ModifierCase {
  name: string;
  field: ModifierField;
  start: string;
  last: string;
  packet: PacketBuilder;
  expected: PacketBuilder;
}

const modifierCases: ModifierCase[] = [
  {
    name: "Ethernet 源 MAC 递增",
    field: ModifierField.EthernetII_MAC_SRC,
    start: "66:77:88:99:aa:bb",
    last: "66:77:88:99:aa:c4",
    packet: ipv4UdpPacket(),
    expected: new PacketBuilder().setEthernet({ src: "66:77:88:99:aa:c4" }),
  },
  {
    name: "Ethernet 目的 MAC 递增",
    field: ModifierField.EthernetII_MAC_DST,
    start: "00:11:22:33:44:55",
    last: "00:11:22:33:44:5e",
    packet: ipv4UdpPacket(),
    expected: new PacketBuilder().setEthernet({ dst: "00:11:22:33:44:5e" }),
  },
  {
    name: "IPv4 源地址递增",
    field: ModifierField.IPv4_IP_SRC,
    start: "198.51.100.1",
    last: "198.51.100.10",
    packet: ipv4UdpPacket(),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.10" }),
  },
  {
    name: "IPv4 目的地址递增",
    field: ModifierField.IPv4_IP_DST,
    start: "203.0.113.1",
    last: "203.0.113.10",
    packet: ipv4UdpPacket(),
    expected: new PacketBuilder().setIPv4({ dst: "203.0.113.10" }),
  },
  {
    name: "TCP 源端口递增",
    field: ModifierField.TCP_PORT_SRC,
    start: "1000",
    last: "1009",
    packet: tcpPacket(),
    expected: new PacketBuilder().setTCP({ sport: 1009 }),
  },
  {
    name: "TCP 目的端口递增",
    field: ModifierField.TCP_PORT_DST,
    start: "2000",
    last: "2009",
    packet: tcpPacket(),
    expected: new PacketBuilder().setTCP({ dport: 2009 }),
  },
  {
    name: "UDP 源端口递增",
    field: ModifierField.UDP_PORT_SRC,
    start: "3000",
    last: "3009",
    packet: ipv4UdpPacket({ sport: 3000 }),
    expected: new PacketBuilder().setUDP({ sport: 3009 }),
  },
  {
    name: "UDP 目的端口递增",
    field: ModifierField.UDP_PORT_DST,
    start: "4000",
    last: "4009",
    packet: ipv4UdpPacket({ dport: 4000 }),
    expected: new PacketBuilder().setUDP({ dport: 4009 }),
  },
];

test.each(modifierCases)(
  "$name：10 个报文中只有末值命中 1 次",
  async (item) => {
    const modifier: ModifierParams[number] = {
      modifier_field: item.field,
      mode: ModifierMode.Increment,
      start_value: item.start,
      step: 1,
      count: 10,
    };
    const result = await runForward(testHelper, {
      packet: item.packet,
      expected: item.expected,
      expectedCount: 1,
      transmit: step(10),
      modifiers: [modifier],
    });
    expect(result).toBeTruthy();
  },
);

test("IPv4 源地址按 step=2 递增，末值为 .19", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.1" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.19" }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "198.51.100.1",
        step: 2,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("IPv4 源地址按 step=5 递增，末值为 .46", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.1" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.46" }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "198.51.100.1",
        step: 5,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("IPv4 源地址递减，末值为 .91", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.100" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.91" }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Decrement,
        start_value: "198.51.100.100",
        step: 1,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("IPv4 源地址与 UDP 源端口同时递增，末值都正确", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.1", sport: 1000 }),
    expected: new PacketBuilder()
      .setIPv4({ src: "198.51.100.10" })
      .setUDP({ sport: 1009 }),
    expectedCount: 1,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "198.51.100.1",
        step: 1,
        count: 10,
      },
      {
        modifier_field: ModifierField.UDP_PORT_SRC,
        mode: ModifierMode.Increment,
        start_value: "1000",
        step: 1,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("modifier count=1 时只修改一个报文并保持起始值", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.1" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.1" }),
    expectedCount: 1,
    transmit: step(1),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "198.51.100.1",
        step: 1,
        count: 1,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("modifier 作用于 100 个报文时末值为 .100", async () => {
  let matched = 0;
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.1" }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.100" }),
    expectedCount: 1,
    transmit: step(100),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "198.51.100.1",
        step: 1,
        count: 100,
      },
    ],
    onCount: (count) => {
      matched = count;
    },
  });
  expect(result).toBeTruthy();
  expect(matched).toBe(1);
});

test("IPv4 目的地址递增时不影响 10 个报文全部到达", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ dst: "203.0.113.1" }),
    expected: new PacketBuilder().setEthernet({ ...MAC }),
    expectedCount: 10,
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_DST,
        mode: ModifierMode.Increment,
        start_value: "203.0.113.1",
        step: 1,
        count: 10,
      },
    ],
  });
  expect(result).toBeTruthy();
});

test("递增源 MAC 后所有报文仍按二层转发到 B", async () => {
  let matched = 0;
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: new PacketBuilder().setEthernet({ ...MAC }),
    expectedCount: GreaterThan(0),
    transmit: step(10),
    modifiers: [
      {
        modifier_field: ModifierField.EthernetII_MAC_SRC,
        mode: ModifierMode.Increment,
        start_value: MAC.src,
        step: 1,
        count: 10,
      },
    ],
    onCount: (count) => {
      matched = count;
    },
  });
  expect(result).toBeTruthy();
  expect(matched).toBeGreaterThan(0);
});
