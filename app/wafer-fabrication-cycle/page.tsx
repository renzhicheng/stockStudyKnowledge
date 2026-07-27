import type { Metadata } from "next";
import cycleDocument from "../../content/wafer-fabrication-cycle.md?raw";
import { parseWaferFabricationCycleDocument } from "../../content/wafer-fabrication-cycle-content.mjs";

const content = parseWaferFabricationCycleDocument(
  cycleDocument,
  "content/wafer-fabrication-cycle.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh}｜简化总览`,
  description: content.definition,
};

export default function WaferFabricationCycleOverview() {
  return (
    <main className="cycle-page">
      <header className="cycle-header">
        <div className="cycle-title">
          <p className="eyebrow">
            KNOWLEDGE OVERVIEW <span aria-hidden="true">/</span> 06 晶圆制造
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="cycle-definition">{content.definition}</p>
        </div>

        <div className="cycle-meta">
          <div className="location-chip">
            <span>所属位置</span>
            <strong>{content.location.label}</strong>
          </div>
          <div
            className="review-status"
            aria-label={`内容状态：${content.status.label}，知识${content.status.reviewLabel}`}
          >
            <span className="status-dot" aria-hidden="true" />
            <span>
              <strong>{content.status.label}</strong>
              {`知识${content.status.reviewLabel}`}
            </span>
          </div>
        </div>
      </header>

      <section className="cycle-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section className="cycle-overview" aria-labelledby="cycle-title">
        <div className="cycle-section-heading">
          <div>
            <p className="section-kicker">SIX NODES / ONE REPEATING LOOP</p>
            <h2 id="cycle-title">{content.cycleTitle}</h2>
          </div>
          <p>{content.cycleSummary}</p>
        </div>

        <ol className="cycle-stage-list">
          {content.stages.map((stage, stageIndex) => (
            <li data-cycle-stage={stage.kind} key={stage.id}>
              <article
                className={`cycle-stage cycle-stage-${stage.nodeType}`}
                data-node-type={stage.nodeType}
              >
                <div className="cycle-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>

                {stage.nodeType === "linked" && stage.target ? (
                  <div className="cycle-stage-action">
                    <a href={stage.target}>
                      <span>{stage.linkLabel}</span>
                      <b aria-hidden="true">→</b>
                    </a>
                    {stage.linkNote ? <p>{stage.linkNote}</p> : null}
                  </div>
                ) : null}

                {stage.nodeType === "branch" && stage.branches ? (
                  <div
                    className="cycle-branch-zone"
                    data-branch-presentation={stage.presentation}
                  >
                    <span>
                      {stage.branchLabel}
                      <b aria-hidden="true">↙　↘</b>
                    </span>
                    <div className="cycle-branch-grid">
                      {stage.branches.map((branch) => (
                        <a
                          data-cycle-branch={branch.kind}
                          href={branch.target}
                          key={branch.kind}
                        >
                          <small>{branch.title}</small>
                          <strong>{branch.description}</strong>
                          <span>
                            {branch.linkLabel} <b aria-hidden="true">→</b>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}

                {stage.nodeType === "static" ? (
                  <span className="cycle-static-note">{stage.staticNote}</span>
                ) : null}
              </article>

              {stageIndex < content.connectors.length ? (
                <div className="cycle-connector">
                  <span>{content.connectors[stageIndex]}</span>
                  <b aria-hidden="true">↓</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <div
          aria-label={content.loop.ariaLabel}
          className="cycle-return"
          data-cycle-loop={`${content.loop.from}-to-${content.loop.to}`}
        >
          <b aria-hidden="true">↶</b>
          <strong>LOOP / RETURN</strong>
          <p>{content.loop.label}</p>
        </div>

        <aside className="cycle-boundary" aria-label="简化边界">
          <strong>简化边界</strong>
          <ul>
            {content.boundaryNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="source-section" aria-labelledby="cycle-source-title">
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="cycle-source-title">本页知识依据</h2>
          </div>
          <p>权威机构技术说明 · 每项标注访问日期</p>
        </div>

        <div className="source-grid">
          {content.sources.map((source) => (
            <a
              className="source-card"
              href={source.url}
              key={source.url}
              rel="noreferrer"
              target="_blank"
            >
              <span>{source.organization}</span>
              <strong>{source.title}</strong>
              <p>{source.supports}</p>
              <small>{`访问日期：${source.accessedAt} ↗`}</small>
            </a>
          ))}
        </div>
      </section>

      <footer className="lithography-note">
        <span>知识状态</span>
        <p>
          {`${content.status.label} / ${content.status.reviewLabel}，仅用于验证当前知识样例与静态关系表达。`}
        </p>
        <small>{`当前切片：${content.title.zh}`}</small>
      </footer>
    </main>
  );
}
