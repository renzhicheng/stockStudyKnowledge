import type { Metadata } from "next";
import ionImplantationDocument from "../../content/ion-implantation.md?raw";
import { parseIonImplantationDocument } from "../../content/ion-implantation-content.mjs";

const content = parseIonImplantationDocument(
  ionImplantationDocument,
  "content/ion-implantation.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

export default function IonImplantationOverview() {
  return (
    <main className="implant-page">
      <header className="implant-header">
        <div className="implant-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> 光刻之后
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="implant-definition">{content.definition}</p>
        </div>

        <div className="implant-meta">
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

      <section className="implant-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="implant-mapping"
        aria-labelledby="implant-mapping-title"
      >
        <div className="implant-section-heading">
          <div>
            <p className="section-kicker">ONE PATTERN / FOUR STATES</p>
            <h2 id="implant-mapping-title">{content.mappingTitle}</h2>
          </div>
          <p>{content.mappingSummary}</p>
        </div>

        <div className="implant-position-header" aria-hidden="true">
          <strong>{content.positionAxisLabel}</strong>
          <div>
            {content.positionLabels.map((position) => (
              <span key={position}>{position}</span>
            ))}
          </div>
        </div>

        <ol className="implant-stage-list">
          {content.stages.map((stage, stageIndex) => (
            <li data-ion-stage={stage.kind} key={stage.id}>
              <article className="implant-stage">
                <div className="implant-stage-heading">
                  <span>{stage.id}</span>
                  <div>
                    <small>{stage.code}</small>
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                  </div>
                </div>

                <div
                  className={`implant-position-grid implant-${stage.kind}`}
                  role="img"
                  aria-label={stage.ariaLabel}
                >
                  {content.positionLabels.map((position, index) => {
                    const maskState = stage.maskStates[index];
                    const ionState = stage.ionStates[index];
                    const implantState = stage.implantStates[index];
                    const materialState = stage.materialStates[index];

                    return (
                      <span
                        className="implant-position"
                        data-implant-state={implantState}
                        data-ion-state={ionState}
                        data-mask-state={maskState}
                        data-material-state={materialState}
                        data-position={position}
                        key={`${stage.id}-${position}`}
                      >
                        <b>{position}</b>
                        <i className={`implant-mask is-${maskState}`}>
                          <small>{content.layerLabels.mask}</small>
                          <em>{content.stateLabels[maskState]}</em>
                        </i>
                        <i className={`implant-ion is-${ionState}`}>
                          <small>{content.layerLabels.ion}</small>
                          <em>{content.stateLabels[ionState]}</em>
                        </i>
                        <i className={`implant-result is-${implantState}`}>
                          <small>{content.layerLabels.implant}</small>
                          <em>{content.stateLabels[implantState]}</em>
                        </i>
                        <i className={`implant-material is-${materialState}`}>
                          <small>{content.layerLabels.material}</small>
                          <em>{content.stateLabels[materialState]}</em>
                        </i>
                      </span>
                    );
                  })}
                </div>
              </article>

              {stageIndex < content.connectors.length ? (
                <div className="implant-connector">
                  <span>{content.connectors[stageIndex]}</span>
                  <b aria-hidden="true">↓</b>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="implant-boundary-grid">
          {[content.roleBoundary, content.maskBoundary, content.nextBoundary].map(
            (boundary) => (
              <aside className="implant-boundary" key={boundary.title}>
                <strong>{boundary.title}</strong>
                <p>{boundary.description}</p>
              </aside>
            ),
          )}
        </div>
      </section>

      <section
        className="source-section"
        aria-labelledby="implant-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="implant-source-title">本页知识依据</h2>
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
