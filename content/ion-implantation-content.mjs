import { parse } from "yaml";

const expectedPositionLabels = ["P1", "P2", "P3", "P4", "P5"];
const expectedMaskStates = [
  "covered",
  "opening",
  "covered",
  "opening",
  "covered",
];
const expectedBlockedIonStates = [
  "blocked",
  "entering",
  "blocked",
  "entering",
  "blocked",
];
const expectedEnteredIonStates = [
  "blocked",
  "entered",
  "blocked",
  "entered",
  "blocked",
];
const expectedImplantStates = [
  "unimplanted",
  "implanted",
  "unimplanted",
  "implanted",
  "unimplanted",
];
const expectedStages = [
  { id: "01", kind: "maskPattern" },
  { id: "02", kind: "ionPath" },
  { id: "03", kind: "implantedRegions" },
  { id: "04", kind: "materialContinuity" },
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid ion implantation content "${sourcePath}": ${reason}`);
}

function requiredObject(value, field, sourcePath) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    invalid(sourcePath, `${field} must be an object`);
  }

  return value;
}

function requiredArray(value, field, sourcePath) {
  if (!Array.isArray(value)) {
    invalid(sourcePath, `${field} must be an array`);
  }

  return value;
}

function requiredString(value, field, sourcePath) {
  if (typeof value !== "string" || value.trim() === "") {
    invalid(sourcePath, `${field} is required and must be a non-empty string`);
  }

  return value.trim();
}

function readFields(object, fields, prefix, sourcePath) {
  return Object.fromEntries(
    fields.map((field) => [
      field,
      requiredString(object[field], `${prefix}.${field}`, sourcePath),
    ]),
  );
}

function readStringList(value, field, sourcePath) {
  return requiredArray(value, field, sourcePath).map((item, index) =>
    requiredString(item, `${field}[${index}]`, sourcePath),
  );
}

function readStateList(
  value,
  field,
  allowedStates,
  positionLabels,
  sourcePath,
) {
  const states = readStringList(value, field, sourcePath);
  if (states.length !== positionLabels.length) {
    invalid(sourcePath, `${field} must contain one state for each fixed position`);
  }
  states.forEach((state, index) => {
    if (!allowedStates.includes(state)) {
      invalid(
        sourcePath,
        `${field}[${index}] must be one of ${allowedStates.join(" or ")}`,
      );
    }
  });

  return states;
}

function validateUrl(value, field, sourcePath) {
  const url = requiredString(value, field, sourcePath);

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      invalid(sourcePath, `${field} must use http or https`);
    }
  } catch {
    invalid(sourcePath, `${field} must be a valid URL`);
  }

  return url;
}

function validateDate(value, field, sourcePath) {
  const date = requiredString(value, field, sourcePath);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    invalid(sourcePath, `${field} must use the YYYY-MM-DD format`);
  }

  return date;
}

function validateMapping(
  actual,
  expected,
  positions,
  stageKind,
  layer,
  expectation,
  sourcePath,
) {
  for (let index = 0; index < positions.length; index += 1) {
    if (actual[index] !== expected[index]) {
      invalid(
        sourcePath,
        `${layer} mapping mismatch at ${positions[index]} in ${stageKind}: ${expectation}`,
      );
    }
  }
}

export function parseIonImplantationDocument(
  document,
  sourcePath = "content/ion-implantation.md",
) {
  if (typeof document !== "string") {
    invalid(sourcePath, "document must be text");
  }

  const normalized = document.replaceAll("\r\n", "\n");
  if (!normalized.startsWith("---\n")) {
    invalid(sourcePath, "YAML front matter must start with ---");
  }

  const frontMatterEnd = normalized.indexOf("\n---\n", 4);
  if (frontMatterEnd === -1) {
    invalid(sourcePath, "YAML front matter must end with ---");
  }

  const yamlSource = normalized.slice(4, frontMatterEnd);
  const markdownSource = normalized.slice(frontMatterEnd + 5).trim();
  const definition = requiredString(
    markdownSource.replace(/\s*\n\s*/g, " "),
    "Markdown definition",
    sourcePath,
  );

  let parsed;
  try {
    parsed = parse(yamlSource);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    invalid(sourcePath, `YAML could not be parsed: ${message}`);
  }

  const root = requiredObject(parsed, "front matter", sourcePath);
  const id = requiredString(root.id, "id", sourcePath);
  if (id !== "ion-implantation") {
    invalid(sourcePath, 'id must be the stable value "ion-implantation"');
  }

  const title = readFields(
    requiredObject(root.title, "title", sourcePath),
    ["zh", "en"],
    "title",
    sourcePath,
  );
  const location = readFields(
    requiredObject(root.location, "location", sourcePath),
    ["label"],
    "location",
    sourcePath,
  );
  const status = readFields(
    requiredObject(root.status, "status", sourcePath),
    ["code", "label", "reviewCode", "reviewLabel"],
    "status",
    sourcePath,
  );
  if (status.code !== "prototype") {
    invalid(sourcePath, 'status.code must remain "prototype"');
  }
  if (status.reviewCode !== "pending_human_review") {
    invalid(
      sourcePath,
      'status.reviewCode must remain "pending_human_review"',
    );
  }

  const scope = readFields(
    requiredObject(root.scope, "scope", sourcePath),
    ["title", "description", "caveat"],
    "scope",
    sourcePath,
  );
  const mappingTitle = requiredString(
    root.mappingTitle,
    "mappingTitle",
    sourcePath,
  );
  const mappingSummary = requiredString(
    root.mappingSummary,
    "mappingSummary",
    sourcePath,
  );
  const positionAxisLabel = requiredString(
    root.positionAxisLabel,
    "positionAxisLabel",
    sourcePath,
  );

  const positionLabels = readStringList(
    root.positionLabels,
    "positionLabels",
    sourcePath,
  );
  if (
    positionLabels.length !== expectedPositionLabels.length ||
    positionLabels.some(
      (position, index) => position !== expectedPositionLabels[index],
    )
  ) {
    invalid(
      sourcePath,
      "positionLabels must preserve the fixed P1 through P5 cross-section positions",
    );
  }

  const layerLabels = readFields(
    requiredObject(root.layerLabels, "layerLabels", sourcePath),
    ["mask", "ion", "implant", "material"],
    "layerLabels",
    sourcePath,
  );
  const stateLabels = readFields(
    requiredObject(root.stateLabels, "stateLabels", sourcePath),
    [
      "covered",
      "opening",
      "notApplied",
      "blocked",
      "entering",
      "entered",
      "unimplanted",
      "implanted",
      "present",
    ],
    "stateLabels",
    sourcePath,
  );

  const connectors = readStringList(
    root.connectors,
    "connectors",
    sourcePath,
  );
  if (connectors.length !== 3) {
    invalid(
      sourcePath,
      "connectors must contain exactly three direction labels between the four stages",
    );
  }

  const rawStages = requiredArray(root.stages, "stages", sourcePath);
  if (rawStages.length !== expectedStages.length) {
    invalid(
      sourcePath,
      "stages must contain exactly four ordered ion implantation stages",
    );
  }

  const stages = rawStages.map((value, index) => {
    const field = `stages[${index}]`;
    const stage = requiredObject(value, field, sourcePath);
    const values = readFields(
      stage,
      ["id", "kind", "code", "title", "description", "ariaLabel"],
      field,
      sourcePath,
    );
    const expected = expectedStages[index];
    if (values.id !== expected.id || values.kind !== expected.kind) {
      invalid(
        sourcePath,
        `${field} must be the ordered ${expected.kind} stage with id ${expected.id}`,
      );
    }

    return {
      ...values,
      maskStates: readStateList(
        stage.maskStates,
        `${field}.maskStates`,
        ["covered", "opening"],
        positionLabels,
        sourcePath,
      ),
      ionStates: readStateList(
        stage.ionStates,
        `${field}.ionStates`,
        ["notApplied", "blocked", "entering", "entered"],
        positionLabels,
        sourcePath,
      ),
      implantStates: readStateList(
        stage.implantStates,
        `${field}.implantStates`,
        ["unimplanted", "implanted"],
        positionLabels,
        sourcePath,
      ),
      materialStates: readStateList(
        stage.materialStates,
        `${field}.materialStates`,
        ["present", "removed"],
        positionLabels,
        sourcePath,
      ),
    };
  });

  for (const stage of stages) {
    validateMapping(
      stage.maskStates,
      expectedMaskStates,
      positionLabels,
      stage.kind,
      "mask",
      "P1, P3, and P5 must be covered while P2 and P4 remain openings",
      sourcePath,
    );
    validateMapping(
      stage.materialStates,
      Array(positionLabels.length).fill("present"),
      positionLabels,
      stage.kind,
      "material",
      "wafer material must remain present at every position",
      sourcePath,
    );
  }

  const [maskPattern, ionPath, implantedRegions, materialContinuity] = stages;
  validateMapping(
    maskPattern.ionStates,
    Array(positionLabels.length).fill("notApplied"),
    positionLabels,
    maskPattern.kind,
    "ion",
    "ions must not appear before implantation begins",
    sourcePath,
  );
  validateMapping(
    maskPattern.implantStates,
    Array(positionLabels.length).fill("unimplanted"),
    positionLabels,
    maskPattern.kind,
    "implant",
    "all positions must start unimplanted",
    sourcePath,
  );
  validateMapping(
    ionPath.ionStates,
    expectedBlockedIonStates,
    positionLabels,
    ionPath.kind,
    "ion",
    "covered positions must block ions and openings must let ions enter",
    sourcePath,
  );
  validateMapping(
    ionPath.implantStates,
    Array(positionLabels.length).fill("unimplanted"),
    positionLabels,
    ionPath.kind,
    "implant",
    "the simplified implanted regions appear only in the next stage",
    sourcePath,
  );

  for (const stage of [implantedRegions, materialContinuity]) {
    validateMapping(
      stage.ionStates,
      expectedEnteredIonStates,
      positionLabels,
      stage.kind,
      "ion",
      "covered positions must remain blocked and opening positions must show entered ions",
      sourcePath,
    );
    validateMapping(
      stage.implantStates,
      expectedImplantStates,
      positionLabels,
      stage.kind,
      "implant",
      "only P2 and P4 may contain implanted regions",
      sourcePath,
    );
  }

  const roleBoundary = readFields(
    requiredObject(root.roleBoundary, "roleBoundary", sourcePath),
    ["title", "description"],
    "roleBoundary",
    sourcePath,
  );
  const maskBoundary = readFields(
    requiredObject(root.maskBoundary, "maskBoundary", sourcePath),
    ["title", "description"],
    "maskBoundary",
    sourcePath,
  );
  const nextBoundary = readFields(
    requiredObject(root.nextBoundary, "nextBoundary", sourcePath),
    ["title", "description"],
    "nextBoundary",
    sourcePath,
  );

  if (root.sources === undefined) {
    invalid(
      sourcePath,
      "sources is required and must contain at least two structurally complete sources",
    );
  }
  const rawSources = requiredArray(root.sources, "sources", sourcePath);
  if (rawSources.length < 2) {
    invalid(
      sourcePath,
      "sources must contain at least two structurally complete sources",
    );
  }
  const sources = rawSources.map((value, index) => {
    const field = `sources[${index}]`;
    const source = requiredObject(value, field, sourcePath);

    return {
      organization: requiredString(
        source.organization,
        `${field}.organization`,
        sourcePath,
      ),
      title: requiredString(source.title, `${field}.title`, sourcePath),
      url: validateUrl(source.url, `${field}.url`, sourcePath),
      accessedAt: validateDate(
        source.accessedAt,
        `${field}.accessedAt`,
        sourcePath,
      ),
      supports: requiredString(
        source.supports,
        `${field}.supports`,
        sourcePath,
      ),
    };
  });

  return {
    id,
    title,
    definition,
    location,
    status,
    scope,
    mappingTitle,
    mappingSummary,
    positionAxisLabel,
    positionLabels,
    layerLabels,
    stateLabels,
    connectors,
    stages,
    roleBoundary,
    maskBoundary,
    nextBoundary,
    sources,
  };
}
