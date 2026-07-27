import type { Metadata } from "next";
import lithographyDocument from "../../content/lithography.md?raw";
import { parseLithographyDocument } from "../../content/lithography-content.mjs";

const content = parseLithographyDocument(
  lithographyDocument,
  "content/lithography.md",
);
const [coatStep, exposureStep, changeStep, developStep] = content.steps;

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

export default function LithographyOverview() {
  return (
    <main className="lithography-page">
      <header className="lithography-header">
        <div className="lithography-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> 30 秒理解
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="lithography-definition">
            {content.definition}
          </p>
        </div>

        <div className="lithography-meta">
          <div className="location-chip">
            <span>所属位置</span>
            <strong>{`${content.location.stage} / ${content.location.label}`}</strong>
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

      <section className="lithography-scope" aria-label="示意图范围">
        <strong>阅读范围</strong>
        <p>
          {content.scope.beforeExample}
          <b>{content.scope.example}</b>
          {content.scope.afterExample}
        </p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="lithography-process"
        aria-labelledby="lithography-process-title"
      >
        <div className="lithography-section-heading">
          <div>
            <p className="section-kicker">ONE PATTERN / FOUR STEPS</p>
            <h2 id="lithography-process-title">图形怎样留在光刻胶里</h2>
          </div>
          <p>
            按编号与箭头阅读
            <span aria-hidden="true"> 01 → 02 → 03 → 04</span>
          </p>
        </div>

        <ol className="lithography-steps">
          <li data-lithography-step={coatStep.id}>
            <article className="process-card">
              <div className="process-card-heading">
                <span>{coatStep.id}</span>
                <div>
                  <small>{coatStep.code}</small>
                  <h3>{coatStep.title}</h3>
                </div>
              </div>
              <div
                className="process-visual coat-visual"
                role="img"
                aria-label={coatStep.ariaLabel}
              >
                <span className="visual-callout">
                  {coatStep.visualLabels[0]}
                </span>
                <div className="resist-layer resist-solid">
                  <i />
                </div>
                <div className="wafer-layer">{content.diagram.waferLabel}</div>
                <span className="visual-simplified-label">
                  {content.diagram.simplifiedLabel}
                </span>
              </div>
              <p>{coatStep.description}</p>
            </article>
          </li>

          <li data-lithography-step={exposureStep.id}>
            <article className="process-card">
              <div className="process-card-heading">
                <span>{exposureStep.id}</span>
                <div>
                  <small>{exposureStep.code}</small>
                  <h3>{exposureStep.title}</h3>
                </div>
              </div>
              <div
                className="process-visual exposure-visual"
                role="img"
                aria-label={exposureStep.ariaLabel}
              >
                <span className="equipment-label">
                  {exposureStep.visualLabels[0]}
                </span>
                <div className="mask-layer" aria-hidden="true">
                  <i className="mask-dark" />
                  <i className="mask-clear" />
                  <i className="mask-dark" />
                  <i className="mask-clear" />
                  <i className="mask-dark" />
                </div>
                <span className="mask-label">
                  {exposureStep.visualLabels[1]}
                </span>
                <div className="light-rays" aria-hidden="true">
                  <i />
                  <i />
                </div>
                <div className="resist-layer resist-solid">
                  <i />
                </div>
                <div className="wafer-layer">{content.diagram.waferLabel}</div>
                <span className="visual-simplified-label">
                  {content.diagram.simplifiedLabel}
                </span>
              </div>
              <p>{exposureStep.description}</p>
            </article>
          </li>

          <li data-lithography-step={changeStep.id}>
            <article className="process-card">
              <div className="process-card-heading">
                <span>{changeStep.id}</span>
                <div>
                  <small>{changeStep.code}</small>
                  <h3>{changeStep.title}</h3>
                </div>
              </div>
              <div
                className="process-visual changed-visual"
                role="img"
                aria-label={changeStep.ariaLabel}
              >
                <span className="visual-callout">
                  {changeStep.visualLabels[0]}
                </span>
                <div className="resist-layer resist-changed">
                  <i />
                  <i className="is-exposed" />
                  <i />
                  <i className="is-exposed" />
                  <i />
                </div>
                <div className="behavior-key">
                  <span>{changeStep.visualLabels[1]}</span>
                  <span>{changeStep.visualLabels[2]}</span>
                </div>
                <div className="wafer-layer">{content.diagram.waferLabel}</div>
                <span className="visual-simplified-label">
                  {content.diagram.simplifiedLabel}
                </span>
              </div>
              <p>{changeStep.description}</p>
            </article>
          </li>

          <li data-lithography-step={developStep.id}>
            <article className="process-card">
              <div className="process-card-heading">
                <span>{developStep.id}</span>
                <div>
                  <small>{developStep.code}</small>
                  <h3>{developStep.title}</h3>
                </div>
              </div>
              <div
                className="process-visual develop-visual"
                role="img"
                aria-label={developStep.ariaLabel}
              >
                <span className="visual-callout">
                  {developStep.visualLabels[0]}
                </span>
                <div className="resist-layer resist-pattern">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="opening-key" aria-hidden="true">
                  <b>↓ {content.diagram.openingLabel}</b>
                  <b>↓ {content.diagram.openingLabel}</b>
                </div>
                <div className="wafer-layer">{content.diagram.waferLabel}</div>
                <span className="visual-simplified-label">
                  {content.diagram.simplifiedLabel}
                </span>
              </div>
              <p>{developStep.description}</p>
            </article>
          </li>
        </ol>

        <div className="process-output">
          <span>{content.output.label}</span>
          <strong>{content.output.title}</strong>
          <i aria-hidden="true">→</i>
          <p>{content.output.description}</p>
        </div>
      </section>

      <section className="lithography-relations" aria-labelledby="relations-title">
        <div className="relations-heading">
          <div>
            <p className="section-kicker">WHO DOES WHAT</p>
            <h2 id="relations-title">四个角色，一条因果链</h2>
          </div>
          <p>{content.relationsSummary}</p>
        </div>

        <div className="relation-grid">
          {content.relations.map((relation) => {
            if (relation.kind === "nextProcess") {
              return (
                <article
                  className="relation-card relation-card-next"
                  data-relation={relation.kind}
                  key={relation.kind}
                >
                  <span>{relation.label}</span>
                  <h3>{relation.title}</h3>
                  <p>{relation.description}</p>
                  <div className="relation-choice-grid">
                    <a
                      aria-label={`${relation.title}：进入刻蚀示例`}
                      href="/etching"
                    >
                      <small>进入刻蚀示例</small>
                      <b aria-hidden="true">→</b>
                    </a>
                    <a
                      aria-label={`${relation.title}：进入离子注入示例`}
                      href="/ion-implantation"
                    >
                      <small>进入离子注入示例</small>
                      <b aria-hidden="true">→</b>
                    </a>
                  </div>
                </article>
              );
            }

            const target =
              relation.kind === "equipment"
                ? {
                    href: "/lithography-equipment",
                    ariaLabel: "进入设备作用链说明",
                    action: "进入设备作用链",
                  }
                : relation.kind === "material"
                  ? {
                      href: "/photoresist",
                      ariaLabel: "进入正负性光刻胶对照",
                      action: "进入正负性对照",
                    }
                  : relation.kind === "patternCarrier"
                    ? {
                        href: "/photomask",
                        ariaLabel: "进入掩模版图形传递说明",
                        action: "进入图形传递说明",
                      }
                    : null;

            return target ? (
              <a
                aria-label={`${relation.title}：${target.ariaLabel}`}
                className="relation-card relation-card-link"
                data-relation={relation.kind}
                href={target.href}
                key={relation.kind}
              >
                <span>{relation.label}</span>
                <h3>{relation.title}</h3>
                <p>{relation.description}</p>
                <small className="relation-link-action">
                  {target.action} <b aria-hidden="true">→</b>
                </small>
              </a>
            ) : null;
          })}
        </div>

        <aside className="misconception-note">
          <strong>{content.misconception.title}</strong>
          <p>{content.misconception.description}</p>
        </aside>
      </section>

      <section className="source-section" aria-labelledby="source-title">
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="source-title">本页知识依据</h2>
          </div>
          <p>独立机构的一手技术说明 · 每项标注访问日期</p>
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
          {`${content.status.label} / ${content.status.reviewLabel}，仅用于验证知识表达与静态图解方式。`}
        </p>
        <small>{`当前切片：${content.title.zh} 30 秒理解`}</small>
      </footer>
    </main>
  );
}
