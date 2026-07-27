import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "半导体产业链一级总图｜原型",
  description:
    "用一张图理解半导体从基础支撑、芯片设计到终端应用的主流程，以及材料、设备等跨环节支撑关系。",
};

const mainFlow = [
  {
    step: "01",
    title: "基础支撑",
    subtitle: "产业共同底座",
    detail: "基础科学 · 人才 · 标准 · 科研",
  },
  {
    step: "02",
    title: "设计支撑",
    subtitle: "设计工具与复用能力",
    detail: "EDA · IP · 计算架构",
  },
  {
    step: "03",
    title: "芯片设计",
    subtitle: "把需求变成可制造版图",
    detail: "规格 · RTL · 验证 · 物理设计",
  },
  {
    step: "04",
    title: "晶圆制造",
    subtitle: "在晶圆上构建电路",
    detail: "光刻 · 薄膜 · 刻蚀 · 掺杂 · 互连",
    receivesSupport: true,
  },
  {
    step: "05",
    title: "封装与测试",
    subtitle: "保护、连接并验证芯片",
    detail: "切割 · 封装 · 测试 · 可靠性",
    receivesSupport: true,
  },
  {
    step: "06",
    title: "芯片产品",
    subtitle: "形成不同功能品类",
    detail: "逻辑 · 存储 · 模拟 · 功率 · 传感器",
  },
  {
    step: "07",
    title: "终端应用",
    subtitle: "进入真实产品与系统",
    detail: "消费 · 汽车 · 通信 · AI · 工业 · 能源",
  },
] as const;

const supportSystems = [
  {
    index: "S1",
    title: "半导体材料",
    detail: "硅片、光刻胶、电子特气、封装基板等",
    targets: ["晶圆制造", "封装与测试"],
  },
  {
    index: "S2",
    title: "半导体设备",
    detail: "制造、量测、检测、封装与测试设备等",
    targets: ["晶圆制造", "封装与测试"],
  },
  {
    index: "S3",
    title: "掩模 / 零部件 / 厂务",
    detail: "图形载体、设备关键部件与洁净厂务系统",
    targets: ["晶圆制造"],
  },
] as const;

export default function Home() {
  return (
    <main className="atlas-page">
      <header className="masthead">
        <div className="title-group">
          <p className="eyebrow">
            SEMICONDUCTOR VISUAL ATLAS <span aria-hidden="true">/</span>{" "}
            一级总览
          </p>
          <h1>
            一张图，看懂<span>半导体产业链</span>
          </h1>
        </div>

        <p className="intro">
          沿横向箭头读主流程；再看下方支撑层如何向上作用于制造与封测。
          它们是跨环节能力，不是主流程中的连续步骤。
        </p>

        <div className="review-status" aria-label="内容状态：概念原型，知识待审核">
          <span className="status-dot" aria-hidden="true" />
          <span>
            <strong>概念原型</strong>
            知识内容待审核
          </span>
        </div>
      </header>

      <section className="map-shell" aria-labelledby="map-title">
        <div className="map-header">
          <div>
            <p className="section-kicker">01 / OVERVIEW</p>
            <h2 id="map-title">半导体产业链一级总图</h2>
          </div>

          <div className="legend" aria-label="图例">
            <span className="legend-item">
              <i className="legend-main" aria-hidden="true" />
              <span>
                <strong>主流程</strong> 从左向右
              </span>
            </span>
            <span className="legend-item">
              <i className="legend-support" aria-hidden="true" />
              <span>
                <strong>支撑体系</strong> 向上作用
              </span>
            </span>
            <span className="legend-item">
              <i className="legend-target" aria-hidden="true">
                ↑
              </i>
              <span>
                <strong>支撑连接</strong> 箭头指向环节
              </span>
            </span>
          </div>
        </div>

        <div className="diagram" aria-label="半导体产业链流程和支撑关系图">
          <div className="lane-label main-lane-label">
            <span className="lane-mark">A</span>
            <span>
              <strong>产业主流程</strong>
              顺序关系 · 从左向右
            </span>
          </div>

          <ol className="main-flow">
            {mainFlow.map((node) => (
              <li
                className={`flow-node${node.receivesSupport ? " support-receiver" : ""}`}
                key={node.title}
              >
                <article>
                  <div className="node-meta">
                    <span>{node.step}</span>
                    {node.receivesSupport ? (
                      <em>↑ 接收支撑</em>
                    ) : (
                      <em>主流程</em>
                    )}
                  </div>
                  <h3>{node.title}</h3>
                  <p className="node-subtitle">{node.subtitle}</p>
                  <p className="node-detail">{node.detail}</p>
                </article>
              </li>
            ))}
          </ol>

          <div className="flow-caption" aria-hidden="true">
            <span>知识与工具</span>
            <i />
            <strong>制造与交付</strong>
            <i />
            <span>产品与场景</span>
          </div>

          <section className="support-zone" aria-labelledby="support-title">
            <div className="support-heading">
              <span className="lane-mark support-mark">B</span>
              <div>
                <h3 id="support-title">跨环节支撑体系</h3>
                <p>虚线区域 · 通过带文字的向上箭头连接所支撑环节</p>
              </div>
              <span className="support-direction">
                <b aria-hidden="true">↑</b>
                支撑作用方向
              </span>
            </div>

            <div className="support-grid">
              {supportSystems.map((system) => (
                <article className="support-card" key={system.title}>
                  <div className="support-copy">
                    <span>{system.index}</span>
                    <div>
                      <h4>{system.title}</h4>
                      <p>{system.detail}</p>
                    </div>
                  </div>
                  <div
                    className="support-targets"
                    aria-label={`${system.title}支撑${system.targets.join("和")}`}
                  >
                    <span className="target-prefix">作用于</span>
                    {system.targets.map((target) => (
                      <span className="target-chip" key={target}>
                        <b aria-hidden="true">↗</b> {target}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>

      <a className="journey-entry" href="/chip-birth">
        <span className="journey-entry-index">02</span>
        <span className="journey-entry-copy">
          <small>PROCESS JOURNEY / 顺序总览</small>
          <strong>一颗芯片的诞生</strong>
          <span>从需求定义到进入终端设备 · 连续看懂 10 个阶段</span>
        </span>
        <span className="journey-entry-action">
          进入十阶段总览 <b aria-hidden="true">→</b>
        </span>
      </a>

      <footer className="page-note">
        <span>阅读结论</span>
        <p>
          设计完成后，芯片进入晶圆制造与封装测试；材料、设备及厂务等能力持续为这些环节供给，而非只位于某个单一“上游”步骤。
        </p>
        <small>内容状态：原型 / 待审核，不作为正式知识发布</small>
      </footer>
    </main>
  );
}
