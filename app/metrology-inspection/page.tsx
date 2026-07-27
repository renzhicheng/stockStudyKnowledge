import type { Metadata } from "next";
import metrologyInspectionDocument from "../../content/metrology-inspection.md?raw";
import { parseMetrologyInspectionDocument } from "../../content/metrology-inspection-content.mjs";

const content = parseMetrologyInspectionDocument(
  metrologyInspectionDocument,
  "content/metrology-inspection.md",
);

export const metadata: Metadata = {
  title: `${content.title.zh} 30 秒理解`,
  description: content.definition,
};

export default function MetrologyInspectionOverview() {
  return (
    <main className="measurement-page">
      <header className="measurement-header">
        <div className="measurement-title">
          <p className="eyebrow">
            KNOWLEDGE SAMPLE <span aria-hidden="true">/</span> OBSERVATION
          </p>
          <h1>
            {content.title.zh} <span>{content.title.en}</span>
          </h1>
          <p className="measurement-definition">{content.definition}</p>
        </div>

        <div className="measurement-meta">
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

      <section className="measurement-scope" aria-label={content.scope.title}>
        <strong>{content.scope.title}</strong>
        <p>{content.scope.description}</p>
        <span>{content.scope.caveat}</span>
      </section>

      <section
        className="measurement-flow"
        aria-labelledby="measurement-flow-title"
      >
        <div className="measurement-section-heading">
          <div>
            <p className="section-kicker">ONE OBJECT / TWO PARALLEL VIEWS</p>
            <h2 id="measurement-flow-title">{content.relationTitle}</h2>
          </div>
          <p>{content.relationSummary}</p>
        </div>

        <article
          aria-label={content.commonInput.ariaLabel}
          className="measurement-input"
          data-observation-input={content.commonInput.code}
        >
          <small>{content.commonInput.label}</small>
          <strong>{content.commonInput.title}</strong>
          <p>{content.commonInput.description}</p>
        </article>

        <div
          aria-label={content.split.ariaLabel}
          className="measurement-split"
          data-branch-presentation={content.split.presentation}
        >
          <span>{content.split.label}</span>
          <b aria-hidden="true">↙　↘</b>
        </div>

        <div className="measurement-branches">
          {content.branches.map((branch) => (
            <article
              aria-label={branch.ariaLabel}
              data-evidence-role={branch.roleCode}
              data-observation-branch={branch.kind}
              key={branch.kind}
            >
              <div className="measurement-branch-heading">
                <span>{branch.marker}</span>
                <div>
                  <small>PARALLEL OBSERVATION</small>
                  <h3>{branch.title}</h3>
                </div>
              </div>
              <strong data-question-role={branch.questionCode}>
                {branch.question}
              </strong>
              <p>{branch.description}</p>
              <span
                className="measurement-evidence"
                data-evidence-type={branch.evidenceCode}
              >
                {branch.evidenceLabel}
              </span>
            </article>
          ))}
        </div>

        <div className="measurement-merge" aria-hidden="true">
          <b>↘</b>
          <span>两类证据汇合</span>
          <b>↙</b>
        </div>

        <article
          aria-label={content.convergence.ariaLabel}
          className="measurement-convergence"
          data-convergence={content.convergence.code}
        >
          <div>
            <small>{content.convergence.label}</small>
            <strong>{content.convergence.title}</strong>
            <p>{content.convergence.description}</p>
          </div>
          <ul>
            {content.convergence.outcomes.map((outcome) => (
              <li data-outcome={outcome.code} key={outcome.code}>
                {outcome.label}
              </li>
            ))}
          </ul>
        </article>

        <div className="measurement-boundaries" aria-label="概念边界">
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
        aria-labelledby="measurement-source-title"
      >
        <div className="source-heading">
          <div>
            <p className="section-kicker">SOURCE NOTES</p>
            <h2 id="measurement-source-title">本页知识依据</h2>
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
          {`${content.status.label} / ${content.status.reviewLabel}，仅用于验证当前知识样例与静态关系表达。`}
        </p>
        <small>{`当前切片：${content.title.zh} 30 秒理解`}</small>
      </footer>
    </main>
  );
}
