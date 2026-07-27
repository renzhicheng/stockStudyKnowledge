export interface LithographyStep {
  id: string;
  code: string;
  title: string;
  description: string;
  ariaLabel: string;
  visualLabels: string[];
}

export interface LithographyRelation {
  kind: string;
  label: string;
  title: string;
  description: string;
}

export interface LithographySource {
  organization: string;
  title: string;
  url: string;
  accessedAt: string;
  supports: string;
}

export interface LithographyContent {
  id: string;
  title: { zh: string; en: string };
  definition: string;
  location: { stage: string; label: string };
  status: {
    code: string;
    label: string;
    reviewCode: string;
    reviewLabel: string;
  };
  scope: {
    beforeExample: string;
    example: string;
    afterExample: string;
    caveat: string;
  };
  diagram: {
    waferLabel: string;
    simplifiedLabel: string;
    openingLabel: string;
  };
  relationsSummary: string;
  steps: LithographyStep[];
  output: { label: string; title: string; description: string };
  relations: LithographyRelation[];
  misconception: { title: string; description: string };
  sources: LithographySource[];
}

export function parseLithographyDocument(
  document: string,
  sourcePath?: string,
): LithographyContent;
