import { parse } from "yaml";

const expectedStages = [
  {
    id: "01",
    kind: "thinFilm",
    nodeType: "linked",
    target: "/thin-film-deposition",
  },
  {
    id: "02",
    kind: "lithography",
    nodeType: "linked",
    target: "/lithography",
  },
  { id: "03", kind: "processingChoice", nodeType: "branch" },
  {
    id: "04",
    kind: "cleanup",
    nodeType: "linked",
    target: "/resist-removal-cleaning",
  },
  {
    id: "05",
    kind: "inspection",
    nodeType: "linked",
    target: "/metrology-inspection",
  },
  { id: "06", kind: "repeat", nodeType: "static" },
];
const expectedBranches = [
  { kind: "etching", target: "/etching" },
  { kind: "ionImplantation", target: "/ion-implantation" },
];
const approvedTargets = new Set([
  "/thin-film-deposition",
  "/lithography",
  "/etching",
  "/ion-implantation",
  "/resist-removal-cleaning",
  "/metrology-inspection",
]);

function invalid(sourcePath, reason) {
  throw new Error(
    `Invalid wafer fabrication cycle content "${sourcePath}": ${reason}`,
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

function validateTarget(target, field, sourcePath) {
  if (!approvedTargets.has(target)) {
    invalid(
      sourcePath,
      `${field} must target one of the approved existing pages: ${[...approvedTargets].join(", ")}`,
    );
  }

  return target;
}

export function parseWaferFabricationCycleDocument(
  document,
  sourcePath = "content/wafer-fabrication-cycle.md",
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
  if (id !== "wafer-fabrication-cycle") {
    invalid(
      sourcePath,
      'id must be the stable value "wafer-fabrication-cycle"',
    );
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
  const cycleTitle = requiredString(root.cycleTitle, "cycleTitle", sourcePath);
  const cycleSummary = requiredString(
    root.cycleSummary,
    "cycleSummary",
    sourcePath,
  );

  const boundaryNotes = readStringList(
    root.boundaryNotes,
    "boundaryNotes",
    sourcePath,
  );
  if (boundaryNotes.length !== 4) {
    invalid(
      sourcePath,
      "boundaryNotes must contain exactly four simplified-process boundaries",
    );
  }

  const connectors = readStringList(
    root.connectors,
    "connectors",
    sourcePath,
  );
  if (connectors.length !== expectedStages.length - 1) {
    invalid(
      sourcePath,
      "connectors must contain exactly five direction labels between the six stages",
    );
  }

  const rawStages = requiredArray(root.stages, "stages", sourcePath);
  if (rawStages.length !== expectedStages.length) {
    invalid(
      sourcePath,
      "stages must contain exactly six ordered wafer fabrication cycle nodes",
    );
  }

  const usedTargets = [];
  const stages = rawStages.map((value, index) => {
    const field = `stages[${index}]`;
    const stage = requiredObject(value, field, sourcePath);
    const values = readFields(
      stage,
      ["id", "kind", "code", "title", "description"],
      field,
      sourcePath,
    );
    const expected = expectedStages[index];
    if (values.id !== expected.id || values.kind !== expected.kind) {
      invalid(
        sourcePath,
        `${field} must be the ordered ${expected.kind} node with id ${expected.id}`,
      );
    }

    if (expected.nodeType === "static") {
      if (stage.target !== undefined || stage.branches !== undefined) {
        invalid(
          sourcePath,
          `${field} (${expected.kind}) is a static node and must not define a target route or branches`,
        );
      }

      return {
        ...values,
        nodeType: expected.nodeType,
        staticNote: requiredString(
          stage.staticNote,
          `${field}.staticNote`,
          sourcePath,
        ),
      };
    }

    if (expected.nodeType === "linked") {
      if (stage.branches !== undefined) {
        invalid(
          sourcePath,
          `${field} (${expected.kind}) is a single linked node and must not define branches`,
        );
      }
      const target = validateTarget(
        requiredString(stage.target, `${field}.target`, sourcePath),
        `${field}.target`,
        sourcePath,
      );
      if (target !== expected.target) {
        invalid(
          sourcePath,
          `${field}.target must remain "${expected.target}" for the ${expected.kind} node`,
        );
      }
      usedTargets.push(target);

      const linkedStage = {
        ...values,
        nodeType: expected.nodeType,
        target,
        linkLabel: requiredString(
          stage.linkLabel,
          `${field}.linkLabel`,
          sourcePath,
        ),
      };
      if (expected.kind === "cleanup") {
        linkedStage.linkNote = requiredString(
          stage.linkNote,
          `${field}.linkNote`,
          sourcePath,
        );
      }

      return linkedStage;
    }

    if (stage.target !== undefined) {
      invalid(
        sourcePath,
        `${field} (${expected.kind}) is a branch node and must not define a single target route`,
      );
    }
    const presentation = requiredString(
      stage.presentation,
      `${field}.presentation`,
      sourcePath,
    );
    if (presentation !== "parallel") {
      invalid(
        sourcePath,
        `${field}.presentation must remain "parallel"; etching and ion implantation must not be serialized`,
      );
    }
    const branchLabel = requiredString(
      stage.branchLabel,
      `${field}.branchLabel`,
      sourcePath,
    );
    const rawBranches = requiredArray(
      stage.branches,
      `${field}.branches`,
      sourcePath,
    );
    if (rawBranches.length !== expectedBranches.length) {
      invalid(
        sourcePath,
        `${field}.branches must contain exactly the parallel etching and ion implantation branches`,
      );
    }
    const branches = rawBranches.map((branchValue, branchIndex) => {
      const branchField = `${field}.branches[${branchIndex}]`;
      const branch = readFields(
        requiredObject(branchValue, branchField, sourcePath),
        ["kind", "title", "description", "target", "linkLabel"],
        branchField,
        sourcePath,
      );
      const expectedBranch = expectedBranches[branchIndex];
      if (branch.kind !== expectedBranch.kind) {
        invalid(
          sourcePath,
          `${branchField}.kind must be "${expectedBranch.kind}" to keep the two processing choices parallel`,
        );
      }
      validateTarget(branch.target, `${branchField}.target`, sourcePath);
      if (branch.target !== expectedBranch.target) {
        invalid(
          sourcePath,
          `${branchField}.target must remain "${expectedBranch.target}" for the ${branch.kind} branch`,
        );
      }
      usedTargets.push(branch.target);

      return branch;
    });

    return {
      ...values,
      nodeType: expected.nodeType,
      presentation,
      branchLabel,
      branches,
    };
  });

  if (
    usedTargets.length !== approvedTargets.size ||
    usedTargets.some((target) => !approvedTargets.has(target))
  ) {
    invalid(
      sourcePath,
      "linked nodes must use each approved existing page exactly once",
    );
  }

  const loop = readFields(
    requiredObject(root.loop, "loop", sourcePath),
    ["from", "to", "label", "ariaLabel"],
    "loop",
    sourcePath,
  );
  if (loop.from !== "repeat" || loop.to !== "thinFilm") {
    invalid(
      sourcePath,
      'loop must return from "repeat" to "thinFilm" to preserve the 06 → 01 next-layer relationship',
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

  return {
    id,
    title,
    definition,
    location,
    status,
    scope,
    cycleTitle,
    cycleSummary,
    boundaryNotes,
    connectors,
    stages,
    loop,
    sources,
  };
}
