import { parse } from "yaml";

const expectedStages = [
  {
    id: "01",
    kind: "readySurface",
    materialState: "base_only",
  },
  {
    id: "02",
    kind: "materialArrival",
    materialState: "material_approaching_surface",
  },
  {
    id: "03",
    kind: "thinLayer",
    materialState: "material_added_as_thin_layer",
  },
  {
    id: "04",
    kind: "lithographyHandoff",
    materialState: "thin_layer_ready_for_position_selection",
  },
];

const expectedConcepts = [
  ["deposition", "adds_material"],
  ["result", "thin_layer"],
  ["lithography", "selects_positions"],
  ["etching", "removes_material"],
  ["photoresist", "temporary_photosensitive_mask"],
];

function invalid(sourcePath, reason) {
  throw new Error(`Invalid thin-film deposition content "${sourcePath}": ${reason}`);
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

export function parseThinFilmDepositionDocument(
  document,
  sourcePath = "content/thin-film-deposition.md",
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
  if (id !== "thin-film-deposition") {
    invalid(sourcePath, 'id must be the stable value "thin-film-deposition"');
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
  const layerLabels = readFields(
    requiredObject(root.layerLabels, "layerLabels", sourcePath),
    ["incoming", "film", "pending", "wafer", "selection"],
    "layerLabels",
    sourcePath,
  );

  const connectors = readStringList(
    root.connectors,
    "connectors",
    sourcePath,
  );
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
      "stages must contain exactly four ordered thin-film deposition stages",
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
        "materialState",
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
    if (stage.materialState !== expected.materialState) {
      invalid(
        sourcePath,
        `${field}.materialState must remain "${expected.materialState}" to preserve the add-material sequence`,
      );
    }

    return stage;
  });

  const rawConcepts = requiredObject(root.concepts, "concepts", sourcePath);
  const concepts = Object.fromEntries(
    expectedConcepts.map(([key, expectedCode]) => {
      const field = `concepts.${key}`;
      const concept = readFields(
        requiredObject(rawConcepts[key], field, sourcePath),
        ["code", "title", "description"],
        field,
        sourcePath,
      );
      if (concept.code !== expectedCode) {
        invalid(
          sourcePath,
          `${field}.code must remain "${expectedCode}" to preserve the process-role boundary`,
        );
      }

      return [key, concept];
    }),
  );

  const boundaryNotes = readStringList(
    root.boundaryNotes,
    "boundaryNotes",
    sourcePath,
  );
  if (boundaryNotes.length !== 3) {
    invalid(
      sourcePath,
      "boundaryNotes must contain exactly three conceptual-simplification boundaries",
    );
  }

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
    layerLabels,
    connectors,
    stages,
    concepts,
    boundaryNotes,
    sources,
  };
}
