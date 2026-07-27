export interface PhotoresistContent {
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
  behavior: {
    exposureLabel: string;
    exposureTitle: string;
    exposureDescription: string;
    developmentLabel: string;
    developmentTitle: string;
    developmentDescription: string;
  };
  pattern: {
    title: string;
    description: string;
    exposedLabel: string;
    unexposedLabel: string;
    retainedLabel: string;
    removedLabel: string;
    developmentDirectionLabel: string;
    regions: string[];
  };
  comparisonSummary: string;
  comparisons: Array<{
    id: string;
    kind: string;
    code: string;
    title: string;
    exposureBehavior: string;
    resultStatement: string;
    ariaLabel: string;
    results: string[];
  }>;
  output: { title: string; description: string };
  sources: Array<{
    organization: string;
    title: string;
    url: string;
    accessedAt: string;
    supports: string;
  }>;
}

export function parsePhotoresistDocument(
  document: string,
  sourcePath?: string,
): PhotoresistContent;
