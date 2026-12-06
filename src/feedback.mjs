import { appendFile, mkdir } from "node:fs/promises";

const [caseId, category, ...commentParts] = process.argv.slice(2);
const categories = ["got_my_invoice", "got_the_wrong_invoice", "something_else"];
if (!caseId || !categories.includes(category)) {
  console.error(`Usage: node src/feedback.mjs <case-id> <${categories.join("|")}> [comment]`);
  process.exitCode = 1;
} else {
  await mkdir("data", { recursive: true });
  await appendFile("data/feedback.jsonl", `${JSON.stringify({
    timestamp: new Date().toISOString(), caseId, category, comment: commentParts.join(" "),
  })}\n`);
  console.log("Feedback saved to data/feedback.jsonl");
}
