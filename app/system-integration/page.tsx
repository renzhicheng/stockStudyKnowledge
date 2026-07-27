import type { Metadata } from "next";
import systemIntegrationDocument from "../../content/system-integration.md?raw";
import { parseSystemIntegrationDocument } from "../../content/system-integration-content.mjs";

const content = parseSystemIntegrationDocument(
  systemIntegrationDocument,
  "content/system-integration.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

function PackagedChip() {
  return (
    <div className="system-chip">
      <strong>{content.diagramLabels.packagedChip}</strong>
      <div className="system-chip-core">IC</div>
      <div className="system-chip-terminals">
        {Array.from({ length: 6 }, (_, index) => (
          <i key={index} />
        ))}
      </div>
      <small>{content.diagramLabels.externalTerminals}</small>
    </div>
  );
}

function BoardModule() {
  return (
    <div className="system-board">
      <span>{content.diagramLabels.circuitBoardOrModule}</span>
      <i />
      <i />
      <i />
    </div>
  );
}

function SystemIntegrationDiagram({ kind }: { kind: string }) {
  if (kind === "packagedChipEntry") {
    return (
      <div className="system-integration-visual system-entry-visual">
        <PackagedChip />
        <span className="system-unconnected">尚未连接</span>
      </div>
    );
  }

  if (kind === "boardModuleConnection") {
    return (
      <div className="system-integration-visual system-board-visual">
        <PackagedChip />
        <b aria-hidden="true">↓</b>
        <BoardModule />
      </div>
    );
  }

  if (kind === "poweredDataExchange") {
    return (
      <div className="system-integration-visual system-exchange-visual">
        <div className="system-supply">
          <span>↓ {content.diagramLabels.power}</span>
          <span>↓ {content.diagramLabels.necessarySignals}</span>
        </div>
        <PackagedChip />
        <BoardModule />
        <div className="system-other-device">
          <strong>{content.diagramLabels.otherDevices}</strong>
          <span>↔ {content.diagramLabels.dataExchange}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="system-integration-visual system-function-visual">
      <div className="system-collaboration">
        <span>
          <b>HW</b>
          {content.diagramLabels.hardware}
        </span>
        <strong aria-hidden="true">+</strong>
        <span>
          <b>SW</b>
          {content.diagramLabels.software}
        </span>
      </div>
      <b className="system-function-arrow" aria-hidden="true">
        ↓ 共同作用
      </b>
      <div className="system-terminal-function">
        <i aria-hidden="true">●</i>
        <strong>{content.diagramLabels.terminalFunction}</strong>
      </div>
    </div>
  );
}

export default function SystemIntegrationOverview() {
  return (
    <main className="system-integration-page">
      <header className="system-integration-header">
        <div className="system-integration-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> ROUTE ENDPOINT
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="system-integration-definition">
            {content.definition}
          </p>
        </div>

        <div className="system-integration-meta">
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
          <div
            className="system-endpoint"
            data-endpoint={content.endpoint.code}
          >
            <span>FINISH / ROUTE ENDPOINT</span>
            <strong>{content.endpoint.label}</strong>
            <p>{content.endpoint.description}</p>
          </div>
        </div>
      </header>

      <section className="system-integration-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="system-integration-process"
        aria-labelledby="system-integration-process-title"
      >
        <div className="system-integration-section-heading">
          <div>
            <p className="section-kicker">
              PACKAGED CHIP / CONNECT → EXCHANGE → FUNCTION
            </p>
            <h2 id="system-integration-process-title">
              {content.processTitle}
            </h2>
          </div>
          <p>{content.processSummary}</p>
        </div>

        <ol className="system-integration-stage-list">
          {content.stages.map((stage, index) => (
            <li data-system-integration-stage={stage.kind} key={stage.id}>
              <article
                data-collaboration-state={stage.collaborationState}
                data-connection-state={stage.connectionState}
                data-function-state={stage.functionState}
                data-object-state={stage.objectState}
                data-power-signal-state={stage.powerSignalState}
              >
                <div className="system-integration-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>
                <div role="img" aria-label={stage.ariaLabel}>
                  <SystemIntegrationDiagram kind={stage.kind} />
                </div>
              </article>

              {index < content.connectors.length ? (
                <div className="system-integration-connector">
                  <span>{content.connectors[index]}</span>
                  <b aria-hidden="true">→</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="system-integration-boundaries" aria-label="概念边界">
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
        aria-labelledby="system-integration-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="system-integration-source-title">本页知识依据</h2>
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
        <small>{`路线终点：${content.title.zh} 30 秒理解`}</small>
      </footer>
    </main>
  );
}
