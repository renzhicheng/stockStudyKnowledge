import { parse } from "yaml";

const expectedStages = [
  {
    id: "01",
    kind: "intactWafer",
    waferState: "intact_uncut",
    probeState: "not_contacting",
    signalState: "not_applied",
    resultState: "unrecorded",
  },
  {
    id: "02",
    kind: "probeContact",
    waferState: "intact_uncut",
    probeState: "contacting_current_die",
    signalState: "not_applied",
    resultState: "unrecorded",
  },
  {
    id: "03",
    kind: "electricalTest",
    waferState: "intact_uncut",
    probeState: "contacting_current_die",
    signalState: "tester_to_die_and_response_back",
    resultState: "response_observed",
  },
  {
    id: "04",
    kind: "waferMapRecord",
    waferState: "intact_uncut",
    probeState: "contact_complete",
    signalState: "test_complete",
    resultState: "recorded_to_simplified_wafer_map",
  },
];

const expectedBoundaries = [
  "metrology_inspection_vs_electrical_test",
  "before_dicing_and_packaging",
  "final_test_after_packaging",
  "not_full_reliability_guarantee",
  "does_not_auto_fix",
  "not_production_data",
  "not_physical_ink_mark",
  "not_automatic_yield_release_disposition",
];

const allowedMapStates = new Set([
  "passed",
  "pending",
  "unrecorded",
  "current_pass",
]);

function invalid(sourcePath, reason) {
  throw new Error(`Invalid wafer testing content "${sourcePath}": ${reason}`);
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
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    invalid(sourcePath, `${field} must be a valid URL`);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    invalid(sourcePath, `${field} must use http or https`);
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

export function parseWaferTestingDocument(
  document,
  sourcePath = "content/wafer-testing.md",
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
  const definition = requiredString(
    normalized.slice(frontMatterEnd + 5).trim().replace(/\s*\n\s*/g, " "),
    "Markdown definition",
    sourcePath,
  );

  let parsed;
  try {
    parsed = parse(yamlSource);
  } catch (error) {
    invalid(
      sourcePath,
      `YAML could not be parsed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const root = requiredObject(parsed, "front matter", sourcePath);
  const id = requiredString(root.id, "id", sourcePath);
  if (id !== "wafer-testing") {
    invalid(sourcePath, 'id must be the stable value "wafer-testing"');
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
  const processTitle = requiredString(
    root.processTitle,
    "processTitle",
    sourcePath,
  );
  const processSummary = requiredString(
    root.processSummary,
    "processSummary",
    sourcePath,
  );
  const diagramLabels = readFields(
    requiredObject(root.diagramLabels, "diagramLabels", sourcePath),
    [
      "wafer",
      "die",
      "currentDie",
      "probe",
      "tester",
      "appliedSignal",
      "returnedResponse",
      "recorded",
    ],
    "diagramLabels",
    sourcePath,
  );
  const connectors = readStringList(root.connectors, "connectors", sourcePath);
  if (connectors.length !== expectedStages.length - 1) {
    invalid(
      sourcePath,
      "connectors must contain exactly three direction labels between the four stages",
    );
  }

  const rawStages = requiredArray(root.stages, "stages", sourcePath);
  if (rawStages.length !== expectedStages.length) {
    invalid(
      sourcePath,
      "stages must contain exactly four ordered wafer testing stages",
    );
  }
  const stages = rawStages.map((value, index) => {
    const field = `stages[${index}]`;
    const stage = readFields(
      requiredObject(value, field, sourcePath),
      [
        "id",
        "kind",
        "code",
        "title",
        "description",
        "ariaLabel",
        "waferState",
        "probeState",
        "signalState",
        "resultState",
      ],
      field,
      sourcePath,
    );
    const expected = expectedStages[index];
    if (stage.id !== expected.id || stage.kind !== expected.kind) {
      invalid(
        sourcePath,
        `${field} must be the ordered ${expected.kind} stage with id ${expected.id}`,
      );
    }
    for (const stateField of [
      "waferState",
      "probeState",
      "signalState",
      "resultState",
    ]) {
      if (stage[stateField] !== expected[stateField]) {
        const explanation =
          stateField === "waferState"
            ? "the wafer must remain intact until testing is recorded"
            : stateField === "probeState"
              ? "preserve the probe-contact sequence"
              : stateField === "signalState"
                ? "preserve the tester-to-die signal and die-to-tester response direction"
                : "preserve the result-recording sequence";
        invalid(
          sourcePath,
          `${field}.${stateField} must remain "${expected[stateField]}" to ${explanation}`,
        );
      }
    }
    return stage;
  });

  const rawWaferMap = requiredObject(root.waferMap, "waferMap", sourcePath);
  const waferMap = readFields(
    rawWaferMap,
    ["title", "description", "currentCell"],
    "waferMap",
    sourcePath,
  );
  if (waferMap.currentCell !== "D07") {
    invalid(
      sourcePath,
      'waferMap.currentCell must remain "D07" to identify the single current result location',
    );
  }
  waferMap.legend = readFields(
    requiredObject(rawWaferMap.legend, "waferMap.legend", sourcePath),
    ["passed", "pending", "unrecorded", "current"],
    "waferMap.legend",
    sourcePath,
  );
  waferMap.cells = readStringList(
    rawWaferMap.cells,
    "waferMap.cells",
    sourcePath,
  );
  if (waferMap.cells.length !== 16) {
    invalid(
      sourcePath,
      "waferMap.cells must contain exactly sixteen simplified die positions",
    );
  }
  waferMap.cells.forEach((state, index) => {
    if (!allowedMapStates.has(state)) {
      invalid(
        sourcePath,
        `waferMap.cells[${index}] has unsupported state "${state}"; the map may only record passed, pending, unrecorded or current_pass states`,
      );
    }
  });
  if (
    waferMap.cells.filter((state) => state === "current_pass").length !== 1
  ) {
    invalid(
      sourcePath,
      "waferMap.cells must contain exactly one current_pass result location",
    );
  }
  for (const requiredState of ["passed", "pending", "unrecorded"]) {
    if (!waferMap.cells.includes(requiredState)) {
      invalid(
        sourcePath,
        `waferMap.cells must include at least one "${requiredState}" state to keep the simplified result legend meaningful`,
      );
    }
  }

  const rawBoundaries = requiredArray(root.boundaries, "boundaries", sourcePath);
  if (rawBoundaries.length !== expectedBoundaries.length) {
    invalid(
      sourcePath,
      "boundaries must contain exactly eight required conceptual boundaries",
    );
  }
  const boundaries = rawBoundaries.map((value, index) => {
    const field = `boundaries[${index}]`;
    const boundary = readFields(
      requiredObject(value, field, sourcePath),
      ["code", "title", "description"],
      field,
      sourcePath,
    );
    if (boundary.code !== expectedBoundaries[index]) {
      invalid(
        sourcePath,
        `${field}.code must remain "${expectedBoundaries[index]}"`,
      );
    }
    return boundary;
  });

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
      ...readFields(
        source,
        ["organization", "title", "supports"],
        field,
        sourcePath,
      ),
      url: validateUrl(source.url, `${field}.url`, sourcePath),
      accessedAt: validateDate(
        source.accessedAt,
        `${field}.accessedAt`,
        sourcePath,
      ),
    };
  });
  if (new Set(sources.map((source) => source.url)).size !== sources.length) {
    invalid(sourcePath, "sources must use distinct URLs");
  }

  return {
    id,
    title,
    definition,
    location,
    status,
    scope,
    processTitle,
    processSummary,
    diagramLabels,
    connectors,
    stages,
    waferMap,
    boundaries,
    sources,
  };
}
