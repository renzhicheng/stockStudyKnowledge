export interface DicingPackagingContent {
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
  processTitle: string;
  processSummary: string;
  diagramLabels: {
    intactWafer: string;
    selectedPosition: string;
    dicingStreet: string;
    separatedDie: string;
    packageCarrier: string;
    externalTerminal: string;
    neutralConnection: string;
    protectiveStructure: string;
    finalTest: string;
  };
  connectors: string[];
  stages: Array<{
    id: string;
    kind: string;
    code: string;
    title: string;
    description: string;
    ariaLabel: string;
    objectState: string;
    dicingState: string;
    attachmentState: string;
    connectionState: string;
    protectionState: string;
    finalTestState: string;
  }>;
  boundaries: Array<{ code: string; title: string; description: string }>;
  sources: Array<{
    organization: string;
    title: string;
    url: string;
    accessedAt: string;
    supports: string;
  }>;
}

export function parseDicingPackagingDocument(
  document: string,
  sourcePath?: string,
): DicingPackagingContent;
