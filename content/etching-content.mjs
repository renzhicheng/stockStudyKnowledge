import { parse } from "yaml";

const expectedPositionLabels = ["P1", "P2", "P3", "P4", "P5"];
const expectedStages = [
  {
    id: "01",
    kind: "resistPattern",
    allowedStates: ["covered", "opening"],
  },
  {
    id: "02",
    kind: "materialExposure",
    allowedStates: ["protected", "exposed"],
  },
  {
    id: "03",
    kind: "etchDirection",
    allowedStates: ["shielded", "etching"],
  },
  {
    id: "04",
    kind: "materialResult",
    allowedStates: ["retained", "removed"],
  },
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid etching content "${sourcePath}": ${reason}`);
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

export function parseEtchingDocument(
  document,
  sourcePath = "content/etching.md",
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
  if (id !== "etching") {
    invalid(sourcePath, 'id must be the stable value "etching"');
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

  const stateLabels = readFields(
    requiredObject(root.stateLabels, "stateLabels", sourcePath),
    [
      "covered",
      "opening",
      "protected",
      "exposed",
      "shielded",
      "etching",
      "retained",
      "removed",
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
      "connectors must contain exactly three direction labels between the four mapping stages",
    );
  }

  const rawStages = requiredArray(root.stages, "stages", sourcePath);
  if (rawStages.length !== expectedStages.length) {
    invalid(
      sourcePath,
      "stages must contain exactly four ordered cross-section mapping stages",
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
        `${field} must be the ordered ${expected.kind} mapping stage with id ${expected.id}`,
      );
    }

    const states = readStringList(stage.states, `${field}.states`, sourcePath);
    if (states.length !== positionLabels.length) {
      invalid(
        sourcePath,
        `${field}.states must contain one state for each fixed position`,
      );
    }
    states.forEach((state, stateIndex) => {
      if (!expected.allowedStates.includes(state)) {
        invalid(
          sourcePath,
          `${field}.states[${stateIndex}] must be one of ${expected.allowedStates.join(" or ")}`,
        );
      }
    });

    return { ...values, states };
  });

  const [resistStage, exposureStage, directionStage, resultStage] = stages;
  if (
    !resistStage.states.includes("covered") ||
    !resistStage.states.includes("opening")
  ) {
    invalid(
      sourcePath,
      "stages[0].states must include both covered and opening positions",
    );
  }

  for (let index = 0; index < positionLabels.length; index += 1) {
    const opening = resistStage.states[index] === "opening";
    const exposed = exposureStage.states[index] === "exposed";
    const etching = directionStage.states[index] === "etching";
    const removed = resultStage.states[index] === "removed";
    if (opening !== exposed) {
      invalid(
        sourcePath,
        `mapping mismatch at ${positionLabels[index]}: photoresist openings must match exposed material positions`,
      );
    }
    if (exposed !== etching) {
      invalid(
        sourcePath,
        `mapping mismatch at ${positionLabels[index]}: exposed material positions must match etch direction positions`,
      );
    }
    if (etching !== removed) {
      invalid(
        sourcePath,
        `mapping mismatch at ${positionLabels[index]}: etch direction positions must match removed material positions`,
      );
    }
  }

  const roleBoundary = readFields(
    requiredObject(root.roleBoundary, "roleBoundary", sourcePath),
    ["title", "description"],
    "roleBoundary",
    sourcePath,
  );
  const nextStep = readFields(
    requiredObject(root.nextStep, "nextStep", sourcePath),
    ["label", "title", "description", "action"],
    "nextStep",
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
    stateLabels,
    connectors,
    stages,
    roleBoundary,
    nextStep,
    sources,
  };
}
