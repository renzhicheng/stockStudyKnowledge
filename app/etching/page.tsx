import type { Metadata } from "next";
import etchingDocument from "../../content/etching.md?raw";
import { parseEtchingDocument } from "../../content/etching-content.mjs";

const content = parseEtchingDocument(etchingDocument, "content/etching.md");

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

export default function EtchingOverview() {
  return (
    <main className="etching-page">
      <header className="etching-header">
        <div className="etching-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> 材料图形
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="etching-definition">{content.definition}</p>
        </div>

        <div className="etching-meta">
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

      <section className="etching-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="etching-mapping"
        aria-labelledby="etching-mapping-title"
      >
        <div className="etching-section-heading">
          <div>
            <p className="section-kicker">ONE CROSS-SECTION / FOUR LAYERS</p>
            <h2 id="etching-mapping-title">{content.mappingTitle}</h2>
          </div>
          <p>{content.mappingSummary}</p>
        </div>

        <div className="etching-position-header" aria-hidden="true">
          <strong>{content.positionAxisLabel}</strong>
          <div>
            {content.positionLabels.map((position) => (
              <span key={position}>{position}</span>
            ))}
          </div>
        </div>

        <ol className="etching-stage-list">
          {content.stages.map((stage, stageIndex) => (
            <li data-etching-stage={stage.kind} key={stage.id}>
              <article className="etching-stage">
                <div className="etching-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>

                <div
                  className={`etching-position-grid etching-${stage.kind}`}
                  role="img"
                  aria-label={stage.ariaLabel}
                >
                  {stage.states.map((state, index) => (
                    <span
                      className={`etching-position is-${state}`}
                      data-etching-state={state}
                      data-position={content.positionLabels[index]}
                      key={`${stage.id}-${content.positionLabels[index]}`}
                    >
                      <b>{content.positionLabels[index]}</b>
                      <em>{content.stateLabels[state]}</em>
                    </span>
                  ))}
                </div>
              </article>

              {stageIndex < content.connectors.length ? (
                <div className="etching-connector">
                  <span>{content.connectors[stageIndex]}</span>
                  <b aria-hidden="true">↓</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <aside className="etching-boundary">
          <strong>{content.roleBoundary.title}</strong>
          <p>{content.roleBoundary.description}</p>
        </aside>

        <a
          aria-label={content.nextStep.action}
          className="etching-next-link"
          href="/resist-removal-cleaning"
        >
          <span>{content.nextStep.label}</span>
          <div>
            <strong>{content.nextStep.title}</strong>
            <p>{content.nextStep.description}</p>
          </div>
          <b aria-hidden="true">→</b>
        </a>
      </section>

      <section
        className="source-section"
        aria-labelledby="etching-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="etching-source-title">本页知识依据</h2>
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
          {`${content.status.label} / ${content.status.reviewLabel}，仅用于验证当前知识样例与静态图解方式。`}
        </p>
        <small>{`当前切片：${content.title.zh} 30 秒理解`}</small>
      </footer>
    </main>
  );
}
