// GX Nyay AI phone app. Everything stays on the phone: IndexedDB only, no network calls.
const APK_URL = "https://github.com/growthxpertco-gif/gx-nyay-ai-app/releases/latest/download/GX-Nyay-AI.apk";
const LANGS = [["en", "English"], ["hl", "Hinglish"], ["hi", "हिन्दी"], ["bn", "বাংলা"]];
const MAX_FILE = 15 * 1024 * 1024;
const native = !!window.Capacitor?.isNativePlatform?.();
const pref = (k, d) => localStorage.getItem(k) ?? d;
const langIndex = () => Math.max(0, LANGS.findIndex((l) => l[0] === pref("lang", "en")));
const t = (k, n) => W[k][langIndex()].replace("{n}", n);

// What a case goes through, in order. A general guide only; the person marks where their own case is.
const TYPES = ["civil", "criminal", "family", "other"];
const FLOW = {
  civil: ["filed", "notice", "reply", "issues", "evidence", "arguments", "judgment", "execution"],
  criminal: ["complaint", "investigation", "chargesheet", "charges", "evidence", "arguments", "judgment", "appeal"],
  family: ["petition", "notice", "reply", "mediation", "evidence", "arguments", "order", "appeal"],
  other: ["filed", "notice", "reply", "evidence", "arguments", "judgment", "appeal"],
};
const OUTCOMES = ["adjourned", "evidence", "arguments", "reserved", "decided", "other"];
const PREP = ["prepId", "prepFile", "prepOrder", "prepPhone", "prepEarly", "prepMoney"];
const DOCS = ["d_id", "d_plaint", "d_order", "d_notice", "d_receipt", "d_vak"];
const KINDS = ["lawyer", "court", "copies", "travel", "other"];
const CATS = ["order", "petition", "notice", "receipt", "id", "other"];
const HELPS = [["h_nalsa", "15100"], ["h_tele", "14454"], ["h_police", "112"], ["h_women", "181"], ["h_child", "1098"], ["h_cyber", "1930"]];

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
// Cases saved by older versions of the app lack the newer lists; fill them in when reading.
const norm = (c) => ({ me: "", type: "other", stage: "", lawyerPhone: "", costs: [], questions: [], prep: {}, have: {}, ...c, dates: c.dates || [], tasks: c.tasks || [], papers: c.papers || [] });
const cases = async () => (await all("cases")).map(norm);
const getCase = async (id) => { const c = await get("cases", id); return c ? norm(c) : null; };
async function saveCase(c) { await write("cases", (s) => s.put(c)); schedule(); }

// ---- small DOM helper: text is always inserted as text, never as HTML ----
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== false && v !== null) el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat(2).filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
const ICONS = {
  home: "M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z",
  cases: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  laws: "M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10",
  help: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  settings: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  plus: "M12 5v14M5 12h14",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  rupee: "M7 5h10M7 9h10M7 5c6 0 6 8 0 8H7l7 6",
  question: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.1",
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  share: "M4 12v7h16v-7M12 3v12M7 8l5-5 5 5",
  check: "M5 12.5l4.5 4.5L19 7.5",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  words: "M4 5h16v11H9l-5 4z",
  edit: "M4 20h4L19 9l-4-4L4 16z",
  bell: "M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21a2 2 0 0 0 4 0",
  card: "M3 6h18v12H3zM3 10h18M7 15h3",
  db: "M12 4c4.4 0 8 1.1 8 2.5S16.4 9 12 9 4 7.9 4 6.5 7.6 4 12 4zM4 6.5v5C4 12.9 7.6 14 12 14s8-1.1 8-2.5v-5M4 11.5v5C4 17.9 7.6 19 12 19s8-1.1 8-2.5v-5",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.1",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  text: "M4 19L9 6l5 13M6 14h6M17 9v10M15 11l2-2 2 2",
  refresh: "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",
  trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6",
  chev: "M9 5l7 7-7 7",
  download: "M12 3v12M7 10l5 5 5-5M4 20h16",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
};
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("class", "ic"); svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", ICONS[name]); svg.append(path);
  return svg;
}
const field = (label, name, value = "", type = "text", extra = {}) =>
  h("label", { class: "field" }, h("span", {}, label), type === "area" ? h("textarea", { name, rows: 3, ...extra }, value) : h("input", { name, type, value, ...extra }));
const select = (label, name, options, value) =>
  h("label", { class: "field" }, h("span", {}, label), h("select", { name }, options.map(([v, text]) => h("option", { value: v, selected: v === value }, text))));
const btn = (label, onclick, kind = "quiet", type = "button") => h("button", { type, class: "btn " + kind, onclick }, label);
const card = (title, ...kids) => h("section", { class: "card" }, title ? h("h2", {}, title) : null, ...kids);
// A second tap while the first is still saving is ignored, so nothing is added twice.
const form = (onsubmit, ...kids) => h("form", { onsubmit: async (e) => { e.preventDefault(); const f = e.target; if (f.dataset.busy) return; f.dataset.busy = "1"; try { await onsubmit(Object.fromEntries(new FormData(f)), f); } catch (err) { console.error(err); alert(t("failed")); } finally { delete f.dataset.busy; } } }, ...kids);
const str = (v, max = 5000) => (typeof v === "string" ? v.slice(0, max) : "");
const dial = (s) => { const d = String(s || "").replace(/[^\d+]/g, "").slice(0, 16); return d.replace(/\D/g, "").length >= 3 ? d : ""; };
const rupees = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
const stageName = (c) => (FLOW[c.type] || FLOW.other).includes(c.stage) ? t("s_" + c.stage) : "";

// A bottom sheet, like the ones in WhatsApp and Instagram. The browser's own dialog handles focus and the Escape key.
function sheet(title, ...kids) {
  const d = h("dialog", { class: "sheet", "aria-label": title }, h("div", { class: "grab", "aria-hidden": "true" }), h("h2", {}, title), ...kids);
  d.addEventListener("close", () => d.remove());
  const realClose = d.close.bind(d);
  d.close = () => { if (d.classList.contains("leaving")) return; d.classList.add("leaving"); setTimeout(realClose, 190); };
  d.addEventListener("cancel", (e) => { e.preventDefault(); d.close(); }); // Escape and the phone's back key
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal();
  return d;
}

// ---- profile, plan and alert choices: kept on the phone ----
const getProfile = () => {
  try { const p = JSON.parse(localStorage.getItem("profile") || "{}"); return { name: str(p.name, 100), phone: str(p.phone, 20), email: str(p.email, 120), city: str(p.city, 100) }; }
  catch { return { name: "", phone: "", email: "", city: "" }; }
};
const setProfile = (p) => localStorage.setItem("profile", JSON.stringify(p));
const alertOn = (k) => pref("alert_" + k, "1") === "1";
const TRIAL_DAYS = 7;
// The free trial counts from the first time the app was opened. It is kept on the phone only, so it is a guide and not a lock.
function trial() {
  let start = localStorage.getItem("trialStart");
  if (!/^\d{4}-\d\d-\d\d$/.test(start || "") || Number.isNaN(Date.parse(start))) { start = today(); localStorage.setItem("trialStart", start); }
  const used = Math.max(0, -daysTo(start)), left = Math.max(0, TRIAL_DAYS - used);
  return { start, used: Math.min(used, TRIAL_DAYS), left, ended: left === 0 };
}
const trialText = (tr) => (tr.ended ? t("planEnded") : tr.left === 1 ? `${t("planFree")} · ${t("trialLeft1")}` : t("planChip", tr.left));
const getRead = () => { try { return new Set(JSON.parse(localStorage.getItem("readNotes") || "[]")); } catch { return new Set(); } };
const markRead = (ids) => { const r = getRead(); ids.forEach((i) => r.add(i)); localStorage.setItem("readNotes", JSON.stringify([...r].slice(-400))); };

// ---- dates ----
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const daysTo = (iso) => Math.round((Date.parse(iso) - Date.parse(today())) / 86400000);
const nice = (iso) => new Date(iso + "T00:00:00").toLocaleDateString({ hi: "hi-IN", bn: "bn-IN" }[pref("lang", "en")] || "en-IN", { day: "numeric", month: "long", year: "numeric" });
const when = (iso) => { const n = daysTo(iso); return n === 0 ? t("today") : n === 1 ? t("tomorrow") : n > 1 ? t("daysLeft", n) : n === -1 ? t("yesterday") : t("daysAgo", -n); };
const validDate = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s));
const upcoming = (list) => list.flatMap((c) => c.dates.filter((d) => daysTo(d.date) >= 0).map((d) => ({ ...d, case: c }))).sort((a, b) => a.date.localeCompare(b.date));

// ---- reminders (Android app only) ----
async function schedule() {
  const N = window.Capacitor?.Plugins?.LocalNotifications;
  if (!native || !N) return;
  try {
    const { notifications: old } = await N.getPending();
    if (old.length) await N.cancel({ notifications: old.map(({ id }) => ({ id })) });
    if (pref("remind") !== "1") return;
    let id = 1;
    const notifications = upcoming(await cases()).slice(0, 30).flatMap((d) => [[-1, 18], [0, 7]].map(([shift, hour]) => {
      const at = new Date(d.date + "T00:00:00"); at.setDate(at.getDate() + shift); at.setHours(hour);
      return { id: id++, title: t("remindTitle") + ": " + nice(d.date), body: d.case.name, schedule: { at, allowWhileIdle: true } };
    })).filter((n) => n.schedule.at > new Date());
    if (notifications.length) await N.schedule({ notifications });
  } catch (e) { console.error(e); }
}

// ---- files: open, share and export ----
const toDataUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
async function hand(blob, name) {
  const { Filesystem, Share } = window.Capacitor?.Plugins || {};
  if (native && Filesystem && Share) {
    const data = (await toDataUrl(blob)).split(",")[1];
    const { uri } = await Filesystem.writeFile({ path: name.replace(/[^\p{L}\p{N}._ -]/gu, "_"), data, directory: "CACHE" });
    return Share.share({ files: [uri] }).then(() => true, () => false); // closing the share sheet is not an error
  } else {
    const a = h("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    return true;
  }
}
async function shareText(text) {
  const { Share } = window.Capacitor?.Plugins || {};
  if (native && Share) return Share.share({ text }).catch(() => {});
  if (navigator.share) return navigator.share({ text }).catch(() => {});
  window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
}
const shareDate = (d) => shareText(t("shareText", `${nice(d.date)} · ${d.case.name}${d.case.court ? " · " + d.case.court : ""}${d.what ? " · " + d.what : ""}`));

async function backup() {
  const files = await Promise.all((await all("files")).map(async (f) => ({ id: f.id, data: await toDataUrl(f.blob) })));
  const blob = new Blob([JSON.stringify({ app: "gx-nyay-ai", version: 2, profile: getProfile(), cases: await all("cases"), files })], { type: "application/json" });
  if (await hand(blob, `nyay-backup-${today()}.json`)) localStorage.setItem("lastBackup", today());
}
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const amountOf = (v) => { const n = Math.round(Number(v) * 100) / 100; return Number.isFinite(n) && n > 0 && n <= 1e9 ? n : 0; };
// A backup file is untrusted input: keep only the fields and values this app knows.
function cleanCase(c) {
  const type = oneOf(c?.type, TYPES, "other");
  const keep = (obj, keys) => Object.fromEntries(Object.entries(obj && typeof obj === "object" ? obj : {}).slice(0, 500).map(([k, v]) => [str(k, 40), Object.fromEntries(keys.filter((x) => v?.[x] === true).map((x) => [x, true]))]));
  return {
    id: str(c?.id, 40) || uid(), name: str(c?.name, 200), court: str(c?.court, 200), number: str(c?.number, 100), other: str(c?.other, 200),
    lawyer: str(c?.lawyer, 200), me: str(c?.me, 200), lawyerPhone: str(c?.lawyerPhone, 30), notes: str(c?.notes), type, stage: oneOf(c?.stage, FLOW[type], ""),
    dates: (c?.dates || []).filter((d) => validDate(d?.date)).map((d) => ({ id: str(d.id, 40) || uid(), date: d.date, what: str(d.what, 500), outcome: oneOf(d.outcome, OUTCOMES, undefined), summary: str(d.summary, 2000), skip: d.skip === true })),
    tasks: (c?.tasks || []).map((x) => ({ id: str(x?.id, 40) || uid(), text: str(x?.text, 500), done: !!x?.done })),
    papers: (c?.papers || []).map((p) => ({ id: str(p?.id, 40), name: str(p?.name, 200), type: str(p?.type, 100), cat: oneOf(p?.cat, CATS, "other") })),
    costs: (c?.costs || []).map((x) => ({ id: str(x?.id, 40) || uid(), date: validDate(x?.date) ? x.date : today(), amount: amountOf(x?.amount), kind: oneOf(x?.kind, KINDS, "other"), paid: x?.paid === true, note: str(x?.note, 300) })).filter((x) => x.amount > 0),
    questions: (c?.questions || []).map((x) => ({ id: str(x?.id, 40) || uid(), text: str(x?.text, 1000), done: !!x?.done, answer: str(x?.answer, 2000) })),
    prep: keep(c?.prep, PREP), have: Object.fromEntries(DOCS.filter((k) => c?.have?.[k] === true).map((k) => [k, true])),
  };
}
async function restore(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { return alert(t("badFile")); }
  if (data?.app !== "gx-nyay-ai" || !Array.isArray(data.cases) || !Array.isArray(data.files)) return alert(t("badFile"));
  for (const f of data.files) {
    if (typeof f?.data !== "string" || !/^data:(image\/[\w.+-]+|application\/pdf);base64,/.test(f.data)) continue;
    const blob = await (await fetch(f.data)).blob();
    await write("files", (s) => s.put({ id: str(f.id, 40), blob }));
  }
  for (const c of data.cases) await write("cases", (s) => s.put(cleanCase(c)));
  if (data.profile && typeof data.profile === "object") setProfile({ name: str(data.profile.name, 100), phone: str(data.profile.phone, 20), email: str(data.profile.email, 120), city: str(data.profile.city, 100) });
  await schedule();
  alert(t("restored"));
  go("#home");
}

// ---- forms that add something to one case. The same form is used on the case page and in the quick sheet. ----
const dateForm = (c, done) => form(async (v) => {
  if (!validDate(v.date)) return;
  c.dates.push({ id: uid(), date: v.date, what: v.what.trim() }); await saveCase(c); done();
}, field(t("date"), "date", "", "date", { required: true }), field(t("purpose"), "what", "", "text", { maxlength: 500 }), btn(t("addDate"), null, "primary", "submit"));

const expenseForm = (c, done) => form(async (v) => {
  const amount = amountOf(v.amount);
  if (!amount) return alert(t("badAmount"));
  c.costs.push({ id: uid(), date: today(), amount, kind: oneOf(v.kind, KINDS, "other"), paid: v.paid === "paid", note: v.note.trim().slice(0, 300) }); await saveCase(c); done();
}, select(t("forWhat"), "kind", KINDS.map((k) => [k, t("k_" + k)]), "lawyer"),
  field(t("amount"), "amount", "", "number", { required: true, min: "0.01", max: "1000000000", step: "0.01", inputmode: "decimal" }),
  select(t("paidOrDue"), "paid", [["paid", t("paid")], ["due", t("due")]], "paid"),
  field(t("note"), "note", "", "text", { maxlength: 300 }), btn(t("addExpense"), null, "primary", "submit"));

const askForm = (c, done) => form(async (v) => {
  if (!v.text.trim()) return;
  c.questions.push({ id: uid(), text: v.text.trim().slice(0, 1000), done: false, answer: "" }); await saveCase(c); done();
}, field(t("qNew"), "text", "", "area", { required: true, maxlength: 1000 }), btn(t("add"), null, "primary", "submit"));

const paperForm = (c, done) => form(async (v, f) => {
  const picked = [...f.querySelector("input[type=file]").files];
  for (const file of picked) {
    if (!/^image\/|^application\/pdf$/.test(file.type)) { alert(t("badType")); continue; }
    if (file.size > MAX_FILE) { alert(t("tooBig")); continue; }
    const pid = uid();
    await write("files", (s) => s.put({ id: pid, blob: file }));
    c.papers.push({ id: pid, name: file.name, type: file.type, cat: oneOf(v.cat, CATS, "other") });
  }
  await saveCase(c); done();
}, select(t("kindOfPaper"), "cat", CATS.map((k) => [k, t("c_" + k)]), "order"),
  h("label", { class: "field" }, h("span", {}, t("takePhoto")), h("input", { type: "file", accept: "image/*,application/pdf", multiple: true, required: true })),
  btn(t("addPaper"), null, "primary", "submit"));

// Opens one of the forms above for a chosen case, from anywhere in the app.
function caseSheet(list, title, build) {
  if (!list.length) { alert(t("addCaseFirst")); return go("#new"); }
  const soonest = upcoming(list)[0]?.case.id;
  let current = list.find((c) => c.id === soonest) || list[0];
  const holder = h("div");
  const done = () => { d.close(); render(); };
  const draw = () => holder.replaceChildren(build(current, done));
  const pick = list.length > 1 ? h("label", { class: "field" }, h("span", {}, t("chooseCase")),
    h("select", { onchange: (e) => { current = list.find((c) => c.id === e.target.value); draw(); } }, list.map((c) => h("option", { value: c.id, selected: c.id === current.id }, c.name)))) : null;
  const d = sheet(title, pick, holder);
  draw();
}

// ---- pieces of screens ----
const hue = (name) => [...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360;
const avatar = (c) => h("span", { class: "av", style: `--h:${hue(c.name)}`, "aria-hidden": "true" }, [...c.name.trim()][0]?.toUpperCase() || "•");
const redrawSoon = () => setTimeout(render, 240); // lets the tick animate before the screen is redrawn
const taskRow = (c, x, showCase) => h("label", { class: "row task" },
  h("input", { type: "checkbox", checked: x.done, onchange: async (e) => { x.done = e.target.checked; await saveCase(c); redrawSoon(); } }),
  h("span", { class: "grow" + (x.done ? " done" : "") }, x.text, showCase ? h("small", {}, c.name) : null));
const dateRow = (d, extra) => h("div", { class: "row" },
  h("span", { class: "grow" }, h("strong", {}, nice(d.date)), h("small", {}, [extra, d.what].filter(Boolean).join(" · ")),
    d.outcome ? h("small", { class: "outcome" }, [t("o_" + d.outcome), d.summary].filter(Boolean).join(" · ")) : null), h("span", { class: "chip" }, when(d.date)));

function outcomeSheet(c, d) {
  const dlg = sheet(t("whatHappened", nice(d.date)),
    form(async (v) => {
      d.outcome = oneOf(v.outcome, OUTCOMES, "other"); d.summary = v.summary.trim().slice(0, 2000);
      if (validDate(v.next) && !c.dates.some((x) => x.date === v.next)) c.dates.push({ id: uid(), date: v.next, what: t("nextHearing") });
      await saveCase(c); dlg.close(); render();
    },
      h("div", { class: "choices", role: "radiogroup", "aria-label": t("whatHappened", nice(d.date)) },
        OUTCOMES.map((k) => h("label", { class: "opt" }, h("input", { type: "radio", name: "outcome", value: k, required: true }), h("span", {}, t("o_" + k))))),
      field(t("summaryAsk"), "summary", "", "area", { maxlength: 2000 }),
      field(t("nextDateAsk"), "next", "", "date"),
      btn(t("save"), null, "primary", "submit")));
}

async function makeSummary(c) {
  const blocks = [{ kind: "title", text: c.name }, { kind: "small", text: [t("typeShort_" + c.type), c.court, c.number].filter(Boolean).join(" · ") }];
  const line = (label, v) => v && blocks.push({ kind: "p", text: `${label}: ${v}` });
  const who = getProfile();
  line(t("pdfFor"), [who.name, who.phone, who.email, who.city].filter(Boolean).join(", "));
  line(t("me"), c.me); line(t("other"), c.other); line(t("lawyer"), [c.lawyer, c.lawyerPhone].filter(Boolean).join(", ")); line(t("stage"), stageName(c));
  const sorted = [...c.dates].sort((a, b) => a.date.localeCompare(b.date));
  const coming = sorted.filter((d) => daysTo(d.date) >= 0), earlier = sorted.filter((d) => daysTo(d.date) < 0).reverse();
  blocks.push({ kind: "h", text: t("allDates") });
  blocks.push({ kind: "p", text: coming.length ? coming.map((d) => `• ${nice(d.date)}${d.what ? " - " + d.what : ""}`).join("\n") : t("none") });
  if (earlier.length) {
    blocks.push({ kind: "h", text: t("pastDates") });
    blocks.push({ kind: "p", text: earlier.map((d) => `• ${nice(d.date)}${d.what ? " - " + d.what : ""}${d.outcome ? "\n   " + [t("o_" + d.outcome), d.summary].filter(Boolean).join(": ") : ""}`).join("\n") });
  }
  if (c.costs.length) {
    const sum = (paid) => c.costs.filter((x) => x.paid === paid).reduce((a, x) => a + x.amount, 0);
    blocks.push({ kind: "h", text: t("money") });
    blocks.push({ kind: "p", text: `${t("totalPaid")}: ${rupees(sum(true))}\n${t("totalDue")}: ${rupees(sum(false))}` });
    blocks.push({ kind: "p", text: [...c.costs].sort((a, b) => b.date.localeCompare(a.date)).map((x) => `• ${nice(x.date)} - ${t("k_" + x.kind)} - ${rupees(x.amount)} - ${t(x.paid ? "paid" : "due")}${x.note ? " (" + x.note + ")" : ""}`).join("\n") });
  }
  const open = c.questions.filter((q) => !q.done);
  if (open.length) { blocks.push({ kind: "h", text: t("askTitle") }); blocks.push({ kind: "p", text: open.map((q) => "• " + q.text).join("\n") }); }
  if (c.notes) { blocks.push({ kind: "h", text: t("notes") }); blocks.push({ kind: "p", text: c.notes }); }
  const pages = drawPages(blocks, (i, n) => `${t("pdfFoot", nice(today()))}  ${t("pdfPage", i + "/" + n)}`);
  await hand(await pdfFromCanvases(pages), `case-summary-${c.name.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40) || "case"}.pdf`);
}

// ---- Home ----
const quick = (list) => h("div", { class: "quick", role: "group", "aria-label": t("home") }, [
  ["plus", "qaCase", () => go("#new")],
  ["calendar", "qaDate", () => caseSheet(list, t("addDate"), dateForm)],
  ["rupee", "qaMoney", () => caseSheet(list, t("addExpense"), expenseForm)],
  ["question", "qaAsk", () => caseSheet(list, t("qNew"), askForm)],
  ["camera", "qaPaper", () => caseSheet(list, t("addPaper"), paperForm)],
].map(([ic, key, fn]) => h("button", { type: "button", class: "qa", onclick: fn }, h("span", { class: "circle" }, icon(ic)), h("span", {}, t(key)))));

const callLink = (c) => dial(c.lawyerPhone) ? h("a", { class: "pill", href: "tel:" + dial(c.lawyerPhone) }, icon("help"), t("call")) : null;

async function home() {
  const list = await cases();
  const up = upcoming(list), next = up[0];
  const out = [quick(list)];

  if (!list.length) {
    out.push(h("section", { class: "hero empty" }, h("small", {}, t("nextDate")), h("strong", {}, t("noDate"))),
      card(t("firstTitle"), h("p", {}, t("firstBody")), h("a", { class: "btn primary", href: "#new" }, t("newCase"))));
  } else {
    out.push(next
      ? h("section", { class: "hero" }, h("small", {}, t("nextDate")), h("strong", {}, nice(next.date)),
        h("span", { class: "when" }, [when(next.date), next.what].filter(Boolean).join(" · ")),
        h("span", { class: "herocase" }, [next.case.name, next.case.court].filter(Boolean).join(" · ")),
        h("div", { class: "acts" }, h("a", { class: "pill", href: "#case/" + next.case.id }, t("openCase")),
          h("button", { type: "button", class: "pill", onclick: () => shareDate(next) }, icon("share"), t("share")), callLink(next.case)))
      : h("section", { class: "hero empty" }, h("small", {}, t("nextDate")), h("strong", {}, t("noDate")),
        h("div", { class: "acts" }, h("button", { type: "button", class: "pill", onclick: () => caseSheet(list, t("addDate"), dateForm) }, icon("calendar"), t("addDate")))));

    // Hearings that have passed with nothing written down: ask what happened.
    const asked = list.flatMap((c) => c.dates.filter((d) => !d.outcome && !d.skip && daysTo(d.date) < 0 && daysTo(d.date) >= -45).map((d) => ({ c, d })))
      .sort((a, b) => b.d.date.localeCompare(a.d.date)).slice(0, 2);
    for (const { c, d } of asked) out.push(h("section", { class: "card nudge" }, h("h2", {}, t("whatHappened", nice(d.date))), h("p", { class: "muted" }, c.name),
      h("div", { class: "pair" }, btn(t("addNote"), () => outcomeSheet(c, d), "primary"), btn(t("notNow"), async () => { d.skip = true; await saveCase(c); render(); }))));

    // The two days before a hearing: a short checklist.
    if (next && daysTo(next.date) <= 2) {
      const c = next.case, got = c.prep[next.id] || {};
      out.push(h("section", { class: "card prep" }, h("h2", {}, t("prepTitle")), h("p", { class: "muted small" }, `${t("prepNote")} ${c.name}`),
        PREP.map((k) => h("label", { class: "row task" }, h("input", { type: "checkbox", checked: got[k] === true, onchange: async (e) => {
          c.prep[next.id] = { ...got, [k]: e.target.checked }; if (!e.target.checked) delete c.prep[next.id][k]; await saveCase(c); redrawSoon();
        } }), h("span", { class: "grow" + (got[k] ? " done" : "") }, t(k))))));
    }
    // The week before a hearing: the questions still to ask.
    if (next && daysTo(next.date) <= 7) {
      const open = next.case.questions.filter((q) => !q.done);
      if (open.length) out.push(h("a", { class: "card link", href: "#case/" + next.case.id, onclick: () => { caseTab = { id: next.case.id, tab: "ask" }; } },
        h("h2", {}, t("askTitle")), h("p", { class: "muted" }, t("qOpen", open.length)), open.slice(0, 3).map((q) => h("p", {}, "• " + q.text))));
    }

    out.push(h("h2", { class: "sec" }, t("yourCases")), ...[...list].sort((a, b) => (upcoming([a])[0]?.date || "9").localeCompare(upcoming([b])[0]?.date || "9")).map(caseCard));
    const tasks = list.flatMap((c) => c.tasks.filter((x) => !x.done).map((x) => [c, x]));
    if (tasks.length) out.push(card(t("todo"), tasks.map(([c, x]) => taskRow(c, x, true))));
  }

  out.push(h("div", { class: "tiles" },
    h("a", { class: "tile", href: "#words" }, icon("words"), h("strong", {}, t("words")), h("small", {}, t("wordsTile"))),
    h("a", { class: "tile", href: "#help" }, icon("help"), h("strong", {}, t("helpTitle")), h("small", {}, t("helpTile")))));
  const day = lawOfTheDay();
  if (day) out.push(card(t("lotd"), h("div", { class: "row" }, h("span", { class: "chip" }, `${day.act} ${day.num}`), h("strong", { class: "grow" }, day.title)), h("p", {}, day.note), h("small", {}, t("lotdNote")),
    btn(t("readMore"), () => { lawQuery.q = `${day.act} ${day.num}`; lawQuery.group = ""; go("#laws"); })));
  if (!native) out.push(card(null, h("a", { class: "btn quiet", href: APK_URL }, t("getAndroid"))));
  out.push(h("p", { class: "muted small" }, t("about")));
  return out;
}

const caseCard = (c) => {
  const nextDate = upcoming([c])[0];
  return h("a", { class: "card casecard", href: "#case/" + c.id, onclick: () => { caseTab = { id: c.id, tab: "progress" }; } }, avatar(c),
    h("span", { class: "grow" }, h("strong", {}, c.name), h("small", {}, [c.court, c.number].filter(Boolean).join(" · ")),
      h("span", { class: "chips" }, stageName(c) ? h("span", { class: "chip" }, stageName(c)) : null, nextDate ? h("span", { class: "chip hot" }, `${nice(nextDate.date)} · ${when(nextDate.date)}`) : null)));
};

// One simple note a day, taken from the notes already in the Laws list. The same section shows all day.
function lawOfTheDay() {
  const pool = SECTIONS.filter((s) => s.note);
  return pool.length ? pool[Math.floor(Date.now() / 86400000) % pool.length] : null;
}

// ---- Cases ----
async function caseList() {
  const list = await cases();
  return [h("h1", {}, t("cases")), h("a", { class: "btn primary", href: "#new" }, t("newCase")),
    !list.length ? h("p", { class: "muted" }, t("noCases")) : null, list.map(caseCard)];
}

async function caseForm(id) {
  const c = id ? await getCase(id) : norm({ id: uid(), name: "", court: "", number: "", other: "", lawyer: "", notes: "" });
  if (!c) return caseList();
  return [h("h1", {}, id ? t("edit") : t("newCase")), card(null, form(async (v) => {
    await saveCase(Object.assign(c, v, { name: v.name.trim() || t("caseName"), type: oneOf(v.type, TYPES, "other"), lawyerPhone: str(v.lawyerPhone, 30) }));
    if (!FLOW[c.type].includes(c.stage)) { c.stage = ""; await saveCase(c); }
    navigator.storage?.persist?.();
    caseTab = { id: c.id, tab: "progress" };
    go("#case/" + c.id);
  },
    field(t("caseName"), "name", c.name, "text", { required: true, maxlength: 200 }),
    field(t("me"), "me", id ? c.me : c.me || getProfile().name, "text", { maxlength: 200, autocomplete: "name" }),
    select(t("caseType"), "type", TYPES.map((k) => [k, t("type_" + k)]), c.type),
    field(t("court"), "court", c.court), field(t("number"), "number", c.number),
    field(t("other"), "other", c.other), field(t("lawyer"), "lawyer", c.lawyer),
    field(t("lawyerPhone"), "lawyerPhone", c.lawyerPhone, "tel", { inputmode: "tel", maxlength: 30 }),
    field(t("notes"), "notes", c.notes, "area"),
    h("div", { class: "pair" }, btn(t("save"), null, "primary", "submit"), btn(t("cancel"), () => history.back()))))];
}

let caseTab = { id: "", tab: "progress" };
const TABS = [["progress", "progress"], ["dates", "dates"], ["money", "money"], ["papers", "papers"], ["ask", "asking"], ["todo", "todo"]];

async function caseView(id) {
  const c = await getCase(id);
  if (!c) return caseList();
  if (caseTab.id !== id) caseTab = { id, tab: "progress" };
  const drop = async (list, item) => { if (!confirm(t("delAsk"))) return; c[list] = c[list].filter((x) => x.id !== item.id); await saveCase(c); if (list === "papers") await write("files", (s) => s.delete(item.id)); render(); };
  const x = (list, item) => h("button", { type: "button", class: "x", "aria-label": t("del"), onclick: () => drop(list, item) }, "✕");
  const again = () => render();
  const nextOne = upcoming([c])[0];

  const panels = {
    progress: () => {
      const flow = FLOW[c.type], at = flow.indexOf(c.stage);
      return [card(t("caseType"), h("div", { class: "seg", role: "group", "aria-label": t("caseType") }, TYPES.map((k) => h("button", { type: "button", "aria-pressed": String(c.type === k), onclick: async () => { c.type = k; if (!FLOW[k].includes(c.stage)) c.stage = ""; await saveCase(c); render(); } }, t("typeShort_" + k))))),
        card(t("stage"), h("p", { class: "muted small" }, at < 0 ? t("notSet") : at < flow.length - 1 ? t("nextStageIs", t("s_" + flow[at + 1])) : ""),
          h("ol", { class: "steps" }, flow.map((k, i) => h("li", { class: "step " + (at < 0 ? "" : i < at ? "past" : i === at ? "now" : "") },
            h("button", { type: "button", "aria-pressed": String(i === at), onclick: async () => { c.stage = k; await saveCase(c); render(); } },
              h("span", { class: "dot", "aria-hidden": "true" }, i < at ? icon("check") : String(i + 1)),
              h("span", { class: "txt" }, h("strong", {}, t("s_" + k)), h("small", {}, t("sd_" + k))),
              i === at ? h("span", { class: "chip" }, t("nowHere")) : null)))),
          h("p", { class: "muted small" }, t("stageNote")))];
    },
    dates: () => {
      const sorted = [...c.dates].sort((a, b) => a.date.localeCompare(b.date));
      const row = (d) => { const r = dateRow(d); if (daysTo(d.date) < 0 && !d.outcome) r.querySelector(".grow").append(btn(t("addNote"), () => outcomeSheet(c, d))); r.append(x("dates", d)); return r; };
      const coming = sorted.filter((d) => daysTo(d.date) >= 0), earlier = sorted.filter((d) => daysTo(d.date) < 0).reverse();
      return [card(t("allDates"), coming.length ? coming.map(row) : h("p", { class: "muted" }, t("noDates")), dateForm(c, again)),
        earlier.length ? card(t("pastDates"), earlier.map(row)) : null];
    },
    money: () => {
      const sum = (paid) => c.costs.filter((e) => e.paid === paid).reduce((a, e) => a + e.amount, 0);
      return [h("div", { class: "pair stats" }, h("div", { class: "card stat" }, h("small", {}, t("totalPaid")), h("strong", {}, rupees(sum(true)))), h("div", { class: "card stat" }, h("small", {}, t("totalDue")), h("strong", {}, rupees(sum(false))))),
        card(t("money"), c.costs.length ? [...c.costs].sort((a, b) => b.date.localeCompare(a.date)).map((e) => h("div", { class: "row" },
          h("span", { class: "grow" }, h("strong", {}, rupees(e.amount)), h("small", {}, [t("k_" + e.kind), nice(e.date), e.note].filter(Boolean).join(" · "))),
          e.paid ? h("span", { class: "chip" }, t("paid")) : btn(t("markPaid"), async () => { e.paid = true; await saveCase(c); render(); }), x("costs", e))) : h("p", { class: "muted" }, t("noMoney")),
          expenseForm(c, again))];
    },
    papers: () => [card(t("keepPapers"), h("p", { class: "muted small" }, t("keepNote")), DOCS.map((k) => h("label", { class: "row task" },
        h("input", { type: "checkbox", checked: c.have[k] === true, onchange: async (e) => { if (e.target.checked) c.have[k] = true; else delete c.have[k]; await saveCase(c); redrawSoon(); } }),
        h("span", { class: "grow" + (c.have[k] ? " done" : "") }, t(k))))),
      card(t("papers"), c.papers.map((p) => h("div", { class: "row" }, h("span", { class: "grow" }, p.name, h("small", {}, t("c_" + (p.cat || "other")))),
        btn(t("open"), async () => { const f = await get("files", p.id); if (f) await hand(f.blob, p.name); }), x("papers", p))), paperForm(c, again))],
    ask: () => [card(t("askTitle"), c.questions.length ? c.questions.map((q) => h("div", { class: "q" }, h("div", { class: "row" },
        h("label", { class: "row task grow" }, h("input", { type: "checkbox", checked: q.done, onchange: async (e) => { q.done = e.target.checked; await saveCase(c); redrawSoon(); } }), h("span", { class: "grow" + (q.done ? " done" : "") }, q.text)), x("questions", q)),
        h("label", { class: "field" }, h("span", {}, t("qAnswer")), h("textarea", { rows: 2, maxlength: 2000, onchange: async (e) => { q.answer = e.target.value.slice(0, 2000); await saveCase(c); } }, q.answer)))) : h("p", { class: "muted" }, t("qNone")), askForm(c, again))],
    todo: () => [card(t("todo"), c.tasks.map((task) => h("div", { class: "row" }, taskRow(c, task), x("tasks", task))),
      form(async (v) => { if (!v.text.trim()) return; c.tasks.push({ id: uid(), text: v.text.trim(), done: false }); await saveCase(c); render(); },
        field(t("task"), "text", "", "text", { required: true, maxlength: 500 }), btn(t("add"), null, "quiet", "submit")))],
  };

  return [
    h("div", { class: "casehead" }, avatar(c), h("div", { class: "grow" }, h("h1", {}, c.name), h("small", {}, [t("typeShort_" + c.type), c.court, c.number].filter(Boolean).join(" · ")),
      c.me ? h("small", {}, `${t("me")}: ${c.me}`) : null, c.other ? h("small", {}, `${t("other")}: ${c.other}`) : null, c.lawyer ? h("small", {}, `${t("lawyer")}: ${c.lawyer}`) : null)),
    h("div", { class: "acts" }, callLink(c), nextOne ? h("button", { type: "button", class: "pill", onclick: () => shareDate(nextOne) }, icon("share"), t("share")) : null,
      h("button", { type: "button", class: "pill", onclick: () => makeSummary(c).catch((e) => { console.error(e); alert(t("failed")); }) }, icon("doc"), t("makePdf")),
      h("a", { class: "pill", href: "#edit/" + c.id }, icon("edit"), t("edit"))),
    c.notes ? card(t("notes"), h("p", { class: "pre" }, c.notes)) : null,
    h("div", { class: "seg scroll", role: "group", "aria-label": c.name }, TABS.map(([k, label]) => h("button", { type: "button", "aria-pressed": String(caseTab.tab === k), onclick: () => { caseTab.tab = k; render(); } }, t(label)))),
    ...panels[caseTab.tab](),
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
    tabs, h("p", { class: "muted small" }, t("lawWarn", SECTIONS.length)), h("a", { class: "btn quiet", href: "#words" }, t("words")), list];
}

// ---- court words and help ----
function wordsPage() {
  const list = h("div", { class: "stack", "aria-live": "polite" });
  const fill = (q) => {
    const i = langIndex(), needle = q.trim().toLowerCase();
    const hits = GLOSSARY.filter(([word, means]) => !needle || word.toLowerCase().includes(needle) || means[i].toLowerCase().includes(needle));
    list.replaceChildren(...(hits.length ? hits.map(([word, means]) => h("details", { class: "card law" }, h("summary", {}, h("strong", {}, word)), h("p", {}, means[i]))) : [h("p", { class: "muted" }, t("noWord"))]));
  };
  fill("");
  return [h("h1", {}, t("words")), h("p", { class: "muted" }, t("wordsIntro")),
    h("input", { type: "search", "aria-label": t("wordSearch"), placeholder: t("wordSearch"), autocomplete: "off", oninput: (e) => fill(e.target.value) }), list];
}
function helpPage() {
  return [h("h1", {}, t("helpTitle")), h("p", { class: "muted" }, t("helpIntro")),
    card(null, HELPS.map(([k, num]) => h("a", { class: "row callrow", href: "tel:" + num }, icon("help"), h("span", { class: "grow" }, t(k)), h("strong", { class: "num" }, num)))),
    card(t("legalAidTitle"), h("p", {}, t("legalAid"))),
    h("a", { class: "btn quiet", href: "#words" }, t("words"))];
}

const chevron = () => { const c = icon("chev"); c.setAttribute("class", "ic chev"); return c; };
function srow(ic, label, sub, act, trailing) {
  const kids = [h("span", { class: "sic" }, icon(ic)), h("span", { class: "txt" }, h("strong", {}, label), sub ? h("small", {}, sub) : null), trailing === undefined ? chevron() : trailing];
  return typeof act === "string" ? h("a", { class: "srow", href: act }, ...kids) : h("button", { type: "button", class: "srow", onclick: act }, ...kids);
}
const toggleRow = (ic, label, key, on, onChange) => h("label", { class: "srow" }, h("span", { class: "sic" }, icon(ic)), h("span", { class: "txt" }, h("strong", {}, label)),
  h("input", { type: "checkbox", class: "switch", role: "switch", checked: on, onchange: (e) => onChange(e.target) }));
const group = (title, ...rows) => [title ? h("h2", { class: "gtitle" }, title) : null, h("section", { class: "card group" }, ...rows.filter(Boolean))];
const pickSheet = (title, key, options, fallback) => {
  const d = sheet(title, h("div", { class: "choices", role: "radiogroup", "aria-label": title }, options.map(([v, name]) =>
    h("label", { class: "opt" }, h("input", { type: "radio", name: key, value: v, checked: pref(key, fallback) === v, onchange: () => { localStorage.setItem(key, v); look(); schedule(); d.close(); render(); } }), h("span", {}, name)))));
};

function settings() {
  const p = getProfile(), tr = trial();
  const langName = LANGS[langIndex()][1], lookName = t({ auto: "auto", light: "light", dark: "dark" }[pref("theme", "auto")]);
  const last = localStorage.getItem("lastBackup");
  const status = h("small", { role: "status" });
  return [
    h("h1", {}, t("settings")),
    h("a", { class: "card profilecard", href: "#profile" }, avatar({ name: p.name || "?" }),
      h("span", { class: "grow" }, h("strong", {}, p.name || t("pAddDetails")), p.phone ? h("small", {}, p.phone) : null, h("span", { class: "planchip" }, trialText(tr))), chevron()),
    ...group(t("sAccount"),
      srow("user", t("sProfile"), p.name ? "" : t("pAddDetails"), "#profile"),
      srow("card", t("sPlanRow"), trialText(tr), "#plan"),
      srow("bell", t("notifications"), "", "#notifications"),
      srow("bell", t("sAlertsRow"), "", "#alerts")),
    ...group(t("sPrefs"),
      srow("globe", t("sLangRow"), langName, () => pickSheet(t("chooseLang"), "lang", LANGS, "en")),
      srow("sun", t("sLookRow"), lookName, () => pickSheet(t("chooseLook"), "theme", [["auto", t("auto")], ["light", t("light")], ["dark", t("dark")]], "auto")),
      toggleRow("text", t("textSize"), "big", pref("big") === "1", (box) => { localStorage.setItem("big", box.checked ? "1" : "0"); look(); }),
      native ? toggleRow("bell", t("remind"), "remind", pref("remind") === "1", async (box) => {
        localStorage.setItem("remind", box.checked ? "1" : "0");
        if (box.checked) { const r = await window.Capacitor.Plugins.LocalNotifications.requestPermissions(); if (r.display !== "granted") { box.checked = false; localStorage.setItem("remind", "0"); } }
        await schedule();
      }) : null),
    ...group(t("sDataH"),
      srow("db", t("sDataRow"), last ? t("lastBackup", nice(last)) : t("noBackup"), "#data"),
      srow("download", t("backup"), "", () => backup().catch((e) => { console.error(e); alert(t("failed")); }))),
    ...group(t("sHelpH"),
      srow("help", t("helpTitle"), "", "#help"),
      srow("words", t("words"), "", "#words"),
      srow("share", t("sInvite"), "", () => shareText(t("inviteText", APK_URL))),
      native ? h("button", { type: "button", class: "srow", onclick: async () => {
        status.textContent = "…";
        try { const u = await findUpdate(); status.textContent = u ? "" : t("upToDate"); if (u) showUpdate(u); } catch (err) { console.warn(err.message); status.textContent = t("noNet"); }
      } }, h("span", { class: "sic" }, icon("refresh")), h("span", { class: "txt" }, h("strong", {}, t("checkUpdate")), status)) : null,
      srow("info", t("sAbout"), "", "#about")),
    h("p", { class: "muted small" }, "GX Nyay AI · " + window.VERSION),
  ];
}

function profilePage() {
  const p = getProfile();
  return [h("h1", {}, t("pTitle")),
    h("section", { class: "card profilecard" }, avatar({ name: p.name || "?" }), h("span", { class: "grow" }, h("strong", {}, p.name || t("pAddDetails")), p.phone ? h("small", {}, p.phone) : null)),
    card(null, h("p", { class: "muted" }, t("pWhy")), form(async (v, f) => {
      const phone = v.phone.trim(), email = v.email.trim();
      if (phone && phone.replace(/\D/g, "").length < 7) return alert(t("pBadPhone"));
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return alert(t("pBadEmail"));
      setProfile({ name: v.name.trim().slice(0, 100), phone: phone.slice(0, 20), email: email.slice(0, 120), city: v.city.trim().slice(0, 100) });
      f.querySelector("[role=status]").textContent = t("pSaved");
      updateBell();
    },
      field(t("pName"), "name", p.name, "text", { autocomplete: "name", maxlength: 100 }),
      field(t("pPhone"), "phone", p.phone, "tel", { autocomplete: "tel", inputmode: "tel", maxlength: 20 }),
      field(t("pEmail"), "email", p.email, "email", { autocomplete: "email", maxlength: 120 }),
      field(t("pCity"), "city", p.city, "text", { autocomplete: "address-level2", maxlength: 100 }),
      h("p", { class: "muted small", role: "status" }), btn(t("pSave"), null, "primary", "submit")))];
}

function planPage() {
  const tr = trial();
  const feats = ["f_cases", "f_dates", "f_prep", "f_money", "f_papers", "f_pdf", "f_laws", "f_langs", "f_backup"];
  return [h("h1", {}, t("planTitle")),
    card(null, h("small", {}, tr.ended ? t("planEnded") : t("planNow")), h("h2", {}, trialText(tr)),
      h("progress", { max: TRIAL_DAYS, value: tr.used, "aria-label": trialText(tr) }),
      h("p", {}, tr.ended ? t("planEndedNote") : t("planNowNote")), h("small", {}, t("trialStarted", nice(tr.start)))),
    h("section", { class: "card pricecard" }, h("small", {}, t("planPaid")), h("div", { class: "price" }, t("planPrice")), h("p", {}, t("planPaidNote")),
      h("h2", {}, t("planIncl")), feats.map((k) => h("div", { class: "feat" }, icon("check"), h("span", {}, t(k)))),
      btn(t("planUpgrade"), () => {
        const note = h("p", { class: "muted", role: "status" }, pref("upgradeNote") === "1" ? t("planNotified") : "");
        const d = sheet(t("planSoonTitle"), h("p", {}, t("planSoon")), note,
          btn(t("planNotify"), () => { localStorage.setItem("upgradeNote", "1"); note.textContent = t("planNotified"); }, "primary"), btn(t("close"), () => d.close()));
      }, "primary")),
    card(t("billTitle"), h("p", {}, t("billNone")), h("h2", {}, t("billHist")), h("p", { class: "muted" }, t("billNoHist")))];
}

async function dataPage() {
  const list = await cases(), files = await all("files");
  const count = (f) => list.reduce((n, c) => n + f(c), 0);
  let space = "—";
  try { const e = await navigator.storage?.estimate?.(); if (e?.usage !== undefined) space = e.usage < 1048576 ? Math.max(1, Math.round(e.usage / 1024)) + " KB" : (e.usage / 1048576).toFixed(1) + " MB"; } catch { /* some phones do not report it */ }
  const last = localStorage.getItem("lastBackup");
  const stat = (label, v) => h("div", { class: "card" }, h("small", {}, label), h("strong", {}, String(v)));
  return [h("h1", {}, t("dataTitle")), h("p", { class: "muted" }, t("dataSafe")),
    h("div", { class: "statgrid" }, stat(t("dataCases"), list.length), stat(t("dataDates"), count((c) => c.dates.length)), stat(t("dataPapers"), files.length),
      stat(t("dataMoney"), count((c) => c.costs.length)), stat(t("dataQs"), count((c) => c.questions.length)), stat(t("dataSpace"), space)),
    card(t("backup"), h("p", { class: "muted" }, t("backupWhy")), h("p", {}, last ? t("lastBackup", nice(last)) : t("noBackup")),
      btn(t("backup"), () => backup().then(render).catch((e) => { console.error(e); alert(t("failed")); }), "primary"),
      h("label", { class: "field" }, h("span", {}, t("restore")), h("input", { type: "file", onchange: (e) => e.target.files[0] && restore(e.target.files[0]).catch(() => alert(t("failed"))) }))),
    btn(t("eraseAll"), async () => { if (!confirm(t("delAsk"))) return; await write("cases", (s) => s.clear()); await write("files", (s) => s.clear());
      ["profile", "readNotes", "lastBackup", "upgradeNote"].forEach((k) => localStorage.removeItem(k));
      await schedule(); go("#home"); }, "danger")];
}

function alertsPage() {
  const tog = (ic, label, k) => toggleRow(ic, label, k, alertOn(k), (box) => { localStorage.setItem("alert_" + k, box.checked ? "1" : "0"); updateBell(); });
  return [h("h1", {}, t("sAlertsRow")), h("p", { class: "muted" }, t("alertNote")),
    card(null, tog("calendar", t("alertHear"), "hear"), tog("rupee", t("alertMoney"), "money"), tog("info", t("alertTips"), "tips"))];
}

function aboutPage() {
  return [h("h1", {}, t("sAbout")), card(null, h("strong", {}, "GX Nyay AI"), h("small", {}, `${t("version")} ${window.VERSION}`), h("small", {}, t("aboutBy"))),
    card(t("aboutPrivacy"), h("p", {}, t("aboutPrivacyText"))), card(null, h("p", {}, t("aboutLawText")), h("p", { class: "muted small" }, t("about")))];
}

// ---- notifications: reminders and guidance made from the person's own cases, plus a few built-in tips ----
async function buildNotes() {
  const list = await cases(), out = [], profile = getProfile(), tr = trial();
  const open = (c, tab) => ({ hash: "#case/" + c.id, caseId: c.id, tab, label: t("openCase") });
  for (const c of list) {
    const sub = c.name;
    if (alertOn("hear")) {
      for (const d of c.dates) {
        const n = daysTo(d.date);
        if (n >= 0 && n <= 3) out.push({ id: `h-${d.id}-${n}`, ic: "calendar", rank: n, title: n === 0 ? t("nHearToday") : n === 1 ? t("nHearTomorrow") : t("nHearDays", n), sub: `${c.name} · ${when(d.date)}`,
          body: [`${c.name}${c.court ? " · " + c.court : ""}`, `${nice(d.date)}${d.what ? " · " + d.what : ""}`, t("nHearTip")], go: open(c, "dates") });
        if (n < 0 && n >= -14 && !d.outcome && !d.skip) out.push({ id: `o-${d.id}`, ic: "edit", rank: 10, title: t("nOutcome", nice(d.date)), sub, body: [c.name, t("nOutcomeBody")], go: open(c, "dates") });
      }
      const next = upcoming([c])[0], asks = c.questions.filter((q) => !q.done);
      if (next && daysTo(next.date) <= 7 && asks.length) out.push({ id: `a-${c.id}-${asks.length}`, ic: "question", rank: 20, title: t("nAsk", asks.length), sub, body: [c.name, t("nAskBody"), ...asks.map((q) => "• " + q.text)], go: open(c, "ask") });
    }
    if (alertOn("money")) {
      const due = c.costs.filter((x) => !x.paid).reduce((a, x) => a + x.amount, 0);
      if (due > 0) out.push({ id: `m-${c.id}-${due}`, ic: "rupee", rank: 30, title: t("nMoney", rupees(due)), sub, body: [c.name, t("nMoneyBody")], go: open(c, "money") });
    }
  }
  if (alertOn("tips")) {
    const last = localStorage.getItem("lastBackup");
    if (list.length && (!last || daysTo(last) < -30)) out.push({ id: `b-${last || "none"}`, ic: "download", rank: 40, title: t("nBackup"), sub: t("tipLabel"), body: [t("nBackupBody")], go: { hash: "#data", label: t("backup") } });
    if (!profile.name || !profile.phone) out.push({ id: "profile", ic: "user", rank: 45, title: t("nProfile"), sub: t("tipLabel"), body: [t("nProfileBody")], go: { hash: "#profile", label: t("pAddDetails") } });
  }
  if (tr.ended || tr.left <= 3) out.push({ id: tr.ended ? "t-ended" : `t-${tr.left}`, ic: "card", rank: 50, title: tr.ended ? t("nTrialEnded") : tr.left === 1 ? t("nTrialLast") : t("nTrial", tr.left), sub: t("planTitle"), body: [t("nTrialBody")], go: { hash: "#plan", label: t("planTitle") } });
  if (alertOn("tips")) [["g1", "doc", null], ["g2", "edit", null], ["g3", "help", "#help"], ["g4", "question", null], ["g5", "words", "#words"]].forEach(([k, ic, hash], i) =>
    out.push({ id: k, ic, rank: 100 + i, title: t(k + "t"), sub: t("tipLabel"), body: [t(k + "b")], go: hash ? { hash, label: t(k === "g3" ? "helpTitle" : "words") } : null }));
  return out.sort((a, b) => a.rank - b.rank);
}

async function updateBell() {
  const bell = document.getElementById("bell"), badge = bell.querySelector(".badge");
  const read = getRead(), n = (await buildNotes()).filter((x) => !read.has(x.id)).length;
  badge.hidden = n === 0; badge.textContent = n > 9 ? "9+" : String(n);
  bell.setAttribute("aria-label", n ? t("bellNew", n) : t("notifications"));
}

function openNote(n) {
  markRead([n.id]);
  const d = sheet(n.title, h("div", { class: "notesheet" }, h("span", { class: "sic" }, icon(n.ic)), n.body.map((line) => h("p", { class: "pre" }, line)),
    n.go ? btn(n.go.label, () => { d.close(); if (n.go.tab) caseTab = { id: n.go.caseId, tab: n.go.tab }; go(n.go.hash); }, "primary") : null,
    btn(t("close"), () => d.close())));
  d.addEventListener("close", () => { updateBell(); if (location.hash === "#notifications") render(); });
}

async function notificationsPage() {
  const notes = await buildNotes(), read = getRead();
  const fresh = notes.filter((n) => !read.has(n.id)), old = notes.filter((n) => read.has(n.id));
  const row = (n) => h("button", { type: "button", class: "note" + (read.has(n.id) ? "" : " unread"), onclick: () => openNote(n) }, h("span", { class: "sic" }, icon(n.ic)),
    h("span", { class: "txt" }, h("strong", {}, n.title), n.sub ? h("small", {}, n.sub) : null), read.has(n.id) ? null : h("span", { class: "dotnew", "aria-hidden": "true" }));
  return [h("h1", {}, t("notifications")),
    fresh.length ? btn(t("markAllRead"), async () => { markRead(fresh.map((n) => n.id)); await updateBell(); render(); }) : null,
    !notes.length ? h("p", { class: "muted" }, t("noNotes")) : null,
    fresh.length ? [h("h2", { class: "sec" }, t("newGroup")), h("section", { class: "card notes" }, fresh.map(row))] : null,
    old.length ? [h("h2", { class: "sec" }, t("earlier")), h("section", { class: "card notes" }, old.map(row))] : null];
}

// ---- router ----
function look() {
  const root = document.documentElement;
  root.dataset.theme = pref("theme", "auto");
  root.classList.toggle("big", pref("big") === "1");
  root.lang = { hl: "hi-Latn" }[pref("lang", "en")] || pref("lang", "en");
}
const go = (hash) => (location.hash === hash ? render() : (location.hash = hash));
const TABBAR = [["home", "home"], ["cases", "cases"], ["laws", "laws"], ["help", "help"], ["settings", "settings"]];
// Where each screen sits: the five tabs are side by side; deeper screens open on top of one.
const LEVEL = { case: 1, new: 1, edit: 1, words: 1, notifications: 1, profile: 1, plan: 1, data: 1, alerts: 1, about: 1 };
const PARENT = { case: "#cases", new: "#cases", edit: "#cases", words: "#laws", notifications: "#home", profile: "#settings", plan: "#settings", data: "#settings", alerts: "#settings", about: "#settings" };
const TABOF = { new: "cases", edit: "cases", case: "cases", words: "laws", notifications: "home", profile: "settings", plan: "settings", data: "settings", alerts: "settings", about: "settings" };
const tabOf = (page) => Math.max(0, TABBAR.findIndex(([k]) => k === (TABOF[page] || page || "home")));
const wantsMotion = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
let turn = 0, shown = null, stepsInApp = 0;

function buildNav() {
  const nav = document.getElementById("nav");
  nav.append(h("span", { class: "ind", "aria-hidden": "true" }), ...TABBAR.map(([k, ic]) =>
    h("a", { href: "#" + k, "data-k": k }, h("span", { class: "tabic" }, icon(ic)), h("span", { class: "lbl" }))));
}
function updateNav(page) {
  const nav = document.getElementById("nav"), at = tabOf(page);
  nav.style.setProperty("--i", at);
  [...nav.querySelectorAll("a")].forEach((a, i) => {
    a.querySelector(".lbl").textContent = t(a.dataset.k);
    if (i === at) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  const back = document.getElementById("back");
  back.setAttribute("aria-label", t("back"));
  const deep = !!LEVEL[page];
  back.hidden = !deep; back.inert = !deep;
}
function goBack() {
  const page = location.hash.slice(1).split("/")[0];
  if (stepsInApp > 0) history.back(); else location.hash = PARENT[page] || "#home";
}

// Sections fade and rise as they scroll into view, one after another.
let seen;
function revealOnScroll(root) {
  seen?.disconnect();
  const items = [...root.children].flatMap((el) => (el.classList.contains("stack") ? [...el.children] : [el])).concat([...root.querySelectorAll(".steps > li")]);
  seen = new IntersectionObserver((entries) => {
    const showing = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    showing.forEach((e, i) => {
      const el = e.target;
      el.style.setProperty("--d", Math.min(i, 8) * 60 + "ms");
      el.classList.add("in");
      seen.unobserve(el);
      setTimeout(() => { el.classList.remove("reveal", "in"); el.style.removeProperty("--d"); }, Math.min(i, 8) * 60 + 900);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
  items.forEach((el) => { el.classList.add("reveal"); seen.observe(el); });
}
// The next-hearing card leans a little toward the finger.
function tilt(el) {
  const reset = () => { el.classList.remove("tilting"); el.style.transform = ""; };
  el.addEventListener("pointermove", (e) => {
    if (!wantsMotion()) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.classList.add("tilting");
    el.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
  });
  el.addEventListener("pointerleave", reset); el.addEventListener("pointerup", reset); el.addEventListener("pointercancel", reset);
}

async function render() {
  const mine = ++turn;
  const hash = location.hash || "#home";
  const [page, id] = hash.slice(1).split("/");
  const pages = { cases: caseList, case: () => caseView(id), new: () => caseForm(), edit: () => caseForm(id), laws, words: wordsPage, help: helpPage, settings, notifications: notificationsPage, profile: profilePage, plan: planPage, data: dataPage, alerts: alertsPage, about: aboutPage };
  const view = await (pages[page] || home)();
  if (mine !== turn) return;
  const main = document.getElementById("main"), moved = shown !== null && shown.hash !== hash, first = shown === null;
  // Which way did we go? Deeper = forward, shallower = back, same level = left or right along the tab bar.
  let dir = "";
  if (moved) {
    const from = shown.page, dl = (LEVEL[page] || 0) - (LEVEL[from] || 0);
    dir = dl > 0 ? "fwd" : dl < 0 ? "back" : tabOf(page) > tabOf(from) ? "right" : tabOf(page) < tabOf(from) ? "left" : "fwd";
    stepsInApp += dl >= 0 ? 1 : -1; if (stepsInApp < 0) stepsInApp = 0;
  }
  const y = scrollY, animate = wantsMotion() && (moved || first);
  const swap = () => {
    main.replaceChildren(...view.flat(2).filter(Boolean));
    main.dataset.anim = animate ? "1" : "0"; main.dataset.dir = dir;
    updateNav(page); updateBell();
    scrollTo(0, moved ? 0 : y);
    if (animate) revealOnScroll(main);
    main.querySelectorAll(".hero").forEach(tilt);
  };
  document.documentElement.dataset.dir = dir;
  if (moved && animate && document.startViewTransition) {
    const vt = document.startViewTransition(swap);
    await vt.updateCallbackDone.catch(() => {});
  } else swap();
  shown = { hash, page };
}

(async () => {
  look();
  if (wantsMotion()) document.documentElement.classList.add("anim");
  if (!document.startViewTransition) document.documentElement.classList.add("no-vt");
  buildNav();
  document.getElementById("back").addEventListener("click", goBack);
  addEventListener("scroll", () => document.querySelector("header").classList.toggle("scrolled", scrollY > 8), { passive: true });
  db = await openDb();
  addEventListener("hashchange", () => { document.querySelectorAll("dialog.sheet").forEach((d) => d.close()); render(); });
  const App = window.Capacitor?.Plugins?.App;
  if (native && App) App.addListener("backButton", () => {
    const card = [...document.querySelectorAll("dialog.sheet:not(.leaving)")].pop();
    if (card) card.close();
    else if (location.hash && location.hash !== "#home") goBack();
    else App.exitApp();
  });
  await render();
  schedule();
  checkForUpdate();
  addEventListener("online", checkForUpdate);
  if (!native && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
})();
