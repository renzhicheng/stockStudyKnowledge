export interface ThinFilmDepositionContent {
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
  layerLabels: {
    incoming: string;
    film: string;
    pending: string;
    wafer: string;
    selection: string;
  };
  connectors: string[];
  stages: Array<{
    id: string;
    kind: string;
    code: string;
    title: string;
    description: string;
    ariaLabel: string;
    materialState: string;
  }>;
  concepts: Record<
    "deposition" | "result" | "lithography" | "etching" | "photoresist",
    { code: string; title: string; description: string }
  >;
  boundaryNotes: string[];
  sources: Array<{
    organization: string;
    title: string;
    url: string;
    accessedAt: string;
    supports: string;
  }>;
}

export function parseThinFilmDepositionDocument(
  document: string,
  sourcePath?: string,
): ThinFilmDepositionContent;
