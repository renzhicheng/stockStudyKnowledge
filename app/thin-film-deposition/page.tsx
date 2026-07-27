import type { Metadata } from "next";
import depositionDocument from "../../content/thin-film-deposition.md?raw";
import { parseThinFilmDepositionDocument } from "../../content/thin-film-deposition-content.mjs";

const content = parseThinFilmDepositionDocument(
  depositionDocument,
  "content/thin-film-deposition.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

function DepositionDiagram({
  kind,
}: {
  kind: string;
}) {
  const showsIncoming = kind === "materialArrival";
  const showsFilm = kind === "thinLayer" || kind === "lithographyHandoff";
  const showsSelection = kind === "lithographyHandoff";

  return (
    <div className={`deposition-diagram deposition-${kind}`} aria-hidden="true">
      <div className="deposition-space">
        {showsSelection ? (
          <div className="deposition-selection">
            <span />
            <span />
            <span />
          </div>
        ) : null}
        {showsIncoming ? (
          <div className="deposition-particles">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        ) : null}
      </div>
      <div className={`deposition-film ${showsFilm ? "is-present" : ""}`}>
        <span>
          {showsFilm ? content.layerLabels.film : content.layerLabels.pending}
        </span>
      </div>
      <div className="deposition-wafer">
        <span>{content.layerLabels.wafer}</span>
      </div>
      <small>
        {showsIncoming
          ? content.layerLabels.incoming
          : showsSelection
            ? content.layerLabels.selection
            : showsFilm
              ? content.layerLabels.film
              : content.layerLabels.wafer}
      </small>
    </div>
  );
}

export default function ThinFilmDepositionOverview() {
  const conceptOrder = [
    "deposition",
    "result",
    "lithography",
    "etching",
    "photoresist",
  ] as const;

  return (
    <main className="deposition-page">
      <header className="deposition-header">
        <div className="deposition-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> MATERIAL LAYER
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="deposition-definition">{content.definition}</p>
        </div>

        <div className="deposition-meta">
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

      <section className="deposition-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="deposition-process"
        aria-labelledby="deposition-process-title"
      >
        <div className="deposition-section-heading">
          <div>
            <p className="section-kicker">ONE SURFACE / FOUR ORDERED STATES</p>
            <h2 id="deposition-process-title">{content.processTitle}</h2>
          </div>
          <p>{content.processSummary}</p>
        </div>

        <ol className="deposition-stage-list">
          {content.stages.map((stage, index) => (
            <li data-deposition-stage={stage.kind} key={stage.id}>
              <article className="deposition-stage">
                <div className="deposition-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>
                <div
                  data-material-state={stage.materialState}
                  role="img"
                  aria-label={stage.ariaLabel}
                >
                  <DepositionDiagram kind={stage.kind} />
                </div>
              </article>

              {index < content.connectors.length ? (
                <div className="deposition-connector">
                  <span>{content.connectors[index]}</span>
                  <b aria-hidden="true">→</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="deposition-concept-grid" aria-label="概念区分">
          {conceptOrder.map((key) => {
            const concept = content.concepts[key];
            return (
              <article data-concept-role={concept.code} key={key}>
                <strong>{concept.title}</strong>
                <p>{concept.description}</p>
              </article>
            );
          })}
        </div>

        <aside className="deposition-boundary" aria-label="简化边界">
          <strong>简化边界</strong>
          <ul>
            {content.boundaryNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </aside>
      </section>

      <section
        className="source-section"
        aria-labelledby="deposition-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="deposition-source-title">本页知识依据</h2>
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
