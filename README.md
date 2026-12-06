# Invoice email workflow demo

This is a standalone, synthetic illustration of an invoice-email agent workflow. It accepts a message, extracts fields, classifies intent, looks up a sample invoice, and prepares a simulated reply or asks for missing information. It does **not** connect to an inbox, send emails, call an AI model, or use real customer data.

The included `demoAgent` is a deterministic stand-in, not an AI model. Its confidence and reason are illustrative—not measured model confidence or model reasoning. An actual model can be supplied through the `agent` parameter to `processEmail`; it must return the same decision shape. The offline checks do not establish how a real model performs.

## Run

Requires Node.js 20 or newer. No packages or API keys are needed.

```sh
npm test
npm run demo
npm run eval
node src/feedback.mjs complete-details got_my_invoice "Example feedback"
```

The evaluation compares extracted fields, classification, missing fields, workflow outcome, and invoice IDs with the synthetic cases in `src/cases.json`. Results, including confidence and reason, are written locally to `data/evaluations.jsonl`. Feedback is recorded separately in `data/feedback.jsonl`. These files are ignored by Git; do not put real customer information in this demo.

The feedback categories capture an outcome reported by a person; they are not independent proof of correctness. This example does not automatically connect feedback to evaluation results.
