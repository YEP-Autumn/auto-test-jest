/**
 * 基础收发包：A 发 10 个，B 收到 10 个。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import {
  LinkConstraint,
  PacketBuilder,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

test("StreamPort.A 发送 10 个 STEP 报文，StreamPort.B 收到 10 个", async () => {
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "00:11:22:33:44:55",
      src: "66:77:88:99:aa:bb",
      type: 0x0800,
    })
    .setIPv4({
      src: "198.51.100.10",
      dst: "203.0.113.20",
      proto: 17,
    })
    .setUDP({ sport: 1234, dport: 5678 });

  testHelper.startCapture(StreamPort.B);

  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });

  let matched = 0;
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:11:22:33:44:55",
        src: "66:77:88:99:aa:bb",
        type: 0x0800,
      })
      .setIPv4({
        src: "198.51.100.10",
        dst: "203.0.113.20",
          proto: 17,
      })
      .setUDP({ sport: 1234, dport: 5678 }),
    expected_count: 10,
    onCount: (count) => {
      matched = count;
    },
  });

  await testHelper.startTest();

  expect(matched).toBe(10);
  expect(testHelper.result()).toBeTruthy();
});
