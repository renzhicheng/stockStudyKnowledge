import { parse } from "yaml";

const expectedPositionLabels = ["P1", "P2", "P3", "P4", "P5"];
const expectedStages = [
  {
    id: "01",
    kind: "designTarget",
    allowedStates: ["target", "background"],
  },
  {
    id: "02",
    kind: "maskLayout",
    allowedStates: ["clear", "opaque"],
  },
  {
    id: "03",
    kind: "passedLight",
    allowedStates: ["passed", "blocked"],
  },
  {
    id: "04",
    kind: "resistExposure",
    allowedStates: ["exposed", "unexposed"],
  },
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid photomask content "${sourcePath}": ${reason}`);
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

function readStringList(value, field, sourcePath) {
  return requiredArray(value, field, sourcePath).map((item, index) =>
    requiredString(item, `${field}[${index}]`, sourcePath),
  );
}

export function parsePhotomaskDocument(
  document,
  sourcePath = "content/photomask.md",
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
  if (id !== "photomask") {
    invalid(sourcePath, 'id must be the stable value "photomask"');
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
  const mappingSummary = requiredString(
    root.mappingSummary,
    "mappingSummary",
    sourcePath,
  );
  const mappingTitle = requiredString(
    root.mappingTitle,
    "mappingTitle",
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
      "positionLabels must preserve the fixed P1 through P5 mapping positions",
    );
  }

  const stateLabels = readFields(
    requiredObject(root.stateLabels, "stateLabels", sourcePath),
    [
      "target",
      "background",
      "clear",
      "opaque",
      "passed",
      "blocked",
      "exposed",
      "unexposed",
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
      "stages must contain exactly four ordered mapping stages",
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

  const [designStage, maskStage, lightStage, exposureStage] = stages;
  if (
    !designStage.states.includes("target") ||
    !designStage.states.includes("background")
  ) {
    invalid(
      sourcePath,
      "stages[0].states must include both target and background positions",
    );
  }
  for (let index = 0; index < positionLabels.length; index += 1) {
    const target = designStage.states[index] === "target";
    const clear = maskStage.states[index] === "clear";
    const passed = lightStage.states[index] === "passed";
    const exposed = exposureStage.states[index] === "exposed";
    if (target !== clear) {
      invalid(
        sourcePath,
        `mapping mismatch at ${positionLabels[index]}: design target positions must map to clear mask positions`,
      );
    }
    if (clear !== passed) {
      invalid(
        sourcePath,
        `mapping mismatch at ${positionLabels[index]}: clear mask positions must map to passed light`,
      );
    }
    if (passed !== exposed) {
      invalid(
        sourcePath,
        `mapping mismatch at ${positionLabels[index]}: passed light positions must match photoresist exposure positions`,
      );
    }
  }

  const roleBoundary = readFields(
    requiredObject(root.roleBoundary, "roleBoundary", sourcePath),
    ["title", "description"],
    "roleBoundary",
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
    mappingSummary,
    mappingTitle,
    positionAxisLabel,
    positionLabels,
    stateLabels,
    connectors,
    stages,
    roleBoundary,
    sources,
  };
}
