export interface SystemIntegrationContent {
  id: string;
  title: { zh: string; en: string };
  definition: string;
  location: { label: string };
  endpoint: { code: string; label: string; description: string };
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
    packagedChip: string;
    externalTerminals: string;
    circuitBoardOrModule: string;
    power: string;
    necessarySignals: string;
    otherDevices: string;
    dataExchange: string;
    hardware: string;
    software: string;
    terminalFunction: string;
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
    powerSignalState: string;
    collaborationState: string;
    functionState: string;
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

export function parseSystemIntegrationDocument(
  document: string,
  sourcePath?: string,
): SystemIntegrationContent;
