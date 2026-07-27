export interface WaferFabricationBranch {
  kind: string;
  title: string;
  description: string;
  target: string;
  linkLabel: string;
}

export interface WaferFabricationStage {
  id: string;
  kind: string;
  code: string;
  title: string;
  description: string;
  nodeType: "static" | "linked" | "branch";
  staticNote?: string;
  target?: string;
  linkLabel?: string;
  linkNote?: string;
  presentation?: string;
  branchLabel?: string;
  branches?: WaferFabricationBranch[];
}

export interface WaferFabricationSource {
  organization: string;
  title: string;
  url: string;
  accessedAt: string;
  supports: string;
}

export interface WaferFabricationCycleContent {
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
  cycleTitle: string;
  cycleSummary: string;
  boundaryNotes: string[];
  connectors: string[];
  stages: WaferFabricationStage[];
  loop: { from: string; to: string; label: string; ariaLabel: string };
  sources: WaferFabricationSource[];
}

export function parseWaferFabricationCycleDocument(
  document: string,
  sourcePath?: string,
): WaferFabricationCycleContent;
