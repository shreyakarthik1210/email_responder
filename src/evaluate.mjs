import { appendFile, mkdir, readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { processEmail } from "./workflow.mjs";

const cases = JSON.parse(await readFile(new URL("./cases.json", import.meta.url), "utf8"));
const results = cases.map(({ id, text, expected }) => {
  const actual = processEmail(text);
  const failures = [];
  for (const [field, value] of Object.entries(expected.extracted)) {
    if (!isDeepStrictEqual(actual.extracted[field], value)) failures.push(`extracted.${field}`);
  }
  for (const field of ["classification", "missingFields", "outcome", "matchedInvoiceIds"]) {
    if (!isDeepStrictEqual(actual[field], expected[field])) failures.push(field);
  }
  return { id, status: failures.length ? "fail" : "pass", failures, actual };
});

await mkdir("data", { recursive: true });
await appendFile("data/evaluations.jsonl", `${JSON.stringify({ timestamp: new Date().toISOString(), results })}\n`);
for (const result of results) console.log(`${result.status.toUpperCase()} ${result.id}${result.failures.length ? `: ${result.failures.join(", ")}` : ""}`);
console.log(`Results saved to data/evaluations.jsonl`);
if (results.some((result) => result.status === "fail")) process.exitCode = 1;
