import type { Metadata } from "next";
import cleanupDocument from "../../content/resist-removal-cleaning.md?raw";
import { parseResistRemovalCleaningDocument } from "../../content/resist-removal-cleaning-content.mjs";

const content = parseResistRemovalCleaningDocument(
  cleanupDocument,
  "content/resist-removal-cleaning.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

export default function ResistRemovalCleaningOverview() {
  return (
    <main className="cleanup-page">
      <header className="cleanup-header">
        <div className="cleanup-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> 刻蚀之后
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="cleanup-definition">{content.definition}</p>
        </div>

        <div className="cleanup-meta">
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

      <section className="cleanup-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="cleanup-mapping"
        aria-labelledby="cleanup-mapping-title"
      >
        <div className="cleanup-section-heading">
          <div>
            <p className="section-kicker">ONE PATTERN / FOUR STATES</p>
            <h2 id="cleanup-mapping-title">{content.mappingTitle}</h2>
          </div>
          <p>{content.mappingSummary}</p>
        </div>

        <div className="cleanup-position-header" aria-hidden="true">
          <strong>{content.positionAxisLabel}</strong>
          <div>
            {content.positionLabels.map((position) => (
              <span key={position}>{position}</span>
            ))}
          </div>
        </div>

        <ol className="cleanup-stage-list">
          {content.stages.map((stage, stageIndex) => (
            <li data-cleanup-stage={stage.kind} key={stage.id}>
              <article className="cleanup-stage">
                <div className="cleanup-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>

                <div
                  className={`cleanup-position-grid cleanup-${stage.kind}`}
                  role="img"
                  aria-label={stage.ariaLabel}
                >
                  {content.positionLabels.map((position, index) => {
                    const resistState = stage.resistStates[index];
                    const residueState = stage.residueStates[index];
                    const materialState = stage.materialStates[index];

                    return (
                      <span
                        className={`cleanup-position is-${materialState}`}
                        data-material-state={materialState}
                        data-position={position}
                        data-residue-state={residueState}
                        data-resist-state={resistState}
                        key={`${stage.id}-${position}`}
                      >
                        <b>{position}</b>
                        <i className={`cleanup-resist is-${resistState}`}>
                          <small>{content.layerLabels.resist}</small>
                          <em>{content.stateLabels[resistState]}</em>
                        </i>
                        <i className={`cleanup-residue is-${residueState}`}>
                          <small>{content.layerLabels.residue}</small>
                          <em>{content.stateLabels[residueState]}</em>
                        </i>
                        <i className={`cleanup-material is-${materialState}`}>
                          <small>{content.layerLabels.material}</small>
                          <em>{content.stateLabels[materialState]}</em>
                        </i>
                      </span>
                    );
                  })}
                </div>
              </article>

              {stageIndex < content.connectors.length ? (
                <div className="cleanup-connector">
                  <span>{content.connectors[stageIndex]}</span>
                  <b aria-hidden="true">↓</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <aside className="cleanup-boundary">
          <strong>{content.roleBoundary.title}</strong>
          <p>{content.roleBoundary.description}</p>
        </aside>
      </section>

      <section
        className="source-section"
        aria-labelledby="cleanup-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="cleanup-source-title">本页知识依据</h2>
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
