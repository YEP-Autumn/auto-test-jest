import {
  LinkConstraint,
  PacketBuilder,
  Port,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

jest.setTimeout(1000 * 60 * 10);

const STP_BPDU = Buffer.from(
  "0000000000800000112233445500000000800000112233446680010000140002000f00",
  "hex",
);
/** Dot3 len=60（LLC 3 + payload 57）：BPDU 35 字节 + 22 字节零填充 */
const STP_BPDU_PADDED = Buffer.concat([STP_BPDU, Buffer.alloc(22)]);
let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                          +--------+                   +--------+
 *                          |        |--PortA <=> PortA--|        |
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *                          |        |--PortC <=> PortC--|        |
 *                          +--------+                   +--------+
 *
 */
test("支持在agg接口配置BPDU AC", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.B}`,
    "static-channel-group 1",
    "exit",
    `interface ${Port.D}`,
    "static-channel-group 1",
    "exit",
    "interface agg1",
    "mpls-vpls v1 bpdu-forward",
    "exit",
    "interface loopback0",
    "ip address 11.11.1.1/32",
    "exit",
    "mpls vpls v1 100",
    "vpls-peer 11.11.4.4 raw",
    "exit",
    "router rip",
    "network 11.11.0.0/16",
    "exit",
    "router ldp",
    "router-id 11.11.1.1",
    "targeted-peer 11.11.4.4",
    "transport-address 11.11.1.1",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.B}`,
    "static-channel-group 1",
    "exit",
    `interface ${Port.D}`,
    "static-channel-group 1",
    "exit",
    "interface agg1",
    "mpls-vpls v1 bpdu-forward",
    "exit",
    "interface loopback0",
    "ip address 11.11.4.4/32",
    "exit",
    "mpls vpls v1 100",
    "vpls-peer 11.11.1.1 raw",
    "exit",
    "router rip",
    "network 11.11.0.0/16",
    "exit",
    "router ldp",
    "router-id 11.11.4.4",
    "targeted-peer 11.11.1.1",
    "transport-address 11.11.4.4",
    "end",
  ]);

  testHelper.ReadyCheckDutB(
    "show ldp session",
    new RegExp("11.11.1.1.*?OPERATIONAL"),
    180 * 1000,
  );
  testHelper.ReadyCheckDutA(
    "show ldp session",
    new RegExp("11.11.4.4.*?OPERATIONAL"),
  );
  testHelper.ReadyCheckDutA(
    "show interface agg1",
    "Interface current state: UP",
    30_000,
  );
  testHelper.ReadyCheckDutB(
    "show interface agg1",
    "Interface current state: UP",
    30_000,
  );
  testHelper.ReadyCheckDutA(
    "show ldp vpls",
    new RegExp("100\\s+11\\.11\\.4\\.4\\s+Up"),
    180_000,
  );
  testHelper.ReadyCheckDutB(
    "show ldp vpls",
    new RegExp("100\\s+11\\.11\\.1\\.1\\s+Up"),
    180_000,
  );

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    packet: new PacketBuilder()
      .setDot3({
        dst: "01:80:c2:00:00:00",
        src: "00:02:00:02:00:02",
        len: 60,
      })
      .setLLC({ ctrl: 0x03, dsap: 0x42, ssap: 0x42 })
      .setRaw({ payload: STP_BPDU_PADDED }),
    port: StreamPort.A,
    transmit_param: {
      mode: TransmitMode.STEP,
      param: {
        step_count: 10,
      },
    },
  });

  testHelper.addPktChecker({
    expected_count: 10,
    packet: new PacketBuilder()
      .setDot3({
        dst: "01:80:c2:00:00:00",
        len: 60,
      })
      .setLLC({ ctrl: 0x03, dsap: 0x42, ssap: 0x42 }),
    port: StreamPort.B,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no static-channel-group",
    "exit",
    `interface ${Port.D}`,
    "no static-channel-group",
    "exit",
    "no interface loopback 0",
    "no mpls vpls v1",
    "no router rip",
    "no router ldp",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no static-channel-group",
    "exit",
    `interface ${Port.D}`,
    "no static-channel-group",
    "exit",
    "no interface loopback 0",
    "no mpls vpls v1",
    "no router rip",
    "no router ldp",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
