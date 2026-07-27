export interface EtchingContent {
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
  mappingTitle: string;
  mappingSummary: string;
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
  nextStep: {
    label: string;
    title: string;
    description: string;
    action: string;
  };
  sources: Array<{
    organization: string;
    title: string;
    url: string;
    accessedAt: string;
    supports: string;
  }>;
}

export function parseEtchingDocument(
  document: string,
  sourcePath?: string,
): EtchingContent;
