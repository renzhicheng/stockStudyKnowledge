import { parse } from "yaml";

const expectedStages = [
  {
    id: "01",
    kind: "packagedDeviceEntry",
    objectState: "packaged_device_with_external_terminals",
    connectionState: "not_connected",
    signalState: "not_applied",
    responseState: "not_observed",
    resultState: "unrecorded",
  },
  {
    id: "02",
    kind: "interfaceConnection",
    objectState: "packaged_device_with_external_terminals",
    connectionState: "external_terminals_connected_to_test_interface",
    signalState: "not_applied",
    responseState: "not_observed",
    resultState: "unrecorded",
  },
  {
    id: "03",
    kind: "signalExchange",
    objectState: "packaged_device_with_external_terminals",
    connectionState: "active_test_connection",
    signalState: "test_system_to_device_through_external_terminals",
    responseState: "device_to_test_system_through_external_terminals",
    resultState: "response_observed_not_recorded",
  },
  {
    id: "04",
    kind: "resultRecord",
    objectState: "packaged_device_with_external_terminals",
    connectionState: "test_connection_complete",
    signalState: "test_complete",
    responseState: "response_measured_and_compared",
    resultState: "current_test_result_recorded",
  },
];

const expectedBoundaries = [
  "post_package_not_wafer_test",
  "electrical_test_not_reliability_validation",
  "result_not_automatic_shipping_approval",
  "not_terminal_device_validation",
  "packaged_object_remains_packaged",
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid final testing content "${sourcePath}": ${reason}`);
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

export function parseFinalTestingDocument(
  document,
  sourcePath = "content/final-testing.md",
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
  if (id !== "final-testing") {
    invalid(sourcePath, 'id must be the stable value "final-testing"');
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
      "packagedDevice",
      "externalTerminals",
      "testInterface",
      "testSystem",
      "inputSignal",
      "returnedResponse",
      "measuredResponse",
      "currentResult",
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
      "stages must contain exactly four ordered final testing stages",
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
        "connectionState",
        "signalState",
        "responseState",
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
      "objectState",
      "connectionState",
      "signalState",
      "responseState",
      "resultState",
    ]) {
      if (stage[stateField] !== expected[stateField]) {
        const explanation =
          stateField === "objectState"
            ? "the test object must remain a packaged device with external terminals"
            : stateField === "connectionState"
              ? "preserve the external-terminal to test-interface connection sequence"
              : stateField === "signalState"
                ? "preserve the test-system to packaged-device input direction"
                : stateField === "responseState"
                  ? "preserve the packaged-device to test-system return direction and measurement"
                  : "record a current test result without claiming automatic shipment approval";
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
      "boundaries must contain exactly five required conceptual boundaries",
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
