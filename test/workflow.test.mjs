import test from "node:test";
import assert from "node:assert/strict";
import { processEmail } from "../src/workflow.mjs";

test("matches a complete request and prepares a simulated reply", () => {
  const result = processEmail("Please send my invoice.\nGuest: Alex Example\nCity: Denver\nCheck-in: 2026-02-01\nCheck-out: 2026-02-03");
  assert.equal(result.outcome, "match");
  assert.deepEqual(result.matchedInvoiceIds, ["INV-1001"]);
  assert.match(result.reply, /simulated/);
});

test("asks for missing details rather than matching incomplete criteria", () => {
  const result = processEmail("Please send my invoice.\nGuest: Alex Example\nCity: Denver");
  assert.equal(result.outcome, "needs_more_information");
  assert.deepEqual(result.missingFields, ["startDate", "endDate"]);
  assert.deepEqual(result.matchedInvoiceIds, []);
});

test("routes unknown requests and missing invoices without sending an invoice", () => {
  assert.equal(processEmail("What is on the cafe menu?").outcome, "not_sure");
  assert.equal(processEmail("Please send my invoice.\nInvoice ID: INV-9999").outcome, "no_match");
  assert.throws(() => processEmail(""), /required/);
});
