import { parse } from "yaml";

const expectedStages = [
  {
    id: "01",
    kind: "packagedChipEntry",
    objectState: "packaged_chip_entering_system_integration",
    connectionState: "not_connected",
    powerSignalState: "not_supplied",
    collaborationState: "chip_only_not_complete_device",
    functionState: "not_formed",
  },
  {
    id: "02",
    kind: "boardModuleConnection",
    objectState: "packaged_chip_on_circuit_board_or_module",
    connectionState: "external_terminals_to_board_or_module",
    powerSignalState: "connection_ready",
    collaborationState: "chip_and_board_or_module_distinct",
    functionState: "not_formed",
  },
  {
    id: "03",
    kind: "poweredDataExchange",
    objectState: "packaged_chip_within_hardware_system",
    connectionState: "active_board_or_module_connection",
    powerSignalState: "power_and_necessary_signals_to_chip",
    collaborationState: "chip_exchanges_data_with_other_devices",
    functionState: "hardware_capabilities_available",
  },
  {
    id: "04",
    kind: "hardwareSoftwareFunction",
    objectState: "packaged_chip_as_one_part_of_terminal_system",
    connectionState: "integrated_hardware_connections",
    powerSignalState: "operating_power_signals_and_data",
    collaborationState: "hardware_and_software_cooperate",
    functionState: "terminal_function_presented",
  },
];

const expectedBoundaries = [
  "chip_not_board_or_module",
  "chip_not_complete_terminal_device",
  "final_test_not_system_validation",
  "integration_not_chip_manufacturing",
  "no_system_certification_or_shipping_claim",
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid system integration content "${sourcePath}": ${reason}`);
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

export function parseSystemIntegrationDocument(
  document,
  sourcePath = "content/system-integration.md",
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
  if (id !== "system-integration") {
    invalid(sourcePath, 'id must be the stable value "system-integration"');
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
  const endpoint = readFields(
    requiredObject(root.endpoint, "endpoint", sourcePath),
    ["code", "label", "description"],
    "endpoint",
    sourcePath,
  );
  if (endpoint.code !== "ten_stage_route_endpoint") {
    invalid(
      sourcePath,
      'endpoint.code must remain "ten_stage_route_endpoint"; stage 10 is the route endpoint',
    );
  }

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
      "packagedChip",
      "externalTerminals",
      "circuitBoardOrModule",
      "power",
      "necessarySignals",
      "otherDevices",
      "dataExchange",
      "hardware",
      "software",
      "terminalFunction",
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
      "stages must contain exactly four ordered system integration stages",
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
        "powerSignalState",
        "collaborationState",
        "functionState",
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
      "powerSignalState",
      "collaborationState",
      "functionState",
    ]) {
      if (stage[stateField] !== expected[stateField]) {
        const explanation =
          stateField === "objectState"
            ? "start with a packaged chip and preserve its role as one part of the terminal system"
            : stateField === "connectionState"
              ? "preserve the external-terminal to board-or-module connection direction"
              : stateField === "powerSignalState"
                ? "preserve power and necessary signal delivery from the board or module to the chip"
                : stateField === "collaborationState"
                  ? "include other-device data exchange before hardware and software cooperate"
                  : "form a terminal function through system cooperation without claiming the chip alone is the device";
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
    endpoint,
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
