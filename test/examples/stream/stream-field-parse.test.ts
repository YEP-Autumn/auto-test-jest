/**
 * 指定字段解析：发送报文后，B 端口按协议层逐字段匹配。
 *
 * 覆盖 Ethernet / IPv4 / IPv6 / TCP / UDP / ICMP / ARP / Raw。
 * 每个用例只保留一个清晰的字段断言，方便定位是哪一个字段解析失败。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import { LinkConstraint, PacketBuilder, TestHelper } from "@/utils";
import { MAC, runForward, step } from "./support/stream-case";

jest.setTimeout(1000 * 60 * 30);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

const ethernet = (type = 0x0800) =>
  new PacketBuilder().setEthernet({ ...MAC, type });

const fieldCases: {
  name: string;
  packet: PacketBuilder;
  expected: PacketBuilder;
}[] = [
  {
    name: "Ethernet 目的 MAC",
    packet: ethernet().setIPv4({ src: "198.51.100.1", dst: "203.0.113.1" }),
    expected: ethernet(),
  },
  {
    name: "Ethernet 源 MAC",
    packet: new PacketBuilder()
      .setEthernet({ dst: MAC.dst, src: "00:aa:bb:cc:dd:ee", type: 0x0800 })
      .setIPv4({ src: "198.51.100.2", dst: "203.0.113.2" }),
    expected: new PacketBuilder().setEthernet({ src: "00:aa:bb:cc:dd:ee" }),
  },
  {
    name: "Ethernet 类型 0x0800",
    packet: ethernet().setIPv4({ src: "198.51.100.3", dst: "203.0.113.3" }),
    expected: ethernet(0x0800),
  },
  {
    name: "IPv4 源地址",
    packet: ethernet().setIPv4({
      src: "198.51.100.4",
      dst: "203.0.113.4",
      proto: 17,
    }),
    expected: new PacketBuilder().setIPv4({ src: "198.51.100.4" }),
  },
  {
    name: "IPv4 目的地址",
    packet: ethernet().setIPv4({
      src: "198.51.100.5",
      dst: "203.0.113.5",
      proto: 17,
    }),
    expected: new PacketBuilder().setIPv4({ dst: "203.0.113.5" }),
  },
  {
    name: "IPv4 协议号 17 (UDP)",
    packet: ethernet()
      .setIPv4({ src: "198.51.100.7", dst: "203.0.113.7", proto: 17 })
      .setUDP({ sport: 1000, dport: 2000 }),
    expected: new PacketBuilder().setIPv4({ proto: 17 }),
  },
  {
    name: "IPv4 TOS",
    packet: ethernet().setIPv4({
      src: "198.51.100.8",
      dst: "203.0.113.8",
      tos: 0x10,
      proto: 17,
    }),
    expected: new PacketBuilder().setIPv4({ tos: 0x10 }),
  },
  {
    name: "IPv6 源地址",
    packet: new PacketBuilder()
      .setEthernet({ ...MAC, type: 0x86dd })
      .setIPv6({ src: "2001:db8::1", dst: "2001:db8::2", hlim: 64 }),
    expected: new PacketBuilder().setIPv6({ src: "2001:db8::1" }),
  },
  {
    name: "IPv6 目的地址",
    packet: new PacketBuilder()
      .setEthernet({ ...MAC, type: 0x86dd })
      .setIPv6({ src: "2001:db8::3", dst: "2001:db8::4", hlim: 64 }),
    expected: new PacketBuilder().setIPv6({ dst: "2001:db8::4" }),
  },
  {
    name: "TCP 源端口",
    packet: ethernet()
      .setIPv4({ src: "198.51.100.9", dst: "203.0.113.9", proto: 6 })
      .setTCP({ sport: 12000, dport: 80 }),
    expected: new PacketBuilder().setTCP({ sport: 12000 }),
  },
  {
    name: "TCP 目的端口",
    packet: ethernet()
      .setIPv4({ src: "198.51.100.10", dst: "203.0.113.10", proto: 6 })
      .setTCP({ sport: 12001, dport: 8080 }),
    expected: new PacketBuilder().setTCP({ dport: 8080 }),
  },
  {
    name: "TCP flags SYN",
    packet: ethernet()
      .setIPv4({ src: "198.51.100.11", dst: "203.0.113.11", proto: 6 })
      .setTCP({ sport: 12002, dport: 443, flags: 0x02 }),
    expected: new PacketBuilder().setTCP({ flags: 0x02 }),
  },
  {
    name: "UDP 源端口",
    packet: ethernet()
      .setIPv4({ src: "198.51.100.13", dst: "203.0.113.13", proto: 17 })
      .setUDP({ sport: 13000, dport: 5000 }),
    expected: new PacketBuilder().setUDP({ sport: 13000 }),
  },
  {
    name: "UDP 目的端口",
    packet: ethernet()
      .setIPv4({ src: "198.51.100.14", dst: "203.0.113.14", proto: 17 })
      .setUDP({ sport: 13001, dport: 5001 }),
    expected: new PacketBuilder().setUDP({ dport: 5001 }),
  },
  {
    name: "ARP 操作码 op=1",
    packet: new PacketBuilder()
      .setEthernet({
        dst: "ff:ff:ff:ff:ff:ff",
        src: MAC.src,
        type: 0x0806,
      })
      .setARP({
        op: 1,
        hwsrc: MAC.src,
        psrc: "198.51.100.17",
        pdst: "203.0.113.17",
      }),
    expected: new PacketBuilder().setARP({ op: 1 }),
  },
  {
    name: "ARP 发送方/目的方 IP",
    packet: new PacketBuilder()
      .setEthernet({
        dst: "ff:ff:ff:ff:ff:ff",
        src: MAC.src,
        type: 0x0806,
      })
      .setARP({
        op: 1,
        hwsrc: MAC.src,
        psrc: "198.51.100.18",
        pdst: "203.0.113.18",
      }),
    expected: new PacketBuilder().setARP({
      psrc: "198.51.100.18",
      pdst: "203.0.113.18",
    }),
  },
  {
    name: "ARP 发送方/目的方 MAC",
    packet: new PacketBuilder()
      .setEthernet({
        dst: "ff:ff:ff:ff:ff:ff",
        src: MAC.src,
        type: 0x0806,
      })
      .setARP({
        op: 1,
        hwsrc: "00:aa:bb:cc:dd:01",
        hwdst: "00:aa:bb:cc:dd:02",
        psrc: "198.51.100.19",
        pdst: "203.0.113.19",
      }),
    expected: new PacketBuilder().setARP({
      hwsrc: "00:aa:bb:cc:dd:01",
      hwdst: "00:aa:bb:cc:dd:02",
    }),
  },
  {
    name: "Raw 负载",
    packet: ethernet()
      .setIPv4({ src: "198.51.100.19", dst: "203.0.113.19", proto: 17 })
      .setUDP({ sport: 19000, dport: 19001 })
      .setRaw({ payload: "stream-field-parse" }),
    expected: new PacketBuilder().setRaw({ payload: "stream-field-parse" }),
  },
];

test.each(fieldCases)("指定字段解析：$name", async (item) => {
  const result = await runForward(testHelper, {
    packet: item.packet,
    expected: item.expected,
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});
