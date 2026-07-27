import type { Metadata } from "next";
import dicingPackagingDocument from "../../content/dicing-packaging.md?raw";
import { parseDicingPackagingDocument } from "../../content/dicing-packaging-content.mjs";

const content = parseDicingPackagingDocument(
  dicingPackagingDocument,
  "content/dicing-packaging.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

const waferDies = Array.from({ length: 16 }, (_, index) => index);

function TargetWaferDiagram({ dicing = false }: { dicing?: boolean }) {
  return (
    <div
      className={`dicing-package-visual target-wafer-visual${dicing ? " is-dicing" : ""}`}
      aria-hidden="true"
    >
      <div className="dicing-wafer-disc">
        <div className="dicing-wafer-grid">
          {waferDies.map((index) => (
            <i className={index === 6 ? "is-target" : ""} key={index}>
              {index === 6 ? "◎" : "□"}
            </i>
          ))}
        </div>
      </div>
      <div className="dicing-visual-labels">
        <b>{content.diagramLabels.intactWafer}</b>
        <span>
          {dicing
            ? content.diagramLabels.dicingStreet
            : content.diagramLabels.selectedPosition}
        </span>
      </div>
    </div>
  );
}

function SeparatedDieDiagram() {
  return (
    <div
      className="dicing-package-visual separated-die-visual"
      aria-hidden="true"
    >
      <div className="single-die">
        <span />
        <span />
        <span />
        <span />
      </div>
      <b>↓</b>
      <div className="package-carrier">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="dicing-visual-labels">
        <b>{content.diagramLabels.separatedDie}</b>
        <span>{content.diagramLabels.packageCarrier}</span>
      </div>
    </div>
  );
}

function ConnectedDieDiagram({ protectedPackage = false }: { protectedPackage?: boolean }) {
  return (
    <div
      className={`dicing-package-visual connected-die-visual${protectedPackage ? " is-protected" : ""}`}
      aria-hidden="true"
    >
      <div className="package-assembly">
        {protectedPackage ? (
          <strong>{content.diagramLabels.protectiveStructure}</strong>
        ) : null}
        <div className="connection-row">
          <i />
          <span />
          <b>裸片</b>
          <span />
          <i />
        </div>
        <div className="package-base">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="dicing-visual-labels">
        <b>
          {protectedPackage
            ? content.diagramLabels.finalTest
            : content.diagramLabels.neutralConnection}
        </b>
        <span>{content.diagramLabels.externalTerminal}</span>
      </div>
    </div>
  );
}

function StageDiagram({ kind }: { kind: string }) {
  if (kind === "targetSelection") {
    return <TargetWaferDiagram />;
  }
  if (kind === "waferDicing") {
    return <TargetWaferDiagram dicing />;
  }
  if (kind === "separatedDie") {
    return <SeparatedDieDiagram />;
  }
  return (
    <ConnectedDieDiagram protectedPackage={kind === "protectedPackage"} />
  );
}

export default function DicingPackagingOverview() {
  return (
    <main className="dicing-packaging-page">
      <header className="dicing-packaging-header">
        <div className="dicing-packaging-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> ASSEMBLY
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="dicing-packaging-definition">{content.definition}</p>
        </div>

        <div className="dicing-packaging-meta">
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

      <section
        className="dicing-packaging-scope"
        aria-label={content.scope.title}
      >
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="dicing-packaging-process"
        aria-labelledby="dicing-packaging-process-title"
      >
        <div className="dicing-packaging-section-heading">
          <div>
            <p className="section-kicker">
              WAFER POSITION → PACKAGED DEVICE / FIVE STATES
            </p>
            <h2 id="dicing-packaging-process-title">
              {content.processTitle}
            </h2>
          </div>
          <p>{content.processSummary}</p>
        </div>

        <ol className="dicing-packaging-stage-list">
          {content.stages.map((stage, index) => (
            <li data-dicing-packaging-stage={stage.kind} key={stage.id}>
              <article
                data-attachment-state={stage.attachmentState}
                data-connection-state={stage.connectionState}
                data-dicing-state={stage.dicingState}
                data-final-test-state={stage.finalTestState}
                data-object-state={stage.objectState}
                data-protection-state={stage.protectionState}
              >
                <div className="dicing-packaging-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>
                <div role="img" aria-label={stage.ariaLabel}>
                  <StageDiagram kind={stage.kind} />
                </div>
              </article>

              {index < content.connectors.length ? (
                <div className="dicing-packaging-connector">
                  <span>{content.connectors[index]}</span>
                  <b aria-hidden="true">→</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="dicing-packaging-boundaries" aria-label="概念边界">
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
        aria-labelledby="dicing-packaging-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="dicing-packaging-source-title">本页知识依据</h2>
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
