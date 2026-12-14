// GX Nyay AI phone app. Everything stays on the phone: IndexedDB only, no network calls.
const APK_URL = "https://github.com/growthxpertco-gif/gx-nyay-ai-app/releases/latest/download/GX-Nyay-AI.apk";
const LANGS = [["en", "English"], ["hl", "Hinglish"], ["hi", "हिन्दी"], ["bn", "বাংলা"]];
const MAX_FILE = 15 * 1024 * 1024;
const native = !!window.Capacitor?.isNativePlatform?.();
const pref = (k, d) => localStorage.getItem(k) ?? d;
const t = (k, n) => W[k][Math.max(0, LANGS.findIndex((l) => l[0] === pref("lang", "en")))].replace("{n}", n);

// ---- storage ----
let db;
const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
function openDb() {
  const r = indexedDB.open("nyay", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("cases", { keyPath: "id" }); r.result.createObjectStore("files", { keyPath: "id" }); };
  return req(r);
}
const store = (name, mode = "readonly") => db.transaction(name, mode).objectStore(name);
const all = (name) => req(store(name).getAll());
const get = (name, id) => req(store(name).get(id));
function write(name, fn) {
  return new Promise((ok, no) => {
    const tx = db.transaction(name, "readwrite");
    tx.oncomplete = ok; tx.onerror = tx.onabort = () => no(tx.error);
    fn(tx.objectStore(name));
  });
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
async function saveCase(c) { await write("cases", (s) => s.put(c)); schedule(); }

// ---- small DOM helper: text is always inserted as text, never as HTML ----
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== false) el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
const field = (label, name, value = "", type = "text", extra = {}) =>
  h("label", { class: "field" }, h("span", {}, label), type === "area" ? h("textarea", { name, rows: 4, ...extra }, value) : h("input", { name, type, value, ...extra }));
const btn = (label, onclick, kind = "quiet", type = "button") => h("button", { type, class: "btn " + kind, onclick }, label);
const card = (title, ...kids) => h("section", { class: "card" }, title ? h("h2", {}, title) : null, ...kids);
const form = (onsubmit, ...kids) => h("form", { onsubmit: async (e) => { e.preventDefault(); const f = e.target; try { await onsubmit(Object.fromEntries(new FormData(f)), f); } catch (err) { console.error(err); alert(t("failed")); } } }, ...kids);

// ---- dates ----
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const daysTo = (iso) => Math.round((Date.parse(iso) - Date.parse(today())) / 86400000);
const nice = (iso) => new Date(iso + "T00:00:00").toLocaleDateString({ hi: "hi-IN", bn: "bn-IN" }[pref("lang", "en")] || "en-IN", { day: "numeric", month: "long", year: "numeric" });
const when = (iso) => { const n = daysTo(iso); return n === 0 ? t("today") : n === 1 ? t("tomorrow") : n > 1 ? t("daysLeft", n) : ""; };
const upcoming = (cases) => cases.flatMap((c) => c.dates.filter((d) => daysTo(d.date) >= 0).map((d) => ({ ...d, case: c }))).sort((a, b) => a.date.localeCompare(b.date));

// ---- reminders (Android app only) ----
async function schedule() {
  const N = window.Capacitor?.Plugins?.LocalNotifications;
  if (!native || !N) return;
  try {
    const { notifications: old } = await N.getPending();
    if (old.length) await N.cancel({ notifications: old.map(({ id }) => ({ id })) });
    if (pref("remind") !== "1") return;
    let id = 1;
    const notifications = upcoming(await all("cases")).slice(0, 30).flatMap((d) => [[-1, 18], [0, 7]].map(([shift, hour]) => {
      const at = new Date(d.date + "T00:00:00"); at.setDate(at.getDate() + shift); at.setHours(hour);
      return { id: id++, title: t("remindTitle") + ": " + nice(d.date), body: d.case.name, schedule: { at, allowWhileIdle: true } };
    })).filter((n) => n.schedule.at > new Date());
    if (notifications.length) await N.schedule({ notifications });
  } catch (e) { console.error(e); }
}

// ---- files: open and export ----
const toDataUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
async function hand(blob, name) {
  const { Filesystem, Share } = window.Capacitor?.Plugins || {};
  if (native && Filesystem && Share) {
    const data = (await toDataUrl(blob)).split(",")[1];
    const { uri } = await Filesystem.writeFile({ path: name.replace(/[^\p{L}\p{N}._ -]/gu, "_"), data, directory: "CACHE" });
    await Share.share({ files: [uri] }).catch(() => {}); // closing the share sheet is not an error
  } else {
    const a = h("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
}
async function backup() {
  const files = await Promise.all((await all("files")).map(async (f) => ({ id: f.id, data: await toDataUrl(f.blob) })));
  const blob = new Blob([JSON.stringify({ app: "gx-nyay-ai", version: 1, cases: await all("cases"), files })], { type: "application/json" });
  await hand(blob, `nyay-backup-${today()}.json`);
}
const str = (v, max = 5000) => (typeof v === "string" ? v.slice(0, max) : "");
async function restore(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { return alert(t("badFile")); }
  if (data?.app !== "gx-nyay-ai" || !Array.isArray(data.cases) || !Array.isArray(data.files)) return alert(t("badFile"));
  for (const f of data.files) {
    if (typeof f?.data !== "string" || !/^data:(image\/[\w.+-]+|application\/pdf);base64,/.test(f.data)) continue;
    const blob = await (await fetch(f.data)).blob();
    await write("files", (s) => s.put({ id: str(f.id, 40), blob }));
  }
  for (const c of data.cases) await write("cases", (s) => s.put({
    id: str(c?.id, 40) || uid(), name: str(c?.name, 200), court: str(c?.court, 200), number: str(c?.number, 100), other: str(c?.other, 200), lawyer: str(c?.lawyer, 200), notes: str(c?.notes),
    dates: (c?.dates || []).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d?.date)).map((d) => ({ id: str(d.id, 40) || uid(), date: d.date, what: str(d.what, 500) })),
    tasks: (c?.tasks || []).map((x) => ({ id: str(x?.id, 40) || uid(), text: str(x?.text, 500), done: !!x?.done })),
    papers: (c?.papers || []).map((p) => ({ id: str(p?.id, 40), name: str(p?.name, 200), type: str(p?.type, 100) })),
  }));
  await schedule();
  alert(t("restored"));
  go("#home");
}

// ---- screens ----
const taskRow = (c, x, showCase) => h("label", { class: "row task" },
  h("input", { type: "checkbox", checked: x.done, onchange: async (e) => { x.done = e.target.checked; await saveCase(c); render(); } }),
  h("span", { class: "grow" + (x.done ? " done" : "") }, x.text, showCase ? h("small", {}, c.name) : null));
const dateRow = (d, extra) => h("div", { class: "row" },
  h("span", { class: "grow" }, h("strong", {}, nice(d.date)), h("small", {}, [extra, d.what].filter(Boolean).join(" · "))), h("span", { class: "chip" }, when(d.date)));

async function home() {
  const cases = await all("cases");
  const up = upcoming(cases);
  const tasks = cases.flatMap((c) => c.tasks.filter((x) => !x.done).map((x) => [c, x]));
  return [
    h("a", { class: "hero", href: up[0] ? "#case/" + up[0].case.id : "#cases" },
      h("small", {}, t("nextDate")), h("strong", {}, up[0] ? nice(up[0].date) : t("noDate")),
      up[0] ? h("span", {}, `${when(up[0].date)} · ${up[0].case.name}`) : null),
    !cases.length ? card(null, h("p", {}, t("noCases")), h("a", { class: "btn primary", href: "#new" }, t("newCase"))) : null,
    up.length > 1 ? card(t("allDates"), up.slice(1, 8).map((d) => dateRow(d, d.case.name))) : null,
    cases.length ? card(t("todo"), tasks.length ? tasks.map(([c, x]) => taskRow(c, x, true)) : h("p", { class: "muted" }, t("nothingToDo"))) : null,
    !native ? card(null, h("a", { class: "btn quiet", href: APK_URL }, t("getAndroid"))) : null,
    h("p", { class: "muted small" }, t("about")),
  ];
}

async function caseList() {
  const cases = await all("cases");
  return [h("h1", {}, t("cases")), h("a", { class: "btn primary", href: "#new" }, t("newCase")),
    !cases.length ? h("p", { class: "muted" }, t("noCases")) : null,
    cases.map((c) => h("a", { class: "card link", href: "#case/" + c.id }, h("strong", {}, c.name), h("small", {}, [c.court, c.number].filter(Boolean).join(" · "))))];
}

async function caseForm(id) {
  const c = id ? await get("cases", id) : { id: uid(), name: "", court: "", number: "", other: "", lawyer: "", notes: "", dates: [], tasks: [], papers: [] };
  if (!c) return caseList();
  return [h("h1", {}, id ? t("edit") : t("newCase")), card(null, form(async (v) => {
    await saveCase(Object.assign(c, v, { name: v.name.trim() || t("caseName") }));
    navigator.storage?.persist?.();
    go("#case/" + c.id);
  },
    field(t("caseName"), "name", c.name, "text", { required: true, maxlength: 200 }), field(t("court"), "court", c.court), field(t("number"), "number", c.number),
    field(t("other"), "other", c.other), field(t("lawyer"), "lawyer", c.lawyer), field(t("notes"), "notes", c.notes, "area"),
    h("div", { class: "pair" }, btn(t("save"), null, "primary", "submit"), btn(t("cancel"), () => history.back()))))];
}

async function caseView(id) {
  const c = await get("cases", id);
  if (!c) return caseList();
  const drop = async (list, item) => { if (!confirm(t("delAsk"))) return; c[list] = c[list].filter((x) => x.id !== item.id); await saveCase(c); if (list === "papers") await write("files", (s) => s.delete(item.id)); render(); };
  const x = (list, item) => h("button", { type: "button", class: "x", "aria-label": t("del"), onclick: () => drop(list, item) }, "✕");
  return [
    h("h1", {}, c.name),
    card(null, ["court", "number", "other", "lawyer"].filter((k) => c[k]).map((k) => h("p", {}, h("small", {}, t(k)), c[k])), c.notes ? h("p", { class: "pre" }, h("small", {}, t("notes")), c.notes) : null,
      h("a", { class: "btn quiet", href: "#edit/" + c.id }, t("edit"))),
    card(t("dates"), [...c.dates].sort((a, b) => b.date.localeCompare(a.date)).map((d) => { const r = dateRow(d); r.append(x("dates", d)); return r; }),
      form(async (v) => { c.dates.push({ id: uid(), date: v.date, what: v.what.trim() }); await saveCase(c); render(); },
        field(t("date"), "date", "", "date", { required: true }), field(t("purpose"), "what", "", "text", { maxlength: 500 }), btn(t("addDate"), null, "primary", "submit"))),
    card(t("todo"), c.tasks.map((task) => h("div", { class: "row" }, taskRow(c, task), x("tasks", task))),
      form(async (v) => { if (!v.text.trim()) return; c.tasks.push({ id: uid(), text: v.text.trim(), done: false }); await saveCase(c); render(); },
        field(t("task"), "text", "", "text", { required: true, maxlength: 500 }), btn(t("add"), null, "quiet", "submit"))),
    card(t("papers"), c.papers.map((p) => h("div", { class: "row" }, h("span", { class: "grow" }, p.name),
      btn(t("open"), async () => { const f = await get("files", p.id); if (f) await hand(f.blob, p.name); }), x("papers", p))),
      h("label", { class: "field" }, h("span", {}, t("addPaper")), h("input", { type: "file", accept: "image/*,application/pdf", multiple: true, onchange: async (e) => {
        try {
          for (const f of e.target.files) {
            if (!/^image\/|^application\/pdf$/.test(f.type)) { alert(t("badType")); continue; }
            if (f.size > MAX_FILE) { alert(t("tooBig")); continue; }
            const pid = uid();
            await write("files", (s) => s.put({ id: pid, blob: f }));
            c.papers.push({ id: pid, name: f.name, type: f.type });
          }
          await saveCase(c); render();
        } catch (err) { console.error(err); alert(t("failed")); }
      } }))),
    btn(t("del"), async () => {
      if (!confirm(t("delAsk"))) return;
      await write("files", (s) => c.papers.forEach((p) => s.delete(p.id)));
      await write("cases", (s) => s.delete(c.id));
      await schedule(); go("#cases");
    }, "danger"),
  ];
}

// ---- laws ----
// Official headings (and, for the IPC, the law's own words) come from official.js. Simple notes are the hand-written ones in laws.js.
const SECTIONS = ACTS.flatMap((a) => {
  const act = a.id === "Evidence" ? "BSA" : a.id;
  // Grouped tabs carry the act in the number, for example "HMA 13".
  const grouped = ["Property", "Family", "Civil", "Other"].includes(a.id);
  const rows = a.list.trim().split("\n").map((line) => {
    const [num, title, note, pair] = line.split("|");
    return { group: a.id, act: grouped ? num.slice(0, num.lastIndexOf(" ")) : act, num: grouped ? num.slice(num.lastIndexOf(" ") + 1) : num, title, note, pair, actName: a.name };
  });
  const official = OFFICIAL[a.id];
  if (!official) return rows;
  const byNum = new Map(rows.map((r) => [r.num, r]));
  for (const line of official) {
    const [num, heading, extra, more] = line.split("|");
    const row = byNum.get(num) || { group: a.id, act, num, actName: a.name };
    // The fourth field (third for other laws) holds the matching section numbers in the other code.
    const other = { BNS: "IPC", IPC: "BNS", BNSS: "CrPC", CrPC: "BNSS" }[a.id];
    const match = [...new Set([...(row.pair?.replace(/^[A-Za-z]+ /, "").split(", ") || []), ...((a.id === "IPC" ? more : extra) || "").split(", ")])].filter(Boolean);
    byNum.set(num, Object.assign(row, { heading, title: heading }, a.id === "IPC" ? { words: extra } : {}, match.length ? { pair: `${other} ${match.join(", ")}` } : {}));
  }
  return [...byNum.values()].sort((x, y) => parseInt(x.num, 10) - parseInt(y.num, 10) || x.num.localeCompare(y.num));
});
const lawQuery = { q: "", group: "" };
function findLaws(q, group) {
  const words = q.toLowerCase().replace(/\b(section|sec|article|dhara|धारा|ধারা)\b\.?/g, " ").trim().split(/\s+/).filter(Boolean);
  const num = words.find((w) => /^\d/.test(w));
  const rest = words.filter((w) => w !== num);
  const hits = SECTIONS.filter((s) => (!group || s.group === group)
    && (!num || s.num.toLowerCase().startsWith(num))
    && rest.every((w) => `${s.act} ${s.num} ${s.title} ${s.note || ""} ${s.words || ""}`.toLowerCase().includes(w)));
  // With a number typed: the exact section first, then in number order.
  return num ? hits.sort((x, y) => (y.num === num) - (x.num === num) || parseInt(x.num, 10) - parseInt(y.num, 10) || x.num.localeCompare(y.num)) : hits;
}
function laws() {
  const list = h("div", { class: "stack", "aria-live": "polite" });
  const row = (s) => h("details", { class: "card law" },
    h("summary", {}, h("span", { class: "chip" }, `${s.act} ${s.num}`), h("strong", {}, s.title)),
    s.note ? [h("small", {}, t("simpleNote")), h("p", {}, s.note)] : null,
    s.words ? [h("small", {}, t("lawWords")), h("p", {}, s.words)] : null,
    s.heading && !s.words && !s.note ? h("p", { class: "muted" }, t("headingOnly")) : null,
    h("small", {}, s.actName),
    s.pair ? h("small", {}, `${t(["IPC", "CrPC"].includes(s.act) ? "newLaw" : "oldLaw")}: ${s.pair}`) : null);
  const fill = () => {
    const hits = findLaws(lawQuery.q, lawQuery.group);
    const shown = hits.slice(0, 60);
    list.replaceChildren(...[h("p", { class: "muted small" }, t(hits.length ? "suggest" : "noLaw")), ...shown.map(row),
      hits.length > shown.length ? h("p", { class: "muted small" }, t("moreLaws", hits.length - shown.length)) : null].filter(Boolean));
    if (hits.length === 1) list.querySelector("details").open = true;
  };
  const tabs = h("div", { class: "seg scroll", role: "group", "aria-label": t("laws") }, [["", t("allLaws")], ...ACTS.map((a) => [a.id, a.id])].map(([id, name]) =>
    h("button", { type: "button", "aria-pressed": String(lawQuery.group === id), onclick: (e) => { lawQuery.group = id; [...tabs.children].forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); fill(); } }, name)));
  fill();
  return [h("h1", {}, t("laws")),
    h("input", { type: "search", value: lawQuery.q, "aria-label": t("search"), placeholder: t("search"), autocomplete: "off", oninput: (e) => { lawQuery.q = e.target.value; fill(); } }),
    tabs, h("p", { class: "muted small" }, t("lawWarn", SECTIONS.length)), list];
}

function settings() {
  const choice = (label, key, options, fallback) => card(label, h("div", { class: "seg", role: "group", "aria-label": label },
    options.map(([v, name]) => h("button", { type: "button", "aria-pressed": String(pref(key, fallback) === v), onclick: () => { localStorage.setItem(key, v); look(); schedule(); render(); } }, name))));
  const check = (label, key, on) => h("label", { class: "row" }, h("input", { type: "checkbox", checked: pref(key) === "1", onchange: async (e) => { localStorage.setItem(key, e.target.checked ? "1" : "0"); await on?.(e.target); } }), h("span", { class: "grow" }, label));
  return [
    h("h1", {}, t("settings")),
    choice(t("language"), "lang", LANGS, "en"),
    choice(t("look"), "theme", [["auto", t("auto")], ["light", t("light")], ["dark", t("dark")]], "auto"),
    card(null, check(t("bigText"), "big", look),
      native ? check(t("remind"), "remind", async (box) => {
        if (box.checked) { const p = await window.Capacitor.Plugins.LocalNotifications.requestPermissions(); if (p.display !== "granted") { box.checked = false; localStorage.setItem("remind", "0"); } }
        await schedule();
      }) : null, native ? h("p", { class: "muted small" }, t("remindNote")) : null),
    native ? card(null, btn(t("checkUpdate"), async (e) => {
      const note = e.target.nextElementSibling; note.textContent = "…";
      try { const u = await findUpdate(); note.textContent = u ? "" : t("upToDate"); if (u) showUpdate(u); } catch (err) { console.warn(err.message); note.textContent = t("noNet"); }
    }), h("p", { class: "muted small", role: "status" })) : null,
    card(t("backup"), h("p", { class: "muted" }, t("backupWhy")), btn(t("backup"), () => backup().catch((e) => { console.error(e); alert(t("failed")); }), "primary"),
      h("label", { class: "field" }, h("span", {}, t("restore")), h("input", { type: "file", accept: ".json,application/json", onchange: (e) => e.target.files[0] && restore(e.target.files[0]).catch(() => alert(t("failed"))) }))),
    btn(t("eraseAll"), async () => { if (!confirm(t("delAsk"))) return; await write("cases", (s) => s.clear()); await write("files", (s) => s.clear()); await schedule(); go("#home"); }, "danger"),
    h("p", { class: "muted small" }, t("about")),
    h("p", { class: "muted small" }, "GX Nyay AI · " + window.VERSION),
  ];
}

// ---- router ----
function look() {
  const root = document.documentElement;
  root.dataset.theme = pref("theme", "auto");
  root.classList.toggle("big", pref("big") === "1");
  root.lang = { hl: "hi-Latn" }[pref("lang", "en")] || pref("lang", "en");
}
const go = (hash) => (location.hash === hash ? render() : (location.hash = hash));
let turn = 0;
async function render() {
  const mine = ++turn;
  const [page, id] = location.hash.slice(1).split("/");
  const view = page === "cases" ? await caseList() : page === "case" ? await caseView(id) : page === "new" ? await caseForm() : page === "edit" ? await caseForm(id) : page === "laws" ? laws() : page === "settings" ? settings() : await home();
  if (mine !== turn) return;
  const y = scrollY;
  document.getElementById("main").replaceChildren(...view.flat().filter(Boolean));
  document.getElementById("nav").replaceChildren(...[["home", "⌂"], ["cases", "▤"], ["laws", "§"], ["settings", "⚙"]].map(([k, icon]) =>
    h("a", { href: "#" + k, "aria-current": (page || "home") === k ? "page" : false }, h("span", { "aria-hidden": "true" }, icon), t(k))));
  scrollTo(0, render.hash === location.hash ? y : 0);
  render.hash = location.hash;
}

(async () => {
  look();
  db = await openDb();
  addEventListener("hashchange", render);
  await render();
  schedule();
  checkForUpdate();
  addEventListener("online", checkForUpdate);
  if (!native && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
})();
