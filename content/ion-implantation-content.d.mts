export interface IonImplantationStage {
  id: string;
  kind: string;
  code: string;
  title: string;
  description: string;
  ariaLabel: string;
  maskStates: string[];
  ionStates: string[];
  implantStates: string[];
  materialStates: string[];
}

export interface IonImplantationSource {
  organization: string;
  title: string;
  url: string;
  accessedAt: string;
  supports: string;
}

export interface IonImplantationContent {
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
  layerLabels: {
    mask: string;
    ion: string;
    implant: string;
    material: string;
  };
  stateLabels: Record<string, string>;
  connectors: string[];
  stages: IonImplantationStage[];
  roleBoundary: { title: string; description: string };
  maskBoundary: { title: string; description: string };
  nextBoundary: { title: string; description: string };
  sources: IonImplantationSource[];
}

export function parseIonImplantationDocument(
  document: string,
  sourcePath?: string,
): IonImplantationContent;
