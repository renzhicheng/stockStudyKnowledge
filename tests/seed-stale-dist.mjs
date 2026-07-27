import { mkdir, writeFile } from "node:fs/promises";

const staleOutputDirectory = new URL("../dist/.openai/", import.meta.url);

await mkdir(staleOutputDirectory, { recursive: true });
await writeFile(
  new URL("hosting.json", staleOutputDirectory),
  '{"stale":"must be removed by the production build"}\n',
);
