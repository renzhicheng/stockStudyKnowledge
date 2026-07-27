import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "一颗芯片的诞生｜十阶段顺序总览",
  description:
    "从需求定义到进入终端设备，用十个连续阶段理解一颗芯片如何诞生。",
};

const stages = [
  {
    number: "01",
    title: "为什么要设计这颗芯片",
    label: "需求与产品定义",
    description:
      "先明确使用场景、用户问题以及性能、功耗和成本目标，决定这颗芯片究竟要解决什么。",
  },
  {
    number: "02",
    title: "如何把需求变成电路",
    label: "架构与电路设计",
    description:
      "把产品目标拆成计算、存储、接口等功能模块，再用电路描述它们如何协同工作。",
  },
  {
    number: "03",
    title: "为什么需要验证",
    label: "设计验证",
    description:
      "在真正制造前反复检查功能、时序和边界情况，尽早发现代价高昂的设计错误。",
  },
  {
    number: "04",
    title: "如何形成芯片版图",
    label: "物理设计",
    description:
      "把逻辑电路落实为晶体管位置和金属连线，形成晶圆厂能够读取的制造图形。",
  },
  {
    number: "05",
    title: "晶圆从哪里来",
    label: "晶圆准备",
    description:
      "高纯度硅经过提纯、拉晶、切片和抛光，成为承载大量芯片裸片的平整圆形基底。",
  },
  {
    number: "06",
    title: "如何一层层制造晶体管和互连",
    label: "晶圆制造",
    description:
      "在晶圆上重复薄膜、光刻、刻蚀和掺杂等步骤，逐层构建晶体管与连接它们的金属网络。",
  },
  {
    number: "07",
    title: "为什么要测试晶圆",
    label: "晶圆测试",
    description:
      "切割之前先用探针检查每颗裸片，找出合格单元，避免把后续封装资源浪费在缺陷芯片上。",
  },
  {
    number: "08",
    title: "如何切割和封装",
    label: "切割与封装",
    description:
      "把合格裸片从晶圆上分离，装入保护结构并建立对外电气连接，让芯片能够被系统使用。",
  },
  {
    number: "09",
    title: "如何进行成品测试",
    label: "成品测试",
    description:
      "成品测试测量并记录封装器件的功能和性能是否符合当前测试要求，为后续判断提供依据；完整可靠性验证、出货批准和终端设备验证不在此步骤完成。",
  },
  {
    number: "10",
    title: "芯片如何进入终端设备",
    label: "系统集成",
    description:
      "芯片被装到电路板或模组中，与软件及其他器件协作，最终进入汽车、手机、服务器等设备。",
  },
] as const;

export default function ChipBirthOverview() {
  return (
    <main className="journey-page">
      <header className="journey-header">
        <div>
          <p className="eyebrow">
            SEMICONDUCTOR VISUAL ATLAS <span aria-hidden="true">/</span>{" "}
            十阶段顺序总览
          </p>
          <h1>
            一颗芯片的<span>诞生</span>
          </h1>
          <p className="journey-intro">
            从一个真实需求出发，沿着设计、制造、封测一路向下，
            看见芯片进入终端设备之前必须经过的十个连续阶段。
          </p>
        </div>

        <div className="review-status" aria-label="内容状态：概念原型，知识待审核">
          <span className="status-dot" aria-hidden="true" />
          <span>
            <strong>概念原型</strong>
            知识内容待审核
          </span>
        </div>
      </header>

      <section className="route-orientation" aria-label="路线阅读方向">
        <div className="route-endpoint route-start">
          <span>START / 路线起点</span>
          <strong>为什么需要一颗芯片</strong>
        </div>
        <div className="route-direction">
          <span>按照编号 01 → 10</span>
          <i aria-hidden="true" />
          <strong>
            前进方向 <b aria-hidden="true">↓</b>
          </strong>
        </div>
        <div className="route-endpoint route-finish">
          <span>FINISH / 路线终点</span>
          <strong>芯片进入终端设备</strong>
        </div>
      </section>

      <section className="journey-overview" aria-labelledby="journey-title">
        <div className="journey-section-heading">
          <div>
            <p className="section-kicker">10 STAGES / ONE CONTINUOUS ROUTE</p>
            <h2 id="journey-title">从想法到终端设备</h2>
          </div>
          <p>
            每一站回答一个初学者最需要先理解的问题
            <span aria-hidden="true"> · </span>沿连接箭头继续向下
          </p>
        </div>

        <ol className="journey-stages">
          {stages.map((stage, index) => (
            <li
              className={`journey-stage${index === 0 ? " is-start" : ""}${index === stages.length - 1 ? " is-finish" : ""}`}
              data-stage={stage.number}
              key={stage.number}
            >
              <article>
                <span className="stage-number" aria-label={`第${index + 1}阶段`}>
                  {stage.number}
                </span>
                <div className="stage-copy">
                  <span className="stage-label">
                    {index === 0
                      ? "路线起点 · "
                      : index === stages.length - 1
                        ? "路线终点 · "
                        : ""}
                    {stage.label}
                  </span>
                  <h3>{stage.title}</h3>
                  <p>{stage.description}</p>
                </div>
                {stage.number === "06" ? (
                  <div className="stage-topic">
                    <div className="stage-topic-links">
                      <a href="/lithography">
                        <span>知识样例</span>
                        光刻 30 秒理解 <b aria-hidden="true">→</b>
                      </a>
                      <a href="/wafer-fabrication-cycle">
                        <span>流程总览</span>
                        晶圆制造循环总览 <b aria-hidden="true">→</b>
                      </a>
                    </div>
                    <small aria-hidden="true">继续向下 ↓</small>
                  </div>
                ) : stage.number === "07" ? (
                  <div className="stage-topic stage-topic-single">
                    <div className="stage-topic-links">
                      <a href="/wafer-testing">
                        <span>知识样例</span>
                        晶圆测试 30 秒理解 <b aria-hidden="true">→</b>
                      </a>
                    </div>
                    <small aria-hidden="true">继续向下 ↓</small>
                  </div>
                ) : stage.number === "08" ? (
                  <div className="stage-topic stage-topic-single">
                    <div className="stage-topic-links">
                      <a href="/dicing-packaging">
                        <span>知识样例</span>
                        切割与封装 30 秒理解 <b aria-hidden="true">→</b>
                      </a>
                    </div>
                    <small aria-hidden="true">继续向下 ↓</small>
                  </div>
                ) : stage.number === "09" ? (
                  <div className="stage-topic stage-topic-single">
                    <div className="stage-topic-links">
                      <a href="/final-testing">
                        <span>知识样例</span>
                        成品测试 30 秒理解 <b aria-hidden="true">→</b>
                      </a>
                    </div>
                    <small aria-hidden="true">继续向下 ↓</small>
                  </div>
                ) : stage.number === "10" ? (
                  <div className="stage-topic stage-topic-single">
                    <div className="stage-topic-links">
                      <a href="/system-integration">
                        <span>路线终点</span>
                        芯片进入终端设备 30 秒理解{" "}
                        <b aria-hidden="true">→</b>
                      </a>
                    </div>
                    <small aria-hidden="true">抵达终点</small>
                  </div>
                ) : (
                  <span className="stage-progress" aria-hidden="true">
                    {index === stages.length - 1 ? "抵达终点" : "继续向下 ↓"}
                  </span>
                )}
              </article>
            </li>
          ))}
        </ol>
      </section>

      <footer className="journey-note">
        <span>阅读结论</span>
        <p>
          一颗芯片不是从晶圆厂才开始：需求、设计与验证决定它要成为什么，制造和封测把设计变成可进入系统的产品。
        </p>
        <small>内容状态：原型 / 待审核，不作为正式知识发布</small>
      </footer>
    </main>
  );
}
