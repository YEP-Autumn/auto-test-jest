/**
 * 拓扑后端资源。
 *
 * 封装 TopoApi 的登录、按名称重建拓扑和删除拓扑，不参与 DUT 连接或动作执行。
 */
import { TopoApi } from "../../adapters/topology/api";
import { TopoLinks } from "../../domain/topology/model";

export class TopologyResource {
  private topoId?: number;

  constructor(private readonly api: TopoApi = new TopoApi()) {}

  /** 登录拓扑后端 */
  async login(): Promise<void> {
    await this.api.login();
  }

  /** 当前拓扑 id；未创建时为 undefined */
  get id(): number | undefined {
    return this.topoId;
  }

  /**
   * 按名称重建并启用拓扑：删除同名旧拓扑，创建新拓扑后批量下发链路。
   *
   * 与旧实现保持一致：拓扑名称来自 Config.defaultTopoName。
   */
  async ensure(topo: TopoLinks, name: string): Promise<void> {
    const topologies = (await this.api.list()) as {
      id: number;
      name: string;
      links: unknown[];
    }[];
    const existing = topologies.find((item) => item.name === name);
    if (existing) {
      await this.api.delete(existing.id);
    }

    const res = await this.api.create(name);
    this.topoId = res.id;

    const links = topo.links.map((link) => ({
      src_device: link.in_port.device,
      src_port_index: link.in_port.if_index,
      dst_device: link.out_port.device,
      dst_port_index: link.out_port.if_index,
      is_two_way: true,
    }));
    await this.api.bulkAddLinks(this.topoId, links);
    await this.api.enable(this.topoId);
  }

  /** 删除当前拓扑；幂等，重复调用不会重复删除。 */
  async remove(): Promise<void> {
    const id = this.topoId;
    this.topoId = undefined;
    if (id !== undefined) {
      await this.api.delete(id);
    }
  }
}
