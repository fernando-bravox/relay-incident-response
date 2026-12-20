"use client";
import AccountGate from "./account.jsx";
import React, { useState, useEffect } from "react";
import { LanguageProvider, Languages, useLocale } from "./locale.jsx";
import { seed, apply } from "../projects/domain.js";
import { Activity as Logo } from "lucide-react";
function exportCsv(rows) {
  const cell = (x) => {
    let v = String(x);
    if (typeof x === "string" && /^\s*[=+@-]/.test(v)) v = "'" + v;
    return '"' + v.replaceAll('"', '""') + '"';
  };
  const blob = new Blob(
    ["\ufeff" + rows.map((row) => row.map(cell).join(",")).join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "relay" + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function Workspace({ i, school, setSchool, offline }) {
  const { t, lang } = useLocale();
  const [s, set] = useState(null),
    [busy, lock] = useState(false),
    [msg, note] = useState("");
  async function act(action) {
    lock(true);
    note("");
    try {
      const command = action && { ...action, version: s.version };
      let result;
      if (offline) {
        const key = "relay-incident-response-" + school;
        const current = JSON.parse(localStorage.getItem(key)) || seed(school);
        result = command ? apply(current, command) : current;
        localStorage.setItem(key, JSON.stringify(result));
      } else {
        const res = await fetch("/api/workspace", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ school, action: command }),
        });
        result = await res.json();
        if (!res.ok) throw Error(result.error);
      }
      set(result);
      if (action) note("Saved successfully");
      return true;
    } catch (e) {
      note(e.message);
      return false;
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    act();
  }, []);

  const L = (en, es) => (lang === "es" ? es : en);
  const money = (n) =>
    new Intl.NumberFormat(lang === "es" ? "es-EC" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(n / 100);
  const [editing, edit] = useState(null),
    [query, search] = useState(""),
    [tab, select] = useState("all");
  const contains = (v) => v.toLowerCase().includes(query.toLowerCase().trim());
  async function remove(row) {
    if (
      confirm(L("Delete this record?", "¿Eliminar este registro?")) &&
      (await act({ type: "delete", id: row.id }))
    )
      edit(null);
  }
  function tools(row, canDelete = true) {
    return (
      <div className="tools">
        <button className="lite edit" onClick={() => edit(row)}>
          {L("Edit", "Editar")}
        </button>
        {canDelete && (
          <button className="danger" onClick={() => remove(row)}>
            {L("Delete", "Eliminar")}
          </button>
        )}
      </div>
    );
  }
  function submit(type, extra = {}, after = () => {}) {
    return async (e) => {
      e.preventDefault();
      const f = e.currentTarget,
        v = Object.fromEntries(new FormData(f));
      if (v.amount) v.amount = Math.round(Number(v.amount) * 100);
      if (await act({ ...v, ...extra, type })) {
        f.reset();
        after();
      }
    };
  }
  const entry = (
    <input
      aria-label={L("Description", "Descripción")}
      name="label"
      required
      maxLength={70}
      pattern=".*\S.*"
      defaultValue={editing?.label}
      placeholder={L("Incident title", "Título del incidente")}
    />
  );
  const amount = (
    <input
      name="amount"
      aria-label={L("Amount in USD", "Monto en USD")}
      type="number"
      required
      min="0.01"
      max="10000"
      step=".01"
      placeholder="USD 0.00"
      defaultValue={editing?.amount / 100 || ""}
    />
  );
  const cancel = editing && (
    <button type="button" className="lite" onClick={() => edit(null)}>
      {L("Cancel", "Cancelar")}
    </button>
  );
  const editor = submit(editing ? "update" : "alert", { id: editing?.id }, () =>
    edit(null),
  );
  const find = (
    <input
      type="search"
      aria-label={L("Search", "Buscar")}
      value={query}
      placeholder={L("Search…", "Buscar…")}
      onChange={(e) => search(e.target.value)}
    />
  );
  const empty = <p>{L("No records found", "Sin registros")}</p>;
  const brand = (
    <b className="brand">
      <Logo />
      Relay
    </b>
  );
  const nav = (
    <header>
      {brand}
      <a href="https://fernando-bravox.github.io/fernando-bravox/">
        {L("Portfolio", "Portafolio")} ↗
      </a>
      <Languages />
      <select
        aria-label={L("Workspace", "Espacio")}
        value={school}
        disabled={busy}
        onChange={(e) => setSchool(e.target.value)}
      >
        <option value="oak">Core API</option>
        <option value="bay">Checkout</option>
      </select>
    </header>
  );
  const status = (
    <div role="status">
      {t(busy ? "Syncing…" : msg)}
      {msg && msg !== "Saved successfully" && (
        <button onClick={() => act()}>{t("Refresh")}</button>
      )}
    </div>
  );
  if (!s)
    return (
      <>
        {nav}
        {status}
      </>
    );
  const csv = (rows) => (
    <button className="lite" onClick={() => exportCsv(rows)}>
      {t("Export CSV")} ↓
    </button>
  );
  const footer = (
    <footer>
      {L("Sample records", "Datos de ejemplo")} ·{" "}
      {offline
        ? L("Saved on this device", "Guardado en este dispositivo")
        : "PostgreSQL"}
    </footer>
  );
  const issues = s.issues.filter(
    (x) =>
      (tab === "all" || tab === x.level) &&
      contains(t(x.label) + " " + x.id + " " + t(x.team || "")),
  );
  const stages = ["Reported", "Investigating", "Resolved"];
  return (
    <>
      {nav}
      {status}
      <fieldset disabled={busy}>
        <div className="bar">
          <h1>{L("Incident queue", "Incidentes")}</h1>
          {find}
          <select
            aria-label={t("Priority")}
            value={tab}
            onChange={(e) => select(e.target.value)}
          >
            <option value="all">{L("All priorities", "Toda prioridad")}</option>
            {["P1", "P2", "P3"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          {csv([
            [
              "ID",
              t("Incident"),
              t("Priority"),
              t("Status"),
              t("Team"),
              t("History"),
            ],
            ...issues.map((x) => [
              x.id,
              x.label,
              x.level,
              t(stages[x.stage]),
              t(x.team || ""),
              x.history.map(t).join(" / "),
            ]),
          ])}
        </div>
        <form className="bar editor" onSubmit={editor} key={editing?.id || 0}>
          {entry}
          <select
            name="level"
            defaultValue={editing?.level || "P2"}
            aria-label={t("Priority")}
          >
            <option>P1</option>
            <option>P2</option>
            <option>P3</option>
          </select>
          <button>
            {editing ? L("Save", "Guardar") : "+ " + t("Log incident")}
          </button>
          {cancel}
        </form>
        <div className="grid">
          {stages.map((stage, i) => (
            <section key={i}>
              <h2>
                {t(stage)} · {issues.filter((x) => x.stage === i).length}
              </h2>
              {!issues.some((x) => x.stage === i) && <p>{t("No incidents")}</p>}
              {issues
                .filter((x) => x.stage === i)
                .map((x) => (
                  <article key={x.id}>
                    <div className="bar">
                      <em className={x.level}>{x.level}</em>
                      <small>INC-{String(x.id).padStart(4, "0")}</small>
                    </div>
                    <h3>{t(x.label)}</h3>
                    <ol>
                      {x.history.map((h, j) => (
                        <li key={j}>{t(h)}</li>
                      ))}
                    </ol>
                    {i < 2 ? (
                      <>
                        <select
                          aria-label={t("Assign team")}
                          value={x.team || ""}
                          onChange={(e) =>
                            act({
                              type: "assign",
                              team: e.target.value,
                              id: x.id,
                            })
                          }
                        >
                          <option disabled value="">
                            {t("Assign team")}
                          </option>
                          {["Support", "Engineering", "Operations"].map((y) => (
                            <option key={y} value={y}>
                              {t(y)}
                            </option>
                          ))}
                        </select>
                        <form
                          className="editor"
                          onSubmit={submit(
                            "advance",
                            { id: x.id, stage: i },
                            () => edit(null),
                          )}
                        >
                          <input
                            required
                            name="label"
                            maxLength="70"
                            aria-label={t("Incident note")}
                            placeholder={t(
                              i ? "Resolution note" : "First finding",
                            )}
                          />
                          <button>{t(i ? "Resolve" : "Investigate")}</button>
                        </form>
                        {!i && tools(x)}
                      </>
                    ) : (
                      <button onClick={() => act({ type: "reopen", id: x.id })}>
                        {t("Reopen")}
                      </button>
                    )}
                  </article>
                ))}
            </section>
          ))}
        </div>
      </fieldset>
      {footer}
    </>
  );
}
export default function Page(props) {
  return (
    <LanguageProvider>
      {props.offline ? <Screen {...props} /> : <AccountGate><Screen {...props} /></AccountGate>}
    </LanguageProvider>
  );
}
function Screen({ offline = false }) {
  const { t, lang } = useLocale();
  const [school, setSchool] = useState("oak");
  return (
    <main>
      <Workspace
        key={school}
        school={school}
        setSchool={setSchool}
        offline={offline}
      />
    </main>
  );
}
