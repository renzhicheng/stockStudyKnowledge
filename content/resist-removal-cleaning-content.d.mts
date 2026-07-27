export interface ResistRemovalCleaningContent {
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
  layerLabels: { resist: string; residue: string; material: string };
  stateLabels: Record<string, string>;
  connectors: string[];
  stages: Array<{
    id: string;
    kind: string;
    code: string;
    title: string;
    description: string;
    ariaLabel: string;
    resistStates: string[];
    residueStates: string[];
    materialStates: string[];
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

export function parseResistRemovalCleaningDocument(
  document: string,
  sourcePath?: string,
): ResistRemovalCleaningContent;
