import { parse } from "yaml";

const expectedPattern = [
  "unexposed",
  "exposed",
  "unexposed",
  "exposed",
  "unexposed",
];
const expectedComparisons = [
  {
    id: "positive",
    kind: "positive",
    results: ["retained", "removed", "retained", "removed", "retained"],
  },
  {
    id: "negative",
    kind: "negative",
    results: ["removed", "retained", "removed", "retained", "removed"],
  },
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid photoresist content "${sourcePath}": ${reason}`);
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

function validateExactList(value, expected, field, sourcePath, reason) {
  const list = requiredArray(value, field, sourcePath).map((item, index) =>
    requiredString(item, `${field}[${index}]`, sourcePath),
  );
  if (
    list.length !== expected.length ||
    list.some((item, index) => item !== expected[index])
  ) {
    invalid(sourcePath, reason);
  }

  return list;
}

export function parsePhotoresistDocument(
  document,
  sourcePath = "content/photoresist.md",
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
  if (id !== "photoresist") {
    invalid(sourcePath, 'id must be the stable value "photoresist"');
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
  const behavior = readFields(
    requiredObject(root.behavior, "behavior", sourcePath),
    [
      "exposureLabel",
      "exposureTitle",
      "exposureDescription",
      "developmentLabel",
      "developmentTitle",
      "developmentDescription",
    ],
    "behavior",
    sourcePath,
  );

  const patternObject = requiredObject(root.pattern, "pattern", sourcePath);
  const pattern = {
    ...readFields(
      patternObject,
      [
        "title",
        "description",
        "exposedLabel",
        "unexposedLabel",
        "retainedLabel",
        "removedLabel",
        "developmentDirectionLabel",
      ],
      "pattern",
      sourcePath,
    ),
    regions: validateExactList(
      patternObject.regions,
      expectedPattern,
      "pattern.regions",
      sourcePath,
      "pattern.regions must preserve the shared unexposed/exposed/unexposed/exposed/unexposed layout",
    ),
  };
  const comparisonSummary = requiredString(
    root.comparisonSummary,
    "comparisonSummary",
    sourcePath,
  );

  const rawComparisons = requiredArray(
    root.comparisons,
    "comparisons",
    sourcePath,
  );
  if (rawComparisons.length !== expectedComparisons.length) {
    invalid(
      sourcePath,
      "comparisons must contain exactly positive and negative photoresist in that order",
    );
  }
  const comparisons = rawComparisons.map((value, index) => {
    const field = `comparisons[${index}]`;
    const comparison = requiredObject(value, field, sourcePath);
    const values = readFields(
      comparison,
      [
        "id",
        "kind",
        "code",
        "title",
        "exposureBehavior",
        "resultStatement",
        "ariaLabel",
      ],
      field,
      sourcePath,
    );
    const expected = expectedComparisons[index];
    if (values.id !== expected.id || values.kind !== expected.kind) {
      invalid(
        sourcePath,
        `${field} must be the ${expected.kind} photoresist comparison`,
      );
    }

    const results = validateExactList(
      comparison.results,
      expected.results,
      `${field}.results`,
      sourcePath,
      `${field}.results has the wrong retention/removal direction for ${expected.kind} photoresist`,
    );

    return { ...values, results };
  });

  const output = readFields(
    requiredObject(root.output, "output", sourcePath),
    ["title", "description"],
    "output",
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
    behavior,
    pattern,
    comparisonSummary,
    comparisons,
    output,
    sources,
  };
}
