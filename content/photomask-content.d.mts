export interface PhotomaskContent {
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
  mappingSummary: string;
  mappingTitle: string;
  positionAxisLabel: string;
  positionLabels: string[];
  stateLabels: Record<string, string>;
  connectors: string[];
  stages: Array<{
    id: string;
    kind: string;
    code: string;
    title: string;
    description: string;
    ariaLabel: string;
    states: string[];
  }>;
  roleBoundary: { title: string; description: string };
  sources: Array<{
    organization: string;
    title: string;
    url: string;
    accessedAt: string;
    supports: string;
  }>;
}

export function parsePhotomaskDocument(
  document: string,
  sourcePath?: string,
): PhotomaskContent;
