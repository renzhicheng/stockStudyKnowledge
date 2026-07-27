export interface FinalTestingContent {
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
    packagedDevice: string;
    externalTerminals: string;
    testInterface: string;
    testSystem: string;
    inputSignal: string;
    returnedResponse: string;
    measuredResponse: string;
    currentResult: string;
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
    connectionState: string;
    signalState: string;
    responseState: string;
    resultState: string;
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

export function parseFinalTestingDocument(
  document: string,
  sourcePath?: string,
): FinalTestingContent;
