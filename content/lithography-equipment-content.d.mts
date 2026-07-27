export interface LithographyEquipmentChainItem {
  id: string;
  kind: string;
  code: string;
  title: string;
  description: string;
  ariaLabel: string;
  visualLabels: string[];
}

export interface LithographyEquipmentSource {
  organization: string;
  title: string;
  url: string;
  accessedAt: string;
  supports: string;
}

export interface LithographyEquipmentContent {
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
  distinction: {
    processLabel: string;
    processTitle: string;
    processDescription: string;
    connectorLabel: string;
    equipmentLabel: string;
    equipmentTitle: string;
    equipmentDescription: string;
  };
  chainSummary: string;
  chain: LithographyEquipmentChainItem[];
  conclusion: { title: string; description: string };
  sources: LithographyEquipmentSource[];
}

export function parseLithographyEquipmentDocument(
  document: string,
  sourcePath?: string,
): LithographyEquipmentContent;
