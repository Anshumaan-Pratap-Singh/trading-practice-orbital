/* Maths Workbook: app shell. Modules are folders under modules/ listed in modules/index.json,
   so a new module (e.g. MA138) is new content files plus one registry line. */
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { cloudOn, useCloudUser, needsVerify, AuthScreens, Splash, AccountBtn, cloudSignOut } from "./cloud.jsx";
import { useAccount } from "./core.jsx";
import { Ic, Ctx, makeDoc, lsGet, lsSet, today, setRefs, dailyLeft, focus, Modal, Banner } from "./core.jsx";
import { Dashboard } from "./dashboard.jsx";
import { LessonsView, RefPop, buildRefs, useRefTable } from "./lessons.jsx";
import { DrillsView, Practice } from "./drills.jsx";
import { ExamsView } from "./exams.jsx";
import { FlashcardsView } from "./flashcards.jsx";

const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "lessons", label: "Lessons" },
  { id: "drills", label: "Drills" },
  { id: "flashcards", label: "Flashcards" },
  { id: "exams", label: "Exams" }
];
const parseHash = () => {
  const h = (location.hash || "").replace("#", "");
  const i = h.indexOf("-");
  const tab = i < 0 ? h : h.slice(0, i), sub = i < 0 ? null : h.slice(i + 1);
  return { tab: TABS.some(t => t.id === tab) ? tab : "dashboard", sub: sub || null };
};
/* v2: drills use the trading app's grading and a solved list; flashcards have their own schedule (fc) */
const blankP = () => ({ v: 3, att: {}, rev: {}, solved: {}, fc: {}, fcs: [], les: {}, days: [], updated: 0 });
const blankE = () => ({ v: 3, papers: {}, updated: 0 });
/* v3 (25 Nov): study days used to be recorded on any change at all; they were reset, and now only a finished Daily set counts */
const upP = p => !p ? null : (p.v || 1) < 2 ? { les: p.les || {}, days: [], updated: Date.now() } : (p.v || 1) < 3 ? { ...p, days: [], daily: null } : p;
/* v3 (24 Nov): attempts from before question timing were deleted at the user's request */
const upE = e => !e ? null : (e.v || 1) < 3 ? { papers: {}, updated: Date.now() } : e;
const fetchJson = async url => { const r = await fetch(url, { cache: "no-cache" }); if (!r.ok) throw new Error(url + ": " + r.status); return r.json(); };

async function loadModule(entry) {
  const parts = await Promise.all(entry.files.map(f => fetchJson("modules/" + entry.id + "/" + f)));
  const mod = { ...entry, chapters: [], skills: {}, lessons: [], drills: [], cards: [], papers: [] };
  for (const p of parts) {
    for (const k of ["code", "title", "short", "term", "blurb"]) if (p[k] != null) mod[k] = p[k];
    if (p.chapters) mod.chapters.push(...p.chapters);
    if (p.skills) Object.assign(mod.skills, p.skills);
    if (p.lessons) mod.lessons.push(...p.lessons);
    if (p.drills) mod.drills.push(...p.drills);
    if (p.cards) mod.cards.push(...p.cards);
    if (p.papers) mod.papers.push(...p.papers);
  }
  const order = Object.fromEntries(mod.chapters.map((c, i) => [c.id, i]));
  mod.lessons.sort((a, b) => (order[a.ch] - order[b.ch]) || ((a.n || 0) - (b.n || 0)));
  mod.drills = mod.drills.map((d, i) => [d, i]).sort((x, y) => (order[x[0].ch] - order[y[0].ch]) || (x[1] - y[1])).map(x => x[0]);
  mod.cards = mod.cards.map((d, i) => [d, i]).sort((x, y) => (order[x[0].ch] - order[y[0].ch]) || (x[1] - y[1])).map(x => x[0]);
  mod.byId = Object.fromEntries(mod.drills.map(d => [d.id, d]));
  return mod;
}

/* theme and text size are saved with the account (27 Nov): in the shared wb-study document (Claude storage in the
   artifact, the account outside it), and on the device so the first paint is right */
function ThemeMenu({ saved, onSave }) {
  const [pref, setPref] = useState(() => { try { const t = localStorage.getItem("wb-theme"); return t === "light" || t === "dark" ? t : "system"; } catch (e) { return "system"; } });
  useEffect(() => { if (saved && saved !== pref && ["light", "dark", "system"].includes(saved)) setPref(saved); }, [saved]);
  const [open, setOpen] = useState(false);
  const [sys, setSys] = useState(() => !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches));
  const theme = pref === "system" ? (sys ? "dark" : "light") : pref;
  useEffect(() => {
    const de = document.documentElement;
    if (de.getAttribute("data-theme") !== theme) {
      if (document.startViewTransition && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { try { document.startViewTransition(() => de.setAttribute("data-theme", theme)); } catch (e) { de.setAttribute("data-theme", theme); } }
      else de.setAttribute("data-theme", theme);
    }
    try { localStorage.setItem("wb-theme", pref); } catch (e) {}
  }, [theme, pref]);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = matchMedia("(prefers-color-scheme: dark)"), h = e => setSys(!!e.matches);
    mq.addEventListener ? mq.addEventListener("change", h) : mq.addListener(h);
    return () => { mq.removeEventListener ? mq.removeEventListener("change", h) : mq.removeListener(h); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const c = e => { if (!(e.target.closest && e.target.closest(".theme-dd"))) setOpen(false); };
    const k = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", c); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", c); document.removeEventListener("keydown", k); };
  }, [open]);
  return (
    <div className="theme-dd">
      <button className={"theme-btn" + (open ? " open" : "")} onClick={() => setOpen(x => !x)} aria-label="Theme" aria-haspopup="menu" aria-expanded={open} title="Theme"><Ic name={pref === "system" ? "monitor" : pref === "dark" ? "moon" : "sun"} size={18} /></button>
      {open ? <div className="theme-menu" role="menu">{[["light", "Light", "sun"], ["dark", "Dark", "moon"], ["system", "System", "monitor"]].map(([v, lb, ic]) => (
        <button key={v} type="button" role="menuitemradio" aria-checked={pref === v} className={"theme-opt" + (pref === v ? " on" : "")} onClick={() => { setPref(v); setOpen(false); onSave && onSave({ theme: v }); }}><Ic name={ic} size={18} /><span>{lb}</span>{pref === v ? <Ic name="check" size={16} /> : null}</button>
      ))}</div> : null}
    </div>
  );
}

/* text size (24 Nov): Normal or Big, kept on this device, beside the theme button */
function SizeBtn({ saved, onSave }) {
  const [big, setBig] = useState(() => { try { return localStorage.getItem("wb-size") === "big"; } catch (e) { return false; } });
  useEffect(() => { if (saved === "big" || saved === "normal") setBig(saved === "big"); }, [saved]);
  useEffect(() => { document.documentElement.setAttribute("data-size", big ? "big" : "normal"); try { localStorage.setItem("wb-size", big ? "big" : "normal"); } catch (e) {} }, [big]);
  return <button className={"theme-btn wb-size" + (big ? " on" : "")} onClick={() => { const b = !big; setBig(b); onSave && onSave({ size: b ? "big" : "normal" }); }} aria-pressed={big} aria-label={big ? "Text size: big" : "Text size: normal"} title={big ? "Text size: big (tap for normal)" : "Text size: normal (tap for big)"}><span className="wb-aa"><small>A</small>A</span></button>;
}

function ModuleMenu({ list, cur, onPick }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const c = e => { if (!(e.target.closest && e.target.closest(".wb-brand"))) setOpen(false); };
    document.addEventListener("pointerdown", c);
    return () => document.removeEventListener("pointerdown", c);
  }, [open]);
  const m = list.find(x => x.id === cur);
  return (
    <>
      <button className="wb-mod-btn" onClick={() => setOpen(x => !x)} aria-haspopup="menu" aria-expanded={open} title="Switch module">{m ? m.code : "Module"}<Ic name="right" size={13} /></button>
      {open ? <div className="theme-menu wb-mod-menu" role="menu">{list.map(x => (
        <button key={x.id} type="button" role="menuitemradio" aria-checked={x.id === cur} className={"theme-opt" + (x.id === cur ? " on" : "")} onClick={() => { setOpen(false); onPick(x.id); }}>
          <Ic name="book" size={18} /><span>{x.code} {x.short || x.title}<small>{x.term || ""}</small></span>{x.id === cur ? <Ic name="check" size={16} /> : null}
        </button>
      ))}</div> : null}
    </>
  );
}

function Sync({ status }) {
  let cls = "sync", lab = "Connecting…";
  if (status === "ok") { cls += " s-ok"; lab = "Saved & synced"; }
  else if (status === "pending") { cls += " s-pending"; lab = "Saving…"; }
  else if (status === "err") { cls += " s-local"; lab = "Sync paused · saved on this device"; }
  else if (status === "local") { cls += " s-local"; lab = "Saved on this device"; }
  else if (status === "memory") { cls += " s-local"; lab = "Not saved · export a backup"; }
  return <span className={cls}><i></i>{lab}</span>;
}

function Workbook() {
  const [list, setList] = useState(null);
  const [modId, setModId] = useState(() => { try { return localStorage.getItem("wb-module") || null; } catch (e) { return null; } });
  const [mod, setMod] = useState(null);
  const [P, setP] = useState(null);
  const [E, setE] = useState(null);
  const [err, setErr] = useState("");
  const [route, setRoute] = useState(parseHash);
  const [status, setStatus] = useState("connecting");
  const [session, setSession] = useState(null);
  const [toasts, setToasts] = useState([]);
  const pRef = useRef(null), eRef = useRef(null), docs = useRef({}), fileRef = useRef(null);
  /* study days shared by every module (25 Nov): a day counts when any real work was done (a drill answered, a card
     rated, a lesson part or check, an exam answer); settings and filters don't. Drives the Study streak. */
  const [W, setW] = useState({ days: [] });
  const wRef = useRef({ days: [] }), wDoc = useRef(null);
  useEffect(() => { const d = makeDoc("wb-study", () => {}, w => { const days = [...new Set([...(w.days || []), ...(wRef.current.days || [])])].sort((x, y) => x - y); wRef.current = { ...w, days, ui: w.ui || wRef.current.ui }; setW(wRef.current); }); wDoc.current = d; d.load().then(w => {
    /* keep any day marked while the document was still loading (26 Nov) */
    const days = [...new Set([...(w && Array.isArray(w.days) ? w.days : []), ...(wRef.current.days || [])])].sort((x, y) => x - y);
    const n = { ...(w || {}), days, ui: (w && w.ui) || wRef.current.ui }; wRef.current = n; setW(n);
    if (!w || days.length !== (w.days || []).length) d.save({ ...n, updated: Date.now() });
  }); }, []);
  const saveUi = useCallback(u => {
    const n = { ...wRef.current, ui: { ...(wRef.current.ui || {}), ...u }, updated: Date.now() };
    wRef.current = n; setW(n); wDoc.current && wDoc.current.save(n);
  }, []);
  const markWork = useCallback(() => {
    const d = today(), w = wRef.current;
    if ((w.days || []).includes(d)) return;
    const n = { ...w, days: [...(w.days || []), d].slice(-800), updated: Date.now() };
    wRef.current = n; setW(n); wDoc.current && wDoc.current.save(n);
  }, []);
  const sig = (o, ks) => JSON.stringify(ks.map(k => o && o[k]));
  const noWork = useRef(false); /* restoring a backup is not study (26 Nov) */
  const toast = useCallback((t, kind) => { const id = Math.random(); setToasts(x => [...x, { id, t, kind }]); setTimeout(() => setToasts(x => x.filter(y => y.id !== id)), 3800); }, []);

  useEffect(() => { fetchJson("modules/index.json").then(j => setList(j.modules || [])).catch(e => setErr("Couldn't load the module list.")); }, []);
  useEffect(() => {
    if (!list || !list.length) return;
    const entry = list.find(m => m.id === modId) || list[0];
    if (entry.id !== modId) { setModId(entry.id); return; }
    let live = true; const closers = [];
    setMod(null); setP(null); setE(null);
    try { localStorage.setItem("wb-module", entry.id); } catch (e) {}
    (async () => {
      try {
        const m = await loadModule(entry);
        const pd = makeDoc("wb-" + entry.id, setStatus, d => { if (!live) return; const p = { ...blankP(), ...(upP(d) || {}), v: 3 }; pRef.current = p; setP(p); }),
          ed = makeDoc("wb-" + entry.id + "-exam", s => { if (s === "err") setStatus("err"); }, d => { if (!live) return; const x = { ...blankE(), ...(upE(d) || {}), v: 3 }; eRef.current = x; setE(x); });
        closers.push(pd, ed);
        docs.current = { p: pd, e: ed };
        const [p0, e0] = await Promise.all([pd.load(), ed.load()]);
        if (!live) return;
        const p = { ...blankP(), ...(upP(p0) || {}), v: 3 }, x = { ...blankE(), ...(upE(e0) || {}), v: 3 };
        if (p0 && (p0.v || 1) < 3) pd.save(p);
        if (e0 && (e0.v || 1) < 3) ed.save(x);
        pRef.current = p; eRef.current = x;
        { const R = buildRefs(m); useRefTable(R.T); setRefs(R.T, R.names); }
        setMod(m); setP(p); setE(x);
      } catch (e) { if (live) setErr("Couldn't load " + entry.code + ". Reload to try again."); }
    })();
    return () => { live = false; closers.forEach(d => d.close()); };
  }, [list, modId]);
  /* exam focus mode: leaving a running exam (back button, a link) asks first; the clock keeps running (26 Nov) */
  const [leave, setLeave] = useState(null);
  /* the GitHub Pages copy (home-screen app) has no Claude storage: say once that its progress stays on this device (26 Nov) */
  const [localNote, setLocalNote] = useState(() => !window.claude && !cloudOn && !lsGet("local-note-ok"));
  useEffect(() => { window.wbToast = t => toast(t); }, []);
  /* phone tab bar: fade the side that has more tabs past it (27 Nov) */
  useEffect(() => {
    let el = null;
    const set = () => { if (!el) return; const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 2, l = el.scrollLeft > 2; el.classList.toggle("fade-r", r); el.classList.toggle("fade-l", l); };
    const hook = () => { const t = document.querySelector("nav.tabs, .tabs"); if (t === el) return set(); if (el) el.removeEventListener("scroll", set); el = t; if (el) el.addEventListener("scroll", set, { passive: true }); set(); };
    const id = setInterval(hook, 1000); hook(); window.addEventListener("resize", set);
    return () => { clearInterval(id); window.removeEventListener("resize", set); if (el) el.removeEventListener("scroll", set); };
  }, []);
  useEffect(() => { const h = () => {
    if (focus.on && location.hash !== focus.hash) { const to = location.hash; try { history.replaceState(null, "", focus.hash || "#exams"); } catch (e) {} setLeave(to); return; }
    setRoute(parseHash()); setSession(null);
  }; window.addEventListener("hashchange", h); return () => window.removeEventListener("hashchange", h); }, []);
  useEffect(() => { if (mod) document.title = mod.code + " · Maths Workbook"; }, [mod]);

  const update = useCallback(fn => {
    const n = JSON.parse(JSON.stringify(pRef.current));
    const was = sig(n, ["att", "fc", "lck", "rd"]);
    fn(n);
    if (!noWork.current && sig(n, ["att", "fc", "lck", "rd"]) !== was) markWork();
    const d = today();
    n.days = n.days || [];
    if (dailyLeft(n) === 0 && !n.days.includes(d)) n.days = [...n.days, d].slice(-400);
    n.updated = Date.now();
    pRef.current = n; setP(n);
    docs.current.p && docs.current.p.save(n);
  }, []);
  const updateExam = useCallback(fn => {
    const n = JSON.parse(JSON.stringify(eRef.current));
    n.papers = n.papers || {};
    /* only written answers, uploads and submissions count: starting or quitting an exam does not (26 Nov) */
    const work = X => JSON.stringify(Object.values(X.papers || {}).map(p => [(p.done || []).length, p.cur ? [Object.values(p.cur.ans || {}).filter(v => String(v || "").trim()), p.cur.f || {}] : null]).map(([n, c]) => [n, c && (c[0].length || Object.keys(c[1]).length) ? c : null]).filter(([n, c]) => n || c));
    const was = work(n);
    fn(n);
    if (!noWork.current && work(n) !== was) markWork();
    n.updated = Date.now();
    eRef.current = n; setE(n);
    docs.current.e && docs.current.e.save(n);
  }, []);
  const go = useCallback((tab, sub) => {
    const h = sub ? tab + "-" + sub : tab;
    if (focus.on && "#" + h !== focus.hash) { setLeave("#" + h); return; }
    if (location.hash !== "#" + h) location.hash = h;
    setRoute({ tab, sub: sub || null });
    window.scrollTo({ top: 0 });
  }, []);
  const start = useCallback(cfg => setSession({ ...cfg, key: Date.now() }), []);
  const chName = useCallback(id => { const c = mod && mod.chapters.find(x => x.id === id); return c ? c.name : id; }, [mod]);

  /* the backup holds every module and the shared study days, not just the open module (26 Nov) */
  async function exportBackup() {
    const modules = { [mod.id]: { progress: pRef.current, exam: eRef.current } };
    for (const m of list || []) {
      if (m.id === mod.id) continue;
      try {
        const [progress, exam] = await Promise.all(["wb-" + m.id, "wb-" + m.id + "-exam"].map(k => makeDoc(k, () => {}).load()));
        if (progress || exam) modules[m.id] = { progress: progress || null, exam: exam || null };
      } catch (e) {}
    }
    const data = JSON.stringify({ app: "maths-workbook", v: 2, exported: new Date().toISOString(), modules, study: wRef.current }, null, 1);
    const filename = "maths-workbook-" + new Date().toISOString().slice(0, 10) + ".json";
    try {
      const dl = window.claude && window.claude.use ? await Promise.race([window.claude.use("downloads"), new Promise(r => setTimeout(() => r(null), 4000))]) : null;
      if (dl) { await dl.save({ filename, data }); toast("Backup saved"); return; }
    } catch (e) { if (e && e.code === "declined") return; }
    /* Android app (26 Nov): the WebView can't download blobs, so the app asks where to save the file */
    if (window.WBAndroid && window.WBAndroid.saveFile) { try { window.WBAndroid.saveFile(filename, data); return; } catch (e) {} }
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      toast("Backup downloaded");
    } catch (e) { toast("Couldn't save the file here"); }
  }
  function importBackup(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const j = JSON.parse(String(rd.result));
        if (!j || j.app !== "maths-workbook" || !j.modules) throw new Error("not a workbook backup");
        let n = 0;
        if (j.study && Array.isArray(j.study.days)) {
          const days = [...new Set([...(wRef.current.days || []), ...j.study.days])].sort((a, b) => a - b).slice(-800);
          const w = { days, updated: Date.now() }; wRef.current = w; setW(w); wDoc.current && wDoc.current.save(w);
        }
        for (const [id, v] of Object.entries(j.modules)) {
          if (id === mod.id) {
            noWork.current = true;
            try {
              if (v.progress) update(Q => { Object.keys(Q).forEach(k => delete Q[k]); Object.assign(Q, blankP(), upP(v.progress), { v: 3 }); });
              if (v.exam) updateExam(X => { Object.keys(X).forEach(k => delete X[k]); Object.assign(X, blankE(), upE(v.exam), { v: 3 }); });
            } finally { noWork.current = false; }
          } else {
            if (v.progress) { const d = makeDoc("wb-" + id, () => {}); d.load().then(() => d.saveNow({ ...v.progress, updated: Date.now() })); }
            if (v.exam) { const d = makeDoc("wb-" + id + "-exam", () => {}); d.load().then(() => d.saveNow({ ...v.exam, updated: Date.now() })); }
          }
          n++;
        }
        toast("Backup restored (" + n + " module" + (n === 1 ? "" : "s") + ")");
      } catch (e) { toast("That file isn't a Maths Workbook backup"); }
    };
    rd.readAsText(file);
  }

  if (err) return <div className="app"><div className="view" style={{ paddingTop: 40 }}><div className="card"><b>{err}</b></div></div></div>;
  if (!mod || !P || !E) return <div className="app"><header className="top"><div className="brand"><div className="logo">Maths Workbook</div></div></header></div>;

  const ctx = { mod, P, E, W, update, updateExam, go, start, toast, chName };
  let view;
  if (route.tab === "lessons") view = <LessonsView sub={route.sub} />;
  else if (route.tab === "drills") view = <DrillsView key={mod.id} />;
  else if (route.tab === "exams") view = <ExamsView sub={route.sub} />;
  else if (route.tab === "flashcards") view = <FlashcardsView key={mod.id} />;
  else view = <Dashboard />;
  return (
    <Ctx.Provider value={ctx}>
      <div className="app">
        <header className="top">
          <div className="brand"><div className="wb-brand"><div className="logo">Maths Workbook</div><ModuleMenu list={list} cur={mod.id} onPick={id => { setModId(id); go("dashboard"); }} /></div></div>
          <nav className="tabs">{TABS.map(t => <button key={t.id} className={"tab" + (route.tab === t.id ? " on" : "")} onClick={() => go(t.id)}>{t.label}</button>)}</nav>
          <div className="wb-hbtns"><SizeBtn saved={W.ui && W.ui.size} onSave={saveUi} /><ThemeMenu saved={W.ui && W.ui.theme} onSave={saveUi} />{cloudOn ? <AccountBtn onSignOut={cloudSignOut} /> : null}</div>
        </header>
        <div className="stats-top">
          <Sync status={status} />
          <div className="io">
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files && e.target.files[0]; if (f) importBackup(f); e.target.value = ""; }} />
            <button className="ghost" onClick={() => fileRef.current && fileRef.current.click()}>Import Backup</button>
            <button className="ghost" onClick={exportBackup}>Export Backup<span className="hide-sm"> (.json)</span></button>
          </div>
        </div>
        {localNote ? <div className="wb-localnote"><Banner title="Progress here stays on this device">
          This copy of the workbook doesn't sync with the one in Claude. To move your progress between them, use Export Backup on one and Import Backup on the other.
          {" "}<button className="link" onClick={() => { lsSet("local-note-ok", 1); setLocalNote(false); }}>Got it</button>
        </Banner></div> : null}
        {view}
        {session ? <Practice key={session.key} cfg={session} onClose={() => setSession(null)} /> : null}
        <RefPop />
        {leave ? <Modal title="Leave the exam?" onClose={() => setLeave(null)}>
          <p style={{ marginTop: 0 }}>The clock keeps running while you're away. Your answers so far are saved, and you can carry on from Exams.</p>
          <div className="row"><span className="sp"></span><button className="btn" onClick={() => { const to = leave; setLeave(null); focus.on = false; document.documentElement.removeAttribute("data-focus"); location.hash = to; }}>Leave</button><button className="btn primary" onClick={() => setLeave(null)}>Stay in the exam</button></div>
        </Modal> : null}
        <div className="toasts">{toasts.map(t => <div key={t.id} className={"toast" + (t.kind === "err" ? " err" : "")}>{t.t}</div>)}</div>
      </div>
    </Ctx.Provider>
  );
}

/* sign-in gate (27 Nov): outside Claude an account is required; each account gets its own Workbook */
function App() {
  const u = useCloudUser();
  if (!cloudOn) return <Workbook />;
  if (u === undefined) return <Splash />;
  if (!u || needsVerify(u)) return <AuthScreens verifyUser={u && needsVerify(u) ? u : null} />;
  useAccount(u.uid);
  return <Workbook key={u.uid} />;
}
createRoot(document.getElementById("root")).render(<App />);
