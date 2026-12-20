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
    case "update":
    case "delete": {
      const rows = (s.issues ??= []);
      const index = rows.findIndex((row) => row.id === a.id);
      const previous = rows[index];
      if (a.type !== "create" && !previous) throw Error("Invalid record.");
      if (previous.stage !== 0) throw Error("Invalid record.");
      if (a.type === "delete") {
        rows.splice(index, 1);
        break;
      }
      if (typeof a.label !== "string" || !a.label.trim() || a.label.length > 70)
        throw Error("Enter a short description.");
      const label = a.label.trim();
      if (!["P1", "P2", "P3"].includes(a.level))
        throw Error("Unknown priority.");
      const fields = { label, level: a.level };
      Object.assign(previous, fields);
      break;
    }
    case "reopen":
    case "assign": {
      const issue = s.issues.find((x) => x.id === a.id);
      if (!issue) throw Error("Refresh the incident queue.");
      if (a.type === "reopen") {
        if (issue.stage !== 2) throw Error("Refresh the incident queue.");
        issue.stage = 1;
        issue.history.push("Reopened");
      } else {
        if (
          !["Support", "Engineering", "Operations"].includes(a.team) ||
          issue.stage === 2
        )
          throw Error("Invalid team.");
        issue.team = a.team;
        issue.history.push("Assigned · " + a.team);
      }
      break;
    }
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
