import type { Metadata } from "next";
import equipmentDocument from "../../content/lithography-equipment.md?raw";
import { parseLithographyEquipmentDocument } from "../../content/lithography-equipment-content.mjs";

const content = parseLithographyEquipmentDocument(
  equipmentDocument,
  "content/lithography-equipment.md",
);
const [lightSource, mask, projectionOptics, waferStage] = content.chain;

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

export default function LithographyEquipmentOverview() {
  return (
    <main className="equipment-page">
      <header className="equipment-header">
        <div className="equipment-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> 设备作用链
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="equipment-definition">{content.definition}</p>
        </div>

        <div className="equipment-meta">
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
        className="equipment-distinction"
        aria-labelledby="equipment-distinction-title"
      >
        <div className="equipment-section-heading">
          <div>
            <p className="section-kicker">PROCESS ≠ TOOL</p>
            <h2 id="equipment-distinction-title">先分清工艺与工具</h2>
          </div>
          <p>二者相关，但不是同一个概念</p>
        </div>

        <div className="distinction-flow">
          <article>
            <span>{content.distinction.processLabel}</span>
            <h3>{content.distinction.processTitle}</h3>
            <p>{content.distinction.processDescription}</p>
          </article>
          <div className="distinction-connector">
            <span>{content.distinction.connectorLabel}</span>
            <b aria-hidden="true">→</b>
          </div>
          <article>
            <span>{content.distinction.equipmentLabel}</span>
            <h3>{content.distinction.equipmentTitle}</h3>
            <p>{content.distinction.equipmentDescription}</p>
          </article>
        </div>
      </section>

      <section className="equipment-chain" aria-labelledby="equipment-chain-title">
        <div className="equipment-section-heading">
          <div>
            <p className="section-kicker">LIGHT PATH / FOUR LINKS</p>
            <h2 id="equipment-chain-title">从光源到光刻胶</h2>
          </div>
          <p>
            {content.chainSummary}
            <span aria-hidden="true"> 01 → 02 → 03 → 04</span>
          </p>
        </div>

        <ol className="equipment-chain-list">
          <li data-equipment-chain={lightSource.id}>
            <article className="equipment-chain-card">
              <div className="equipment-chain-heading">
                <span>{lightSource.id}</span>
                <div>
                  <small>{lightSource.code}</small>
                  <h3>{lightSource.title}</h3>
                </div>
              </div>
              <div
                className="equipment-visual light-source-visual"
                role="img"
                aria-label={lightSource.ariaLabel}
              >
                <span className="equipment-visual-label">
                  {lightSource.visualLabels[0]}
                </span>
                <div className="light-source-core" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <strong>{lightSource.visualLabels[1]}</strong>
              </div>
              <p>{lightSource.description}</p>
            </article>
          </li>

          <li data-equipment-chain={mask.id}>
            <article className="equipment-chain-card">
              <div className="equipment-chain-heading">
                <span>{mask.id}</span>
                <div>
                  <small>{mask.code}</small>
                  <h3>{mask.title}</h3>
                </div>
              </div>
              <div
                className="equipment-visual equipment-mask-visual"
                role="img"
                aria-label={mask.ariaLabel}
              >
                <span className="equipment-visual-label">
                  {mask.visualLabels[0]}
                </span>
                <div className="equipment-mask-pattern" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <strong>{mask.visualLabels[1]}</strong>
              </div>
              <p>{mask.description}</p>
            </article>
          </li>

          <li data-equipment-chain={projectionOptics.id}>
            <article className="equipment-chain-card">
              <div className="equipment-chain-heading">
                <span>{projectionOptics.id}</span>
                <div>
                  <small>{projectionOptics.code}</small>
                  <h3>{projectionOptics.title}</h3>
                </div>
              </div>
              <div
                className="equipment-visual projection-optics-visual"
                role="img"
                aria-label={projectionOptics.ariaLabel}
              >
                <span className="equipment-visual-label">
                  {projectionOptics.visualLabels[0]}
                </span>
                <div className="optics-rays" aria-hidden="true">
                  <i />
                  <i />
                </div>
                <div className="optics-lens" aria-hidden="true" />
                <strong>{projectionOptics.visualLabels[1]}</strong>
              </div>
              <p>{projectionOptics.description}</p>
            </article>
          </li>

          <li data-equipment-chain={waferStage.id}>
            <article className="equipment-chain-card">
              <div className="equipment-chain-heading">
                <span>{waferStage.id}</span>
                <div>
                  <small>{waferStage.code}</small>
                  <h3>{waferStage.title}</h3>
                </div>
              </div>
              <div
                className="equipment-visual wafer-stage-visual"
                role="img"
                aria-label={waferStage.ariaLabel}
              >
                <span className="equipment-visual-label">
                  {waferStage.visualLabels[0]}
                </span>
                <div className="equipment-resist-layer" aria-hidden="true" />
                <div className="equipment-wafer-layer">
                  {waferStage.visualLabels[1]}
                </div>
                <div className="equipment-stage-base">
                  {waferStage.visualLabels[2]}
                </div>
              </div>
              <p>{waferStage.description}</p>
            </article>
          </li>
        </ol>

        <aside className="equipment-conclusion">
          <strong>{content.conclusion.title}</strong>
          <p>{content.conclusion.description}</p>
        </aside>
      </section>

      <section className="source-section" aria-labelledby="equipment-source-title">
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="equipment-source-title">本页知识依据</h2>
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
          {`${content.status.label} / ${content.status.reviewLabel}，仅用于验证设备作用链的知识表达。`}
        </p>
        <small>{`当前切片：${content.title.zh} 30 秒理解`}</small>
      </footer>
    </main>
  );
}
