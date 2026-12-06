const invoices = [
  { invoiceId: "INV-1001", guestName: "Alex Example", city: "Denver", startDate: "2026-02-01", endDate: "2026-02-03" },
  { invoiceId: "INV-1002", guestName: "Sam Sample", city: "Boston", startDate: "2026-03-10", endDate: "2026-03-12" },
];

const required = ["guestName", "city", "startDate", "endDate"];

function field(text, label) {
  const match = text.match(new RegExp(`^${label}:\\s*(.+)$`, "im"));
  return match?.[1].trim() || null;
}

// This deterministic stand-in makes the example runnable without an API key.
export function demoAgent(text) {
  const extracted = {
    invoiceId: field(text, "Invoice ID"),
    guestName: field(text, "Guest"),
    city: field(text, "City"),
    startDate: field(text, "Check-in"),
    endDate: field(text, "Check-out"),
  };
  const missingFields = extracted.invoiceId ? [] : required.filter((key) => !extracted[key]);
  const isInvoiceRequest = /\b(invoice|receipt)\b/i.test(text);
  const classification = !isInvoiceRequest
    ? "not_sure"
    : missingFields.length ? "needs_more_information" : "can_send_invoice";
  return {
    extracted,
    classification,
    missingFields: isInvoiceRequest ? missingFields : [],
    confidence: 1,
    reason: !isInvoiceRequest
      ? "No invoice or receipt keyword found."
      : missingFields.length ? "Some lookup fields are missing." : "Lookup fields are present.",
  };
}

export function processEmail(text, agent = demoAgent) {
  if (typeof text !== "string" || !text.trim()) throw new Error("Email text is required.");
  const decision = agent(text);
  const { extracted, classification, missingFields } = decision;
  if (classification === "not_sure") {
    return { ...decision, outcome: "not_sure", matchedInvoiceIds: [], reply: "Please clarify your request." };
  }
  if (classification === "needs_more_information" || missingFields.length) {
    return {
      ...decision,
      outcome: "needs_more_information",
      matchedInvoiceIds: [],
      reply: `Please provide: ${missingFields.join(", ")}.`,
    };
  }
  if (classification !== "can_send_invoice") throw new Error("Unrecognized classification.");
  const matches = invoices.filter((invoice) => {
    if (extracted.invoiceId) return invoice.invoiceId.toLowerCase() === extracted.invoiceId.toLowerCase();
    return required.every((key) =>
      typeof extracted[key] === "string" &&
      invoice[key].toLowerCase() === extracted[key].toLowerCase(),
    );
  });
  if (matches.length !== 1) {
    return {
      ...decision,
      outcome: matches.length ? "ambiguous_match" : "no_match",
      matchedInvoiceIds: matches.map((invoice) => invoice.invoiceId),
      reply: "I could not identify one invoice. Please verify your details.",
    };
  }
  return {
    ...decision,
    outcome: "match",
    matchedInvoiceIds: [matches[0].invoiceId],
    reply: `A simulated reply would include invoice ${matches[0].invoiceId}.`,
  };
}
