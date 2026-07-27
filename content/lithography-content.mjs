import { parse } from "yaml";

const expectedStepIds = ["01", "02", "03", "04"];
const expectedVisualLabelCounts = [1, 2, 3, 1];
const expectedRelationKinds = [
  "equipment",
  "material",
  "patternCarrier",
  "nextProcess",
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid lithography content "${sourcePath}": ${reason}`);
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

export function parseLithographyDocument(
  document,
  sourcePath = "content/lithography.md",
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
  if (id !== "lithography") {
    invalid(sourcePath, 'id must be the stable value "lithography"');
  }

  const title = readFields(
    requiredObject(root.title, "title", sourcePath),
    ["zh", "en"],
    "title",
    sourcePath,
  );
  const location = readFields(
    requiredObject(root.location, "location", sourcePath),
    ["stage", "label"],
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
    ["beforeExample", "example", "afterExample", "caveat"],
    "scope",
    sourcePath,
  );
  const diagram = readFields(
    requiredObject(root.diagram, "diagram", sourcePath),
    ["waferLabel", "simplifiedLabel", "openingLabel"],
    "diagram",
    sourcePath,
  );
  const relationsSummary = requiredString(
    root.relationsSummary,
    "relationsSummary",
    sourcePath,
  );

  const rawSteps = requiredArray(root.steps, "steps", sourcePath);
  if (rawSteps.length !== expectedStepIds.length) {
    invalid(sourcePath, "steps must contain exactly four ordered items");
  }
  const steps = rawSteps.map((value, index) => {
    const field = `steps[${index}]`;
    const step = requiredObject(value, field, sourcePath);
    const values = readFields(
      step,
      ["id", "code", "title", "description", "ariaLabel"],
      field,
      sourcePath,
    );
    if (values.id !== expectedStepIds[index]) {
      invalid(
        sourcePath,
        `${field}.id must be "${expectedStepIds[index]}" to preserve the four-step order`,
      );
    }

    const visualLabels = requiredArray(
      step.visualLabels,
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

  const output = readFields(
    requiredObject(root.output, "output", sourcePath),
    ["label", "title", "description"],
    "output",
    sourcePath,
  );

  const rawRelations = requiredArray(root.relations, "relations", sourcePath);
  if (rawRelations.length !== expectedRelationKinds.length) {
    invalid(sourcePath, "relations must contain exactly four ordered items");
  }
  const relations = rawRelations.map((value, index) => {
    const field = `relations[${index}]`;
    const relation = readFields(
      requiredObject(value, field, sourcePath),
      ["kind", "label", "title", "description"],
      field,
      sourcePath,
    );
    if (relation.kind !== expectedRelationKinds[index]) {
      invalid(
        sourcePath,
        `${field}.kind must be "${expectedRelationKinds[index]}" to preserve equipment, material, mask, and next-process order`,
      );
    }

    return relation;
  });

  const misconception = readFields(
    requiredObject(root.misconception, "misconception", sourcePath),
    ["title", "description"],
    "misconception",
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
    scope,
    diagram,
    relationsSummary,
    steps,
    output,
    relations,
    misconception,
    sources,
  };
}
