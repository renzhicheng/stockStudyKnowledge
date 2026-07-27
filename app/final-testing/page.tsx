import type { Metadata } from "next";
import finalTestingDocument from "../../content/final-testing.md?raw";
import { parseFinalTestingDocument } from "../../content/final-testing-content.mjs";

const content = parseFinalTestingDocument(
  finalTestingDocument,
  "content/final-testing.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

function PackagedDevice() {
  return (
    <div className="final-test-package">
      <strong>{content.diagramLabels.packagedDevice}</strong>
      <div className="final-test-package-core">IC</div>
      <div className="final-test-terminals">
        {Array.from({ length: 6 }, (_, index) => (
          <i key={index} />
        ))}
      </div>
      <small>{content.diagramLabels.externalTerminals}</small>
    </div>
  );
}

function TestInterface() {
  return (
    <div className="final-test-interface">
      <div className="final-test-contact-row">
        {Array.from({ length: 6 }, (_, index) => (
          <i key={index} />
        ))}
      </div>
      <strong>{content.diagramLabels.testInterface}</strong>
    </div>
  );
}

function FinalTestDiagram({ kind }: { kind: string }) {
  const connected = kind !== "packagedDeviceEntry";
  const exchanging = kind === "signalExchange";
  const recorded = kind === "resultRecord";

  return (
    <div
      className={`final-test-visual final-test-${kind}`}
      aria-hidden="true"
    >
      {exchanging || recorded ? (
        <div className="final-test-system">
          <strong>{content.diagramLabels.testSystem}</strong>
          {exchanging ? (
            <div className="final-test-signal-pair">
              <span>{content.diagramLabels.inputSignal}</span>
              <span>{content.diagramLabels.returnedResponse}</span>
            </div>
          ) : (
            <div className="final-test-result-panel">
              <span>∿</span>
              <span>≋</span>
              <b>{content.diagramLabels.measuredResponse}</b>
            </div>
          )}
        </div>
      ) : null}

      <div className="final-test-device-stack">
        <PackagedDevice />
        {connected ? (
          <>
            <b className="final-test-connect-arrow">↓</b>
            <TestInterface />
          </>
        ) : null}
      </div>

      {recorded ? (
        <div className="final-test-record">
          <i aria-hidden="true">●</i>
          <strong>{content.diagramLabels.currentResult}</strong>
        </div>
      ) : null}
    </div>
  );
}

export default function FinalTestingOverview() {
  return (
    <main className="final-testing-page">
      <header className="final-testing-header">
        <div className="final-testing-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> PACKAGE TEST
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="final-testing-definition">{content.definition}</p>
        </div>

        <div className="final-testing-meta">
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

      <section className="final-testing-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="final-testing-process"
        aria-labelledby="final-testing-process-title"
      >
        <div className="final-testing-section-heading">
          <div>
            <p className="section-kicker">
              PACKAGED DEVICE / INPUT → RESPONSE → RESULT
            </p>
            <h2 id="final-testing-process-title">{content.processTitle}</h2>
          </div>
          <p>{content.processSummary}</p>
        </div>

        <ol className="final-testing-stage-list">
          {content.stages.map((stage, index) => (
            <li data-final-testing-stage={stage.kind} key={stage.id}>
              <article
                data-connection-state={stage.connectionState}
                data-object-state={stage.objectState}
                data-response-state={stage.responseState}
                data-result-state={stage.resultState}
                data-signal-state={stage.signalState}
              >
                <div className="final-testing-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>
                <div role="img" aria-label={stage.ariaLabel}>
                  <FinalTestDiagram kind={stage.kind} />
                </div>
              </article>

              {index < content.connectors.length ? (
                <div className="final-testing-connector">
                  <span>{content.connectors[index]}</span>
                  <b aria-hidden="true">→</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="final-testing-boundaries" aria-label="概念边界">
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
        aria-labelledby="final-testing-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="final-testing-source-title">本页知识依据</h2>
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
