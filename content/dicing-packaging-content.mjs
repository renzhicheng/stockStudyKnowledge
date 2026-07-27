import { parse } from "yaml";

const expectedStages = [
  {
    id: "01",
    kind: "targetSelection",
    objectState: "target_position_on_intact_wafer",
    dicingState: "not_started",
    attachmentState: "not_started",
    connectionState: "not_started",
    protectionState: "not_started",
    finalTestState: "not_started",
  },
  {
    id: "02",
    kind: "waferDicing",
    objectState: "wafer_during_dicing",
    dicingState: "along_dicing_streets_to_separate_dies",
    attachmentState: "not_started",
    connectionState: "not_started",
    protectionState: "not_started",
    finalTestState: "not_started",
  },
  {
    id: "03",
    kind: "separatedDie",
    objectState: "single_separated_die",
    dicingState: "die_separated",
    attachmentState: "die_fixed_to_package_carrier",
    connectionState: "not_started",
    protectionState: "not_started",
    finalTestState: "not_started",
  },
  {
    id: "04",
    kind: "externalConnection",
    objectState: "die_fixed_on_package_carrier",
    dicingState: "complete",
    attachmentState: "die_fixed_to_package_carrier",
    connectionState: "die_to_package_external_terminals",
    protectionState: "not_started",
    finalTestState: "not_started",
  },
  {
    id: "05",
    kind: "protectedPackage",
    objectState: "packaged_device_with_external_connection_and_protection",
    dicingState: "complete",
    attachmentState: "die_fixed_to_package_carrier",
    connectionState: "die_to_package_external_terminals",
    protectionState: "protective_structure_formed",
    finalTestState: "waiting_for_packaged_device_final_test",
  },
];

const expectedBoundaries = [
  "wafer_test_guides_selection_not_reliability",
  "dicing_separates_die",
  "packaging_carries_protects_connects",
  "packaging_does_not_repair",
  "neutral_interconnect",
  "final_test_next_stage",
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid dicing and packaging content "${sourcePath}": ${reason}`);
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

export function parseDicingPackagingDocument(
  document,
  sourcePath = "content/dicing-packaging.md",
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
  if (id !== "dicing-packaging") {
    invalid(sourcePath, 'id must be the stable value "dicing-packaging"');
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
      "intactWafer",
      "selectedPosition",
      "dicingStreet",
      "separatedDie",
      "packageCarrier",
      "externalTerminal",
      "neutralConnection",
      "protectiveStructure",
      "finalTest",
    ],
    "diagramLabels",
    sourcePath,
  );
  const connectors = readStringList(root.connectors, "connectors", sourcePath);
  if (connectors.length !== expectedStages.length - 1) {
    invalid(
      sourcePath,
      "connectors must contain exactly four direction labels between the five stages",
    );
  }

  const rawStages = requiredArray(root.stages, "stages", sourcePath);
  if (rawStages.length !== expectedStages.length) {
    invalid(
      sourcePath,
      "stages must contain exactly five ordered dicing and packaging stages",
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
        "objectState",
        "dicingState",
        "attachmentState",
        "connectionState",
        "protectionState",
        "finalTestState",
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
      "objectState",
      "dicingState",
      "attachmentState",
      "connectionState",
      "protectionState",
      "finalTestState",
    ]) {
      if (stage[stateField] !== expected[stateField]) {
        const explanation =
          stateField === "objectState"
            ? "preserve the complete-wafer to single-die to packaged-device object sequence"
            : stateField === "dicingState"
              ? "preserve separation along dicing streets before packaging"
              : stateField === "attachmentState"
                ? "the die must be separated before it is fixed to the package carrier"
                : stateField === "connectionState"
                  ? "the connection must run between the fixed die and package external terminals"
                  : stateField === "protectionState"
                    ? "the protective structure may only appear in the final packaged-device stage"
                    : "packaging must hand off to, not claim completion of, packaged-device final testing";
        invalid(
          sourcePath,
          `${field}.${stateField} must remain "${expected[stateField]}" to ${explanation}`,
        );
      }
    }
    return stage;
  });

  const rawBoundaries = requiredArray(root.boundaries, "boundaries", sourcePath);
  if (rawBoundaries.length !== expectedBoundaries.length) {
    invalid(
      sourcePath,
      "boundaries must contain exactly six required conceptual boundaries",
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
    boundaries,
    sources,
  };
}
