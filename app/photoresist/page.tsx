import type { Metadata } from "next";
import photoresistDocument from "../../content/photoresist.md?raw";
import { parsePhotoresistDocument } from "../../content/photoresist-content.mjs";

const content = parsePhotoresistDocument(
  photoresistDocument,
  "content/photoresist.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

export default function PhotoresistOverview() {
  return (
    <main className="photoresist-page">
      <header className="photoresist-header">
        <div className="photoresist-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> 正负性对照
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="photoresist-definition">{content.definition}</p>
        </div>

        <div className="photoresist-meta">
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

      <section className="photoresist-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="photoresist-behavior"
        aria-labelledby="photoresist-behavior-title"
      >
        <div className="photoresist-section-heading">
          <div>
            <p className="section-kicker">LIGHT CHANGES / DEVELOPER SELECTS</p>
            <h2 id="photoresist-behavior-title">曝光之后，显影决定去留</h2>
          </div>
          <p>{content.comparisonSummary}</p>
        </div>

        <div className="behavior-flow">
          <article>
            <span>{content.behavior.exposureLabel}</span>
            <h3>{content.behavior.exposureTitle}</h3>
            <p>{content.behavior.exposureDescription}</p>
          </article>
          <b aria-hidden="true">→</b>
          <article>
            <span>{content.behavior.developmentLabel}</span>
            <h3>{content.behavior.developmentTitle}</h3>
            <p>{content.behavior.developmentDescription}</p>
          </article>
        </div>
      </section>

      <section
        className="photoresist-comparison"
        aria-labelledby="photoresist-comparison-title"
      >
        <div className="photoresist-section-heading">
          <div>
            <p className="section-kicker">SAME EXPOSURE / OPPOSITE RESULT</p>
            <h2 id="photoresist-comparison-title">{content.pattern.title}</h2>
          </div>
          <p>{content.pattern.description}</p>
        </div>

        <div className="resist-comparison-grid">
          {content.comparisons.map((comparison) => (
            <article
              className={`resist-comparison-card resist-comparison-${comparison.kind}`}
              data-photoresist-comparison={comparison.kind}
              key={comparison.id}
            >
              <div className="resist-comparison-heading">
                <span>{comparison.code}</span>
                <h3>{comparison.title}</h3>
                <p>{comparison.exposureBehavior}</p>
              </div>

              <div
                className="resist-comparison-visual"
                role="img"
                aria-label={comparison.ariaLabel}
              >
                <div className="comparison-row-label">EXPOSURE</div>
                <div className="comparison-regions comparison-exposure-row">
                  {content.pattern.regions.map((region, index) => (
                    <span
                      className={`comparison-region is-${region}`}
                      data-exposure={region}
                      key={`${comparison.id}-exposure-${index}`}
                    >
                      {region === "exposed"
                        ? content.pattern.exposedLabel
                        : content.pattern.unexposedLabel}
                    </span>
                  ))}
                </div>

                <div className="comparison-develop-arrow">
                  {content.pattern.developmentDirectionLabel}
                </div>

                <div className="comparison-row-label">AFTER DEVELOPMENT</div>
                <div className="comparison-regions comparison-result-row">
                  {comparison.results.map((result, index) => (
                    <span
                      className={`comparison-region is-${result}`}
                      data-result={result}
                      key={`${comparison.id}-result-${index}`}
                    >
                      {result === "retained"
                        ? content.pattern.retainedLabel
                        : content.pattern.removedLabel}
                    </span>
                  ))}
                </div>
                <div className="comparison-wafer" aria-hidden="true" />
              </div>

              <strong className="resist-result-statement">
                {comparison.resultStatement}
              </strong>
            </article>
          ))}
        </div>

        <aside className="photoresist-output">
          <strong>{content.output.title}</strong>
          <p>{content.output.description}</p>
        </aside>
      </section>

      <section
        className="source-section"
        aria-labelledby="photoresist-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="photoresist-source-title">本页知识依据</h2>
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
          {`${content.status.label} / ${content.status.reviewLabel}，仅用于验证正负性光刻胶的基础对照。`}
        </p>
        <small>{`当前切片：${content.title.zh} 30 秒理解`}</small>
      </footer>
    </main>
  );
}
