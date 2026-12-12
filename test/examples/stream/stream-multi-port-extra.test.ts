/**
 * 反向端口扩展：更多 B->A 场景，验证发送/接收逻辑端口可自由组合。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import { LinkConstraint, PacketBuilder, StreamPort, TestHelper } from "@/utils";
import {
  burst,
  ipv4UdpPacket,
  MAC,
  runForward,
  step,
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

test("StreamPort.B 发送 50 个报文，StreamPort.A 收到 50 个", async () => {
  const result = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.201" }),
    expected: ipv4UdpPacket({ src: "198.51.100.201" }),
    expectedCount: 50,
    transmit: step(50),
  });
  expect(result).toBeTruthy();
});

test("StreamPort.B 发送 10 个 IPv6 报文，StreamPort.A 收到 10 个", async () => {
  const packet = new PacketBuilder()
    .setEthernet({ ...MAC, type: 0x86dd })
    .setIPv6({ src: "2001:db8::201", dst: "2001:db8::202", hlim: 64 });

  const result = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet,
    expected: new PacketBuilder().setIPv6({
      src: "2001:db8::201",
      dst: "2001:db8::202",
    }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(result).toBeTruthy();
});

test("先 A->B 10 个，再 B->A 20 个，两个方向数量正确", async () => {
  const forward = await runForward(testHelper, {
    sendPort: StreamPort.A,
    capturePort: StreamPort.B,
    packet: ipv4UdpPacket({ src: "198.51.100.211" }),
    expected: ipv4UdpPacket({ src: "198.51.100.211" }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(forward).toBeTruthy();

  const reverse = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.212" }),
    expected: ipv4UdpPacket({ src: "198.51.100.212" }),
    expectedCount: 20,
    transmit: step(20),
  });
  expect(reverse).toBeTruthy();
});

test("StreamPort.B 突发发送 100 个报文，StreamPort.A 收到 100 个", async () => {
  const result = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.221" }),
    expected: ipv4UdpPacket({ src: "198.51.100.221" }),
    expectedCount: 100,
    transmit: burst({ count: 100 }),
  });
  expect(result).toBeTruthy();
});
