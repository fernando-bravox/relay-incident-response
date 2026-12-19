import { triage } from "./incidents.js";
export function seed(school) {
  const s = { version: 0, issues: [] };
  for (const [label, level] of [
    ["Billing export delayed", "P3"],
    ["Repeated callback · INV-4102", "P2"],
    ["Checkout timeout · HTTP 504", "P1"],
  ])
    triage(s, { type: "alert", label, level });
  triage(s, { id: 2, stage: 0, label: "Tracing request IDs" });

  return s;
}
export function apply(source, a) {
  if (a.version !== source.version)
    throw Error("Workspace changed. Refresh and try again.");
  if (
    ["move", "issue", "alert", "advance"].includes(a.type) &&
    (typeof a.label !== "string" || !a.label.trim() || a.label.length > 70)
  )
    throw Error("Enter a short description.");
  const s = structuredClone(source);
  switch (a.type) {
    case "alert":
    case "advance":
      triage(s, a);
      break;
    default:
      throw Error("Unknown operation.");
  }
  s.version++;
  return s;
}
