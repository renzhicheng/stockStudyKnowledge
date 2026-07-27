import { parse } from "yaml";

const expectedChainIds = ["01", "02", "03", "04"];
const expectedChainKinds = [
  "lightSource",
  "mask",
  "projectionOptics",
  "waferStageAndResist",
];
const expectedVisualLabelCounts = [2, 2, 2, 3];

function invalid(sourcePath, reason) {
  throw new Error(
    `Invalid lithography equipment content "${sourcePath}": ${reason}`,
  );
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

export function parseLithographyEquipmentDocument(
  document,
  sourcePath = "content/lithography-equipment.md",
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
  if (id !== "lithography-equipment") {
    invalid(sourcePath, 'id must be the stable value "lithography-equipment"');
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

  const distinction = readFields(
    requiredObject(root.distinction, "distinction", sourcePath),
    [
      "processLabel",
      "processTitle",
      "processDescription",
      "connectorLabel",
      "equipmentLabel",
      "equipmentTitle",
      "equipmentDescription",
    ],
    "distinction",
    sourcePath,
  );
  const chainSummary = requiredString(
    root.chainSummary,
    "chainSummary",
    sourcePath,
  );

  const rawChain = requiredArray(root.chain, "chain", sourcePath);
  if (rawChain.length !== expectedChainIds.length) {
    invalid(sourcePath, "chain must contain exactly four ordered items");
  }
  const chain = rawChain.map((value, index) => {
    const field = `chain[${index}]`;
    const item = requiredObject(value, field, sourcePath);
    const values = readFields(
      item,
      ["id", "kind", "code", "title", "description", "ariaLabel"],
      field,
      sourcePath,
    );
    if (values.id !== expectedChainIds[index]) {
      invalid(
        sourcePath,
        `${field}.id must be "${expectedChainIds[index]}" to preserve the action-chain order`,
      );
    }
    if (values.kind !== expectedChainKinds[index]) {
      invalid(
        sourcePath,
        `${field}.kind must be "${expectedChainKinds[index]}" to preserve light source, mask, projection optics, and wafer-stage order`,
      );
    }

    const visualLabels = requiredArray(
      item.visualLabels,
      `${field}.visualLabels`,
      sourcePath,
    ).map((label, labelIndex) =>
      requiredString(
        label,
        `${field}.visualLabels[${labelIndex}]`,
        sourcePath,
      ),
    );
    if (visualLabels.length !== expectedVisualLabelCounts[index]) {
      invalid(
        sourcePath,
        `${field}.visualLabels must contain exactly ${expectedVisualLabelCounts[index]} item(s)`,
      );
    }

    return { ...values, visualLabels };
  });

  const conclusion = readFields(
    requiredObject(root.conclusion, "conclusion", sourcePath),
    ["title", "description"],
    "conclusion",
    sourcePath,
  );

  if (root.sources === undefined) {
    invalid(
      sourcePath,
      "sources is required and must contain at least one structurally complete source",
    );
  }
  const rawSources = requiredArray(root.sources, "sources", sourcePath);
  if (rawSources.length < 1) {
    invalid(
      sourcePath,
      "sources must contain at least one structurally complete source",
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
    distinction,
    chainSummary,
    chain,
    conclusion,
    sources,
  };
}
