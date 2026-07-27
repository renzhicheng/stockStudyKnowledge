import type { Metadata } from "next";
import waferTestingDocument from "../../content/wafer-testing.md?raw";
import { parseWaferTestingDocument } from "../../content/wafer-testing-content.mjs";

const content = parseWaferTestingDocument(
  waferTestingDocument,
  "content/wafer-testing.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

const diagramDieCount = 16;

function ResultSymbol({ state }: { state: string }) {
  if (state === "passed" || state === "current_pass") {
    return <span aria-hidden="true">✓</span>;
  }
  if (state === "pending") {
    return <span aria-hidden="true">!</span>;
  }
  return <span aria-hidden="true">·</span>;
}

function WaferDiagram({ kind }: { kind: string }) {
  const showsProbe = kind === "probeContact" || kind === "electricalTest";
  const showsSignals = kind === "electricalTest";

  return (
    <div className={`wafer-test-visual wafer-test-${kind}`} aria-hidden="true">
      {showsSignals ? (
        <div className="wafer-test-tester">
          <strong>{content.diagramLabels.tester}</strong>
          <span>{content.diagramLabels.appliedSignal}</span>
          <span>{content.diagramLabels.returnedResponse}</span>
        </div>
      ) : null}
      {showsProbe ? (
        <div className="wafer-test-probes">
          <span />
          <strong>{content.diagramLabels.probe}</strong>
          <span />
        </div>
      ) : null}
      <div className="wafer-test-disc">
        <div className="wafer-test-dies">
          {Array.from({ length: diagramDieCount }, (_, index) => (
            <i
              className={index === 6 ? "is-current" : ""}
              key={index}
            >
              {index === 6 ? "◎" : "□"}
            </i>
          ))}
        </div>
        <small>{content.diagramLabels.wafer}</small>
      </div>
      <b>
        {showsProbe
          ? content.diagramLabels.currentDie
          : content.diagramLabels.die}
      </b>
    </div>
  );
}

function WaferMapDiagram() {
  return (
    <div className="wafer-map-visual" aria-hidden="true">
      <div className="wafer-map-grid">
        {content.waferMap.cells.map((state, index) => (
          <i
            className={state === "current_pass" ? "is-current" : ""}
            data-map-state={state}
            key={`${state}-${index}`}
          >
            <ResultSymbol state={state} />
          </i>
        ))}
      </div>
      <b>{`${content.waferMap.currentCell} · ${content.diagramLabels.recorded}`}</b>
    </div>
  );
}

export default function WaferTestingOverview() {
  return (
    <main className="wafer-testing-page">
      <header className="wafer-testing-header">
        <div className="wafer-testing-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> ELECTRICAL TEST
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="wafer-testing-definition">{content.definition}</p>
        </div>

        <div className="wafer-testing-meta">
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

      <section className="wafer-testing-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="wafer-testing-process"
        aria-labelledby="wafer-testing-process-title"
      >
        <div className="wafer-testing-section-heading">
          <div>
            <p className="section-kicker">INTACT WAFER / FOUR ORDERED STATES</p>
            <h2 id="wafer-testing-process-title">{content.processTitle}</h2>
          </div>
          <p>{content.processSummary}</p>
        </div>

        <ol className="wafer-testing-stage-list">
          {content.stages.map((stage, index) => (
            <li data-wafer-testing-stage={stage.kind} key={stage.id}>
              <article
                data-probe-state={stage.probeState}
                data-result-state={stage.resultState}
                data-signal-state={stage.signalState}
                data-wafer-state={stage.waferState}
              >
                <div className="wafer-testing-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>
                <div role="img" aria-label={stage.ariaLabel}>
                  {stage.kind === "waferMapRecord" ? (
                    <WaferMapDiagram />
                  ) : (
                    <WaferDiagram kind={stage.kind} />
                  )}
                </div>
              </article>

              {index < content.connectors.length ? (
                <div className="wafer-testing-connector">
                  <span>{content.connectors[index]}</span>
                  <b aria-hidden="true">→</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <section
          className="wafer-map-explanation"
          aria-labelledby="wafer-map-title"
        >
          <div>
            <small>SIMPLIFIED RESULT MAP</small>
            <h3 id="wafer-map-title">{content.waferMap.title}</h3>
            <p>{content.waferMap.description}</p>
          </div>
          <ul>
            {Object.entries(content.waferMap.legend).map(([state, label]) => (
              <li data-map-legend={state} key={state}>
                <i aria-hidden="true">
                  {state === "passed" || state === "current"
                    ? "✓"
                    : state === "pending"
                      ? "!"
                      : "·"}
                </i>
                {label}
              </li>
            ))}
          </ul>
        </section>

        <div className="wafer-testing-boundaries" aria-label="概念边界">
          {content.boundaries.map((boundary) => (
            <article data-boundary={boundary.code} key={boundary.code}>
              <strong>{boundary.title}</strong>
              <p>{boundary.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        className="source-section"
        aria-labelledby="wafer-testing-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="wafer-testing-source-title">本页知识依据</h2>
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
