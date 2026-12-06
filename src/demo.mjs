import { processEmail } from "./workflow.mjs";

console.log(JSON.stringify(processEmail(
  "Please send my invoice.\nGuest: Alex Example\nCity: Denver\nCheck-in: 2026-02-01\nCheck-out: 2026-02-03",
), null, 2));
