export function triage(s, a) {
  if (a.type === "alert") {
    if (!["P1", "P2", "P3"].includes(a.level)) throw Error("Unknown priority.");
    s.issues.unshift({
      id: (s.issueSeq =
        (s.issueSeq ?? Math.max(0, ...s.issues.map((i) => i.id))) + 1),
      label: a.label,
      level: a.level,
      stage: 0,
      history: ["Reported"],
    });
  } else {
    const item = s.issues.find((i) => i.id === a.id);
    if (!item || item.stage !== a.stage || item.stage >= 2)
      throw Error("Refresh the incident queue.");
    item.history.push(a.label);
    item.stage++;
  }
}
