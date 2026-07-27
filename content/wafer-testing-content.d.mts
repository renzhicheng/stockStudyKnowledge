export interface WaferTestingContent {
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
    wafer: string;
    die: string;
    currentDie: string;
    probe: string;
    tester: string;
    appliedSignal: string;
    returnedResponse: string;
    recorded: string;
  };
  connectors: string[];
  stages: Array<{
    id: string;
    kind: string;
    code: string;
    title: string;
    description: string;
    ariaLabel: string;
    waferState: string;
    probeState: string;
    signalState: string;
    resultState: string;
  }>;
  waferMap: {
    title: string;
    description: string;
    currentCell: string;
    legend: {
      passed: string;
      pending: string;
      unrecorded: string;
      current: string;
    };
    cells: string[];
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

export function parseWaferTestingDocument(
  document: string,
  sourcePath?: string,
): WaferTestingContent;
