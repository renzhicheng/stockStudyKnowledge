import { readFile, rm } from "node:fs/promises";
import { parseDicingPackagingDocument } from "../content/dicing-packaging-content.mjs";
import { parseEtchingDocument } from "../content/etching-content.mjs";
import { parseFinalTestingDocument } from "../content/final-testing-content.mjs";
import { parseIonImplantationDocument } from "../content/ion-implantation-content.mjs";
import { parseLithographyDocument } from "../content/lithography-content.mjs";
import { parseLithographyEquipmentDocument } from "../content/lithography-equipment-content.mjs";
import { parseMetrologyInspectionDocument } from "../content/metrology-inspection-content.mjs";
import { parsePhotomaskDocument } from "../content/photomask-content.mjs";
import { parsePhotoresistDocument } from "../content/photoresist-content.mjs";
import { parseResistRemovalCleaningDocument } from "../content/resist-removal-cleaning-content.mjs";
import { parseSystemIntegrationDocument } from "../content/system-integration-content.mjs";
import { parseThinFilmDepositionDocument } from "../content/thin-film-deposition-content.mjs";
import { parseWaferFabricationCycleDocument } from "../content/wafer-fabrication-cycle-content.mjs";
import { parseWaferTestingDocument } from "../content/wafer-testing-content.mjs";

const contentUrl = new URL("../content/lithography.md", import.meta.url);
const equipmentContentUrl = new URL(
  "../content/lithography-equipment.md",
  import.meta.url,
);
const photoresistContentUrl = new URL(
  "../content/photoresist.md",
  import.meta.url,
);
const photomaskContentUrl = new URL("../content/photomask.md", import.meta.url);
const etchingContentUrl = new URL("../content/etching.md", import.meta.url);
const cleanupContentUrl = new URL(
  "../content/resist-removal-cleaning.md",
  import.meta.url,
);
const ionImplantationContentUrl = new URL(
  "../content/ion-implantation.md",
  import.meta.url,
);
const waferFabricationCycleContentUrl = new URL(
  "../content/wafer-fabrication-cycle.md",
  import.meta.url,
);
const thinFilmDepositionContentUrl = new URL(
  "../content/thin-film-deposition.md",
  import.meta.url,
);
const metrologyInspectionContentUrl = new URL(
  "../content/metrology-inspection.md",
  import.meta.url,
);
const waferTestingContentUrl = new URL(
  "../content/wafer-testing.md",
  import.meta.url,
);
const dicingPackagingContentUrl = new URL(
  "../content/dicing-packaging.md",
  import.meta.url,
);
const finalTestingContentUrl = new URL(
  "../content/final-testing.md",
  import.meta.url,
);
const systemIntegrationContentUrl = new URL(
  "../content/system-integration.md",
  import.meta.url,
);

await rm(new URL("../dist/", import.meta.url), {
  recursive: true,
  force: true,
});

const [
  source,
  equipmentSource,
  photoresistSource,
  photomaskSource,
  etchingSource,
  cleanupSource,
  ionImplantationSource,
  waferFabricationCycleSource,
  thinFilmDepositionSource,
  metrologyInspectionSource,
  waferTestingSource,
  dicingPackagingSource,
  finalTestingSource,
  systemIntegrationSource,
] =
  await Promise.all([
    readFile(contentUrl, "utf8"),
    readFile(equipmentContentUrl, "utf8"),
    readFile(photoresistContentUrl, "utf8"),
    readFile(photomaskContentUrl, "utf8"),
    readFile(etchingContentUrl, "utf8"),
    readFile(cleanupContentUrl, "utf8"),
    readFile(ionImplantationContentUrl, "utf8"),
    readFile(waferFabricationCycleContentUrl, "utf8"),
    readFile(thinFilmDepositionContentUrl, "utf8"),
    readFile(metrologyInspectionContentUrl, "utf8"),
    readFile(waferTestingContentUrl, "utf8"),
    readFile(dicingPackagingContentUrl, "utf8"),
    readFile(finalTestingContentUrl, "utf8"),
    readFile(systemIntegrationContentUrl, "utf8"),
  ]);
parseLithographyDocument(source, "content/lithography.md");
parseLithographyEquipmentDocument(
  equipmentSource,
  "content/lithography-equipment.md",
);
parsePhotoresistDocument(photoresistSource, "content/photoresist.md");
parsePhotomaskDocument(photomaskSource, "content/photomask.md");
parseEtchingDocument(etchingSource, "content/etching.md");
parseResistRemovalCleaningDocument(
  cleanupSource,
  "content/resist-removal-cleaning.md",
);
parseIonImplantationDocument(
  ionImplantationSource,
  "content/ion-implantation.md",
);
parseWaferFabricationCycleDocument(
  waferFabricationCycleSource,
  "content/wafer-fabrication-cycle.md",
);
parseThinFilmDepositionDocument(
  thinFilmDepositionSource,
  "content/thin-film-deposition.md",
);
parseMetrologyInspectionDocument(
  metrologyInspectionSource,
  "content/metrology-inspection.md",
);
parseWaferTestingDocument(
  waferTestingSource,
  "content/wafer-testing.md",
);
parseDicingPackagingDocument(
  dicingPackagingSource,
  "content/dicing-packaging.md",
);
parseFinalTestingDocument(
  finalTestingSource,
  "content/final-testing.md",
);
parseSystemIntegrationDocument(
  systemIntegrationSource,
  "content/system-integration.md",
);
