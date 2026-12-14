import {
  LinkConstraint,
  PacketBuilder,
  Port,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

jest.setTimeout(1000 * 60 * 10);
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
test("配置静态VPWS", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.1/24",
    "exit",
    `interface ${Port.D}`,
    "mpls-l2-circuit t2 ethernet",
    "exit",
    "interface loopback0",
    "ip address 192.168.10.10/32",
    "exit",
    "mpls ftn-entry 192.168.11.0/24 111 8.8.8.2",
    "mpls l2-circuit t2 201 192.168.11.10 raw manual",
    "mpls l2-circuit-fib-entry t2 44 33",
    "mpls ilm-entry pop 222",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.2/24",
    "exit",
    `interface ${Port.D}`,
    "mpls-l2-circuit t2 ethernet",
    "exit",
    "interface loopback0",
    "ip address 192.168.11.10/32",
    "exit",
    "mpls ftn-entry 192.168.10.0/24 222 8.8.8.1",
    "mpls l2-circuit t2 201 192.168.10.10 raw manual",
    "mpls l2-circuit-fib-entry t2 33 44",
    "mpls ilm-entry pop 111",
    "end",
  ]);
  testHelper.ReadyCheckDutB(
    "show mpls l2-circuit",
    new RegExp("t2.*?201"),
    30_000,
  );
  testHelper.ReadyCheckDutB(
    "show mpls vc-table",
    new RegExp("201.*?33\/44"),
    30_000,
  );
  testHelper.ReadyCheckDutA(
    "show mpls vc-table",
    new RegExp("201.*?Active"),
    30_000,
  );

  testHelper.startCapture(StreamPort.B);

  testHelper.addPktSender({
    packet: new PacketBuilder()
      .setEthernet({ dst: "1.1.1", src: "2.2.2" })
      .setIPv4({ dst: "1.1.1.1", src: "2.2.2.2" }),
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
      .setEthernet({ dst: "1.1.1", src: "2.2.2" })
      .setIPv4({ dst: "1.1.1.1", src: "2.2.2.2" }),
    port: StreamPort.B,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit t2",
    "exit",
    "no interface loopback0",
    "no mpls ftn-entry 192.168.11.0/24 8.8.8.2",
    "no mpls l2-circuit-fib-entry t2",
    "no mpls l2-circuit t2",
    "no mpls ilm-entry 222",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit t2",
    "exit",
    "no interface loopback0",
    "no mpls l2-circuit-fib-entry t2",
    "no mpls l2-circuit t2",
    "no mpls ftn-entry 192.168.10.0/24 8.8.8.1",
    "no mpls ilm-entry 111",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
