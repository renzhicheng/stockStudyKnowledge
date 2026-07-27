import { parse } from "yaml";

const expectedBranches = [
  {
    kind: "metrology",
    marker: "A",
    roleCode: "quantitative_evidence",
    questionCode: "value_and_deviation",
    evidenceCode: "comparable_values",
  },
  {
    kind: "inspection",
    marker: "B",
    roleCode: "anomaly_evidence",
    questionCode: "possible_anomaly_location",
    evidenceCode: "located_observations",
  },
];

const expectedOutcomes = ["continue", "attention", "further_handling"];
const expectedBoundaries = [
  "does_not_auto_fix",
  "not_auto_release_rework_yield",
  "not_electrical_final_reliability_test",
  "may_occur_across_process_steps",
];

function invalid(sourcePath, reason) {
  throw new Error(
    `Invalid metrology and inspection content "${sourcePath}": ${reason}`,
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

export function parseMetrologyInspectionDocument(
  document,
  sourcePath = "content/metrology-inspection.md",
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
  if (id !== "metrology-inspection") {
    invalid(sourcePath, 'id must be the stable value "metrology-inspection"');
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
  const relationTitle = requiredString(
    root.relationTitle,
    "relationTitle",
    sourcePath,
  );
  const relationSummary = requiredString(
    root.relationSummary,
    "relationSummary",
    sourcePath,
  );
  const commonInput = readFields(
    requiredObject(root.commonInput, "commonInput", sourcePath),
    ["code", "label", "title", "description", "ariaLabel"],
    "commonInput",
    sourcePath,
  );
  if (commonInput.code !== "layer_waiting_for_confirmation") {
    invalid(
      sourcePath,
      'commonInput.code must remain "layer_waiting_for_confirmation"',
    );
  }

  const split = readFields(
    requiredObject(root.split, "split", sourcePath),
    ["presentation", "label", "ariaLabel"],
    "split",
    sourcePath,
  );
  if (split.presentation !== "parallel") {
    invalid(
      sourcePath,
      'split.presentation must remain "parallel"; metrology and inspection must not be serialized',
    );
  }

  const rawBranches = requiredArray(root.branches, "branches", sourcePath);
  if (rawBranches.length !== expectedBranches.length) {
    invalid(
      sourcePath,
      "branches must contain exactly the parallel metrology and inspection branches",
    );
  }
  const branches = rawBranches.map((value, index) => {
    const field = `branches[${index}]`;
    const branch = readFields(
      requiredObject(value, field, sourcePath),
      [
        "kind",
        "marker",
        "roleCode",
        "questionCode",
        "evidenceCode",
        "title",
        "question",
        "description",
        "evidenceLabel",
        "ariaLabel",
      ],
      field,
      sourcePath,
    );
    const expected = expectedBranches[index];
    for (const key of [
      "kind",
      "marker",
      "roleCode",
      "questionCode",
      "evidenceCode",
    ]) {
      if (branch[key] !== expected[key]) {
        invalid(
          sourcePath,
          `${field}.${key} must remain "${expected[key]}" to preserve the ${expected.kind} evidence role`,
        );
      }
    }
    return branch;
  });

  const rawConvergence = requiredObject(
    root.convergence,
    "convergence",
    sourcePath,
  );
  const convergence = readFields(
    rawConvergence,
    ["code", "label", "title", "description", "ariaLabel"],
    "convergence",
    sourcePath,
  );
  if (convergence.code !== "record_compare_support_judgment") {
    invalid(
      sourcePath,
      'convergence.code must remain "record_compare_support_judgment"; evidence must flow toward recording, comparison and judgment support',
    );
  }
  const rawOutcomes = requiredArray(
    rawConvergence.outcomes,
    "convergence.outcomes",
    sourcePath,
  );
  if (rawOutcomes.length !== expectedOutcomes.length) {
    invalid(
      sourcePath,
      "convergence.outcomes must contain exactly continue, attention and further_handling",
    );
  }
  convergence.outcomes = rawOutcomes.map((value, index) => {
    const field = `convergence.outcomes[${index}]`;
    const outcome = readFields(
      requiredObject(value, field, sourcePath),
      ["code", "label"],
      field,
      sourcePath,
    );
    if (outcome.code !== expectedOutcomes[index]) {
      invalid(
        sourcePath,
        `${field}.code must remain "${expectedOutcomes[index]}"`,
      );
    }
    return outcome;
  });

  const rawBoundaries = requiredArray(root.boundaries, "boundaries", sourcePath);
  if (rawBoundaries.length !== expectedBoundaries.length) {
    invalid(
      sourcePath,
      "boundaries must contain exactly four required conceptual boundaries",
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
    relationTitle,
    relationSummary,
    commonInput,
    split,
    branches,
    convergence,
    boundaries,
    sources,
  };
}
