export interface MetrologyInspectionContent {
  id: string;
  title: { zh: string; en: string };
  definition: string;
  location: { label: string };
  status: {
    code: string;
    label: string;
    reviewCode: string;
    reviewLabel: string;
  };
  scope: { title: string; description: string; caveat: string };
  relationTitle: string;
  relationSummary: string;
  commonInput: {
    code: string;
    label: string;
    title: string;
    description: string;
    ariaLabel: string;
  };
  split: { presentation: string; label: string; ariaLabel: string };
  branches: Array<{
    kind: string;
    marker: string;
    roleCode: string;
    questionCode: string;
    evidenceCode: string;
    title: string;
    question: string;
    description: string;
    evidenceLabel: string;
    ariaLabel: string;
  }>;
  convergence: {
    code: string;
    label: string;
    title: string;
    description: string;
    ariaLabel: string;
    outcomes: Array<{ code: string; label: string }>;
  };
  boundaries: Array<{ code: string; title: string; description: string }>;
  sources: Array<{
    organization: string;
    title: string;
    url: string;
    accessedAt: string;
    supports: string;
  }>;
}

export function parseMetrologyInspectionDocument(
  document: string,
  sourcePath?: string,
): MetrologyInspectionContent;
