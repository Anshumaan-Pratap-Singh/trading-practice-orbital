/* Exams: timed papers in the trading app's trainer layout. A settings page per paper, then one part at a time
   under a ring clock that keeps running in real time if you leave the app, a submit page, and Claude marking
   every part against the scheme at the end. Quitting discards the attempt without marking. */
import React, { useState, useEffect, useRef, useMemo } from "react";
import { Ic, Rt, Prob, useApp, useSample, sampleError, Stage, Result, Banner, fmtClock, RevMark, FilterBar, examLeft, examStart, LockNote, useNow, fmtLeft, useFocus, Modal } from "./core.jsx";

export const paperMarks = p => p.qs.reduce((s, q) => s + q.parts.reduce((t, x) => t + x.marks, 0), 0);
/* latest marked attempt of a paper, as { s, m } over the parts it covered */
export function paperScore(p, rec) {
  const d = rec && rec.done && rec.done[rec.done.length - 1];
  return d ? { s: d.s, m: d.m } : { s: 0, m: 0 };
}
const flatParts = (paper, qns) => paper.qs.filter(q => !qns || qns.includes(q.n)).flatMap(q => q.parts.map(x => ({ q, x })));

/* ---------- answer files: kept on this device in IndexedDB, so they survive leaving the app ---------- */
const mem = new Map();
let dbp = null;
function idb() {
  if (!dbp) dbp = new Promise(res => {
    try {
      const r = indexedDB.open("wb-exam-files", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("f");
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
    } catch (e) { res(null); }
  });
  return dbp;
}
async function fGet(k) {
  if (mem.has(k)) return mem.get(k);
  const d = await idb(); if (!d) return [];
  return new Promise(res => { try { const q = d.transaction("f").objectStore("f").get(k); q.onsuccess = () => { const v = q.result || []; mem.set(k, v); res(v); }; q.onerror = () => res([]); } catch (e) { res([]); } });
}
async function fSet(k, v) {
  mem.set(k, v);
  const d = await idb(); if (!d) return;
  try { const t = d.transaction("f", "readwrite"); if (v && v.length) t.objectStore("f").put(v, k); else t.objectStore("f").delete(k); } catch (e) {}
}
async function fClear(prefix) {
  for (const k of [...mem.keys()]) if (k.startsWith(prefix)) mem.delete(k);
  const d = await idb(); if (!d) return;
  try {
    const st = d.transaction("f", "readwrite").objectStore("f");
    const q = st.openCursor();
    q.onsuccess = () => { const c = q.result; if (!c) return; if (String(c.key).startsWith(prefix)) c.delete(); c.continue(); };
  } catch (e) {}
}
const urls = new WeakMap();
const urlOf = b => { let u = urls.get(b); if (!u) { u = URL.createObjectURL(b); urls.set(b, u); } return u; };

/* PDFs are turned into page images for Claude with pdf.js, loaded only when a PDF is marked */
async function pdfToImages(blob, max) {
  const lib = await import(/* @vite-ignore */ new URL("pdf.min.mjs", location.href).href);
  lib.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs", location.href).href;
  const doc = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
  const out = [];
  for (let i = 1; i <= Math.min(doc.numPages, max || 6); i++) {
    const pg = await doc.getPage(i);
    const vp = pg.getViewport({ scale: 1.6 });
    const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
    await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    out.push(await new Promise(r => c.toBlob(r, "image/jpeg", 0.85)));
  }
  return out.filter(Boolean);
}

/* ---------- mark scheme rows ---------- */
function Rubric({ part, rows, onCycle }) {
  return (
    <div className="wb-rub">
      {part.scheme.map((ln, i) => {
        const r = rows && rows[i];
        const aw = r ? r.aw : null;
        const cls = aw == null ? "" : aw >= ln.m ? " full" : aw > 0 ? " half" : " none";
        return (
          <div key={i} className="wb-rub-r">
            <button className={"wb-ck" + cls} disabled={!onCycle} onClick={() => onCycle && onCycle(i)} aria-label={"Marks for line " + (i + 1)}>{aw == null ? null : aw >= ln.m ? <Ic name="check" /> : aw > 0 ? <span className="wb-ckn">{aw} of {ln.m}</span> : <Ic name="x" />}</button>
            <div><Rt text={ln.d} />{r && r.cm ? <Rt className="wb-cm" text={r.cm} /> : null}</div>
            <b className="m">{aw == null ? "–" : aw} of {ln.m}</b>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- settings page for one paper ---------- */
const PACE = [{ v: 1, l: "Exam time" }, { v: 1.25, l: "+25%" }, { v: 1.5, l: "+50%" }];
function Setup({ paper, onStart, onShow }) {
  const { E, go } = useApp();
  const rec = E.papers[paper.id] || {};
  const [pace, setPace] = useState(1);
  const qns = null;
  const parts = flatParts(paper, qns);
  const marks = parts.reduce((a, p) => a + p.x.marks, 0);
  const mins = Math.round(paper.minutes * pace);
  const done = rec.done || [];
  const best = done.length ? Math.max(...done.map(d => d.m ? Math.round(100 * d.s / d.m) : 0)) : null;
  const last = done[done.length - 1];
  useNow();
  const lockMs = examLeft(rec);
  useEffect(() => {
    if (lockMs) return;
    const h = e => { if (e.key === "Enter" && !(e.target && /input|textarea|select/i.test(e.target.tagName))) { e.preventDefault(); onStart({ qns, mins }); } };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [pace, !!lockMs]);
  return (
    <div className="view game-view setup-view tip-setup">
      <div className="row tm-titlebar"><button className="ghost sm" onClick={() => go("exams")}><Ic name="left" />All exams</button><h2 className="tm-gname">{paper.title}</h2></div>
      <div className="tip-grid">
        <section className="card tip-panel">
          <h3 className="tip-h">Settings</h3>
          <p className="lead">{paper.qs.length} questions, {paperMarks(paper)} marks, {fmtMins(paper.minutes)}, no calculators. One part at a time under the clock; the clock keeps running if you leave the app. Type your answer, take a photo of your working or upload a file for each part. Submit at the end and Claude marks every part against the {paper.scheme === "official" ? "Warwick" : "model"} mark scheme. Quit throws the attempt away unmarked.</p>
          <div className="tip-lbl">Time</div>
          <div className="tip-seg" role="tablist">{PACE.map(p => <button key={p.v} type="button" role="tab" aria-selected={pace === p.v} className={pace === p.v ? "on" : ""} onClick={() => setPace(p.v)}>{p.l}</button>)}</div>
          <div className="tip-tiles">
            <div className="tip-tile"><span>Duration</span><b>{mins >= 60 ? Math.floor(mins / 60) + " h" + (mins % 60 ? " " + (mins % 60) + " min" : "") : mins + " min"}</b></div>
            <div className="tip-tile"><span>Marks</span><b>{marks}</b></div>
            <div className="tip-tile"><span>Parts</span><b>{parts.length}</b></div>
            <div className="tip-tile"><span>Mark scheme</span><b>{paper.scheme === "official" ? "Warwick" : "Model"}</b></div>
          </div>
          <p className="note">Move between parts with Previous and Next, or tap a bar in the strip at the top. The last part leads to the submit page.</p>
          {lockMs ? <LockNote ms={lockMs} what={"You last sat this paper on " + new Date(examStart(rec)).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) + ". Each paper can be sat once a week."} />
            : <><p className="note"><b>Starting locks this paper for 7 days</b>, even if you quit before submitting.</p>
              <button className="start tip-go" onClick={() => onStart({ qns, mins })}>Start Exam</button>
              <span className="hint tip-enter">or press <kbd>Enter</kbd></span></>}
        </section>
        <div className="tip-side">
          <section className="card tip-panel">
            <h3 className="tip-h">Statistics</h3>
            <div className="tip-stats">
              <div className="tip-stat"><span>Attempts</span><b>{done.length}</b></div>
              <div className="tip-stat"><span>Best</span><b>{best == null ? "—" : best + "%"}</b></div>
              <div className="tip-stat"><span>Latest</span><b>{last && last.m ? Math.round(100 * last.s / last.m) + "%" : "—"}</b></div>
            </div>
          </section>
          <section className="card tip-panel">
            <div className="tip-h-row"><h3 className="tip-h">Your attempts</h3><span className="tip-cap">{done.length ? "Tap to review" : ""}</span></div>
            {done.length ? <div className="qlist">{done.map((d, i) => ({ d, i })).reverse().map(({ d, i }) => (
              <button key={i} className="qrow" onClick={() => onShow(i)}>
                <div className="grow"><div className="qt">{d.s} of {d.m}{d.m ? " · " + Math.round(100 * d.s / d.m) + "%" : ""}</div>
                  <div className="meta"><span className="chip">{new Date(d.ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>{d.qns ? <span className="chip">{"Q" + d.qns.join(", Q")}</span> : null}{d.el ? <span className="chip">{Math.round(d.el / 60)} min</span> : null}</div></div>
                <Ic name="right" />
              </button>))}</div>
              : <div className="tip-empty small">Your marked attempts will show here.</div>}
          </section>
        </div>
      </div>
    </div>
  );
}

/* ---------- answer box for one part ---------- */
function Answer({ fkey, value, onChange, onFiles, locked }) {
  const { toast } = useApp();
  const [files, setFiles] = useState([]);
  const photoRef = useRef(null), fileRef = useRef(null);
  useEffect(() => { let live = true; fGet(fkey).then(v => live && setFiles(v)); return () => { live = false; }; }, [fkey]);
  const add = async list => {
    const arr = [...files];
    for (const f of Array.from(list || [])) {
      if (/^image\/|application\/pdf/.test(f.type) || /\.pdf$/i.test(f.name)) arr.push({ name: f.name, type: f.type || "application/pdf", blob: f });
      else if (/^text\/|\.(txt|tex|md)$/i.test(f.type + " " + f.name)) { const t = await f.text(); onChange((value ? value + "\n\n" : "") + t.slice(0, 8000)); toast("Added the text of " + f.name); }
      else toast("Use a photo, an image, a PDF or a text file");
    }
    const n = arr.slice(0, 6);
    setFiles(n); fSet(fkey, n); onFiles && onFiles(n.length);
  };
  const remove = i => { const n = files.filter((_, j) => j !== i); setFiles(n); fSet(fkey, n); onFiles && onFiles(n.length); };
  return (
    <div className="ex-ans">
      <textarea className="inp wb-ans" value={value} disabled={locked} onChange={e => onChange(e.target.value)} placeholder="Write your answer here, or add a photo or file of your working." spellCheck={false} />
      {value.includes("$") ? <div className="box small"><div className="tip-lbl" style={{ margin: "0 0 4px" }}>Preview</div><Rt text={value} /></div> : null}
      <div className="row ex-tools">
        <input ref={photoRef} type="file" accept="image/*" capture="environment" hidden onChange={e => { add(e.target.files); e.target.value = ""; }} />
        <input ref={fileRef} type="file" accept="image/*,application/pdf,.pdf,.txt,.tex,.md,text/plain" multiple hidden onChange={e => { add(e.target.files); e.target.value = ""; }} />
        <button className="btn sm" disabled={locked} onClick={() => photoRef.current && photoRef.current.click()}><Ic name="camera" />Take photo</button>
        <button className="btn sm" disabled={locked} onClick={() => fileRef.current && fileRef.current.click()}><Ic name="upload" />Upload file</button>
        <span className="small muted">{files.length ? files.length + " file" + (files.length === 1 ? "" : "s") + " attached" : "Photos, PDFs or text files"}</span>
      </div>
      {files.length ? <div className="wb-photos">{files.map((f, i) => (
        <div key={i} className={"wb-photo" + (/pdf/.test(f.type) ? " pdf" : "")}>
          {/pdf/.test(f.type) ? <span className="wb-pdf"><Ic name="file" size={20} /><em>{f.name}</em></span> : <img alt="" src={urlOf(f.blob)} />}
          {locked ? null : <button onClick={() => remove(i)} aria-label={"Remove " + f.name}><Ic name="x" /></button>}
        </div>))}</div> : null}
    </div>
  );
}

/* ---------- the timed attempt ---------- */
function Play({ paper, cur, onQuit, onSubmitPage }) {
  const { E, updateExam } = useApp();
  useFocus();
  const parts = useMemo(() => flatParts(paper, cur.qns), [paper.id, cur.id]);
  const [now, setNow] = useState(Date.now());
  const [arm, setArm] = useState(false);
  const [ans, setAns] = useState(() => ({ ...(cur.ans || {}) }));
  const t = useRef(null);
  useEffect(() => { const h = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(h); }, []);
  const total = cur.mins * 60, left = Math.max(0, total - (now - cur.t0) / 1000);
  const at = Math.max(0, Math.min(cur.at || 0, parts.length - 1));
  /* save the last keystrokes before the page changes when time runs out (26 Nov) */
  useEffect(() => { if (left <= 0) { flush(); onSubmitPage(true); } }, [left <= 0]);
  const save = (fn) => updateExam(X => { const p = X.papers[paper.id]; if (p && p.cur && p.cur.id === cur.id) fn(p.cur); });
  const setAt = i => { save(c => { c.at = i; }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const edit = (id, v) => {
    setAns(a => ({ ...a, [id]: v }));
    clearTimeout(t.current);
    t.current = setTimeout(() => save(c => { c.ans = { ...(c.ans || {}), [id]: v.slice(0, 8000) }; }), 500);
  };
  useEffect(() => () => { clearTimeout(t.current); }, []);
  const flush = () => { clearTimeout(t.current); save(c => { c.ans = { ...ans }; }); };
  const { q, x } = parts[at];
  /* question timing (24 Nov): time on each part while it is on screen and the app is visible */
  useEffect(() => {
    let t0 = document.hidden ? null : Date.now();
    const add = () => { if (t0 == null) return; const dt = Date.now() - t0; t0 = null; if (dt > 300) save(c => { c.pt = { ...(c.pt || {}), [x.id]: ((c.pt || {})[x.id] || 0) + dt }; }); };
    const vis = () => { if (document.hidden) add(); else t0 = Date.now(); };
    document.addEventListener("visibilitychange", vis);
    return () => { document.removeEventListener("visibilitychange", vis); add(); };
  }, [x.id]);
  const answered = parts.filter(p => (ans[p.x.id] || "").trim() || (cur.f || {})[p.x.id]).length;
  const toSubmit = () => { flush(); save(c => { c.at = parts.length; }); onSubmitPage(false); };
  const res = parts.map(p => (ans[p.x.id] || "").trim() || (cur.f || {})[p.x.id] ? "skip" : null);
  const quit = () => { if (!arm) { setArm(true); setTimeout(() => setArm(false), 4000); return; } onQuit(); };
  return (
    <div className="view game-view playing-view tip-play ex-play">
      <div className="hud">
        <div className="hud-l">
          <button className={"ghost sm" + (arm ? " ex-arm" : "")} onClick={quit}><Ic name="x" />{arm ? "Tap again: quit unmarked" : "Quit"}</button>
          <span className="tag">{paper.title}</span>
        </div>
        <div className="tm-clock clock"></div>
        <div className="hud-r"><button className="link" onClick={toSubmit}><Ic name="check" />Submit</button></div>
      </div>
      <Stage cls="ex-stage" title={"Question " + q.n} sub={"Part " + x.label.replace(/^\d+/, "") + " · " + x.marks + " mark" + (x.marks === 1 ? "" : "s")}
        clock={left} clockFrac={left / total} clockSize={96} clockTone={left <= 120 ? "bad" : left <= 600 ? "mid" : "ok"} stats={[{ label: "Answered", value: answered + " of " + parts.length }, { label: "Part", value: (at + 1) + " of " + parts.length }]}
        total={parts.length} results={res} at={at} onPick={i => { flush(); setAt(i); }}>
        <div className="ex-body" key={x.id}>
          {q.intro ? <div className="ex-main"><Prob text={q.intro} /></div> : null}
          <div className="ex-part">
            <div className="ex-part-h"><b>{x.label}</b><span className="sp"></span><span className="chip">{x.marks} mark{x.marks === 1 ? "" : "s"}</span></div>
            <Prob className="prob" text={x.q} />
          </div>
          <Answer fkey={cur.id + "/" + x.id} value={ans[x.id] || ""} onChange={v => edit(x.id, v)} onFiles={n => save(c => { c.f = { ...(c.f || {}), [x.id]: n }; })} />
          <div className="row ex-nav">
            <button className="btn" disabled={at === 0} onClick={() => { flush(); setAt(at - 1); }}><Ic name="left" />Previous</button>
            <span className="sp"></span>
            {at < parts.length - 1 ? <button className="btn primary" onClick={() => { flush(); setAt(at + 1); }}>Next<Ic name="right" /></button>
              : <button className="start" onClick={toSubmit}>Review &amp; submit<Ic name="right" /></button>}
          </div>
        </div>
      </Stage>
    </div>
  );
}

/* ---------- submit page and marking ---------- */
function Submit({ paper, cur, timeUp, onBack, onQuit, onMarked }) {
  const { mod, updateExam, toast } = useApp();
  useFocus();
  const [askQuit, setAskQuit] = useState(false);
  const { sample, images } = useSample();
  const parts = useMemo(() => flatParts(paper, cur.qns), [paper.id, cur.id]);
  const [files, setFiles] = useState({});
  const [busy, setBusy] = useState(null);   // { i, n, text }
  const [err, setErr] = useState("");
  const [self, setSelf] = useState(null);
  const [now, setNow] = useState(Date.now());
  const ctl = useRef(null);
  useEffect(() => { const h = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(h); }, []);
  useEffect(() => { Promise.all(parts.map(p => fGet(cur.id + "/" + p.x.id))).then(arr => setFiles(Object.fromEntries(parts.map((p, i) => [p.x.id, arr[i]])))); }, [cur.id]);
  useEffect(() => () => ctl.current && ctl.current.abort(), []);
  const total = cur.mins * 60, left = Math.max(0, total - (now - cur.t0) / 1000);
  const el = Math.min(total, Math.round((Date.now() - cur.t0) / 1000));
  const ans = cur.ans || {};
  const has = p => (ans[p.x.id] || "").trim() || (files[p.x.id] || []).length;
  const answered = parts.filter(has).length;
  const finish = (marks, by) => {
    const s = parts.reduce((a, p) => a + (marks[p.x.id] ? marks[p.x.id].s : 0), 0);
    const m = parts.reduce((a, p) => a + p.x.marks, 0);
    updateExam(X => {
      const p = X.papers[paper.id];
      p.done = [...(p.done || []), { ts: Date.now(), id: cur.id, qns: cur.qns || null, el, s, m, by, parts: marks, pt: { ...(p.cur.pt || {}) } }].slice(-20);
      delete p.cur;
    });
    onMarked();
  };
  const markAll = async () => {
    if (!sample) return;
    setErr("");
    ctl.current = new AbortController();
    const out = {};
    const skillList = Object.entries(mod.skills).map(([k, v]) => k + " = " + v.name).join("; ");
    try {
      for (let i = 0; i < parts.length; i++) {
        const { q, x } = parts[i];
        setBusy({ i, n: parts.length, text: "Marking " + x.label });
        const a = (ans[x.id] || "").trim();
        const fl = files[x.id] || [];
        if (!a && !fl.length) { out[x.id] = { a: "", s: 0, rows: x.scheme.map(() => ({ aw: 0, cm: "" })), sum: "No answer given.", weak: [], by: "claude" }; continue; }
        let imgs = [];
        for (const f of fl) {
          if (/pdf/.test(f.type)) { try { imgs.push(...await pdfToImages(f.blob, 6)); } catch (e) { } }
          else imgs.push(f.blob);
        }
        imgs = images ? imgs.slice(0, 8) : [];
        const prompt = [
          `You are an examiner for ${mod.code} ${mod.title} at the University of Warwick, marking one part of a first-year exam answer written under timed conditions. Mark like a careful Warwick examiner: rigorous but fair. Award a mark only for what is actually written and justified. Missing or wrongly ordered quantifiers, unjustified limits, inequalities used in the wrong direction and unstated hypotheses lose marks. A correct method that differs from the scheme earns the equivalent marks.`,
          q.intro ? `QUESTION ${q.n} (shared stem):\n${q.intro}` : "",
          `PART (${x.label}) [${x.marks} marks]:\n${x.q}`,
          `MARK SCHEME (award each line a whole number from 0 to its maximum):\n` + x.scheme.map((ln, k) => `${k + 1}. [max ${ln.m}] ${ln.d}`).join("\n"),
          `MODEL ANSWER (for reference):\n${x.model}`,
          `STUDENT'S TYPED ANSWER:\n${a || "(nothing typed)"}`,
          imgs.length ? `The student also attached ${imgs.length} image(s) of handwritten or uploaded working for this part. Read them as part of the answer.` : fl.length ? `The student attached files that could not be sent; mark only the typed answer.` : "",
          `Reply with ONLY a JSON object of this shape:\n{"lines":[{"i":1,"awarded":0,"comment":"one short sentence: what earned or lost the mark"}],"summary":"2-3 sentences: the most important thing to fix and how","weak":["skill ids the student showed weakness in, from the list below, or empty"]}\nInclude one entry in "lines" per scheme line, in order. Write maths in LaTeX between $...$.`,
          `Skill ids: ${skillList}`
        ].filter(Boolean).join("\n\n");
        const r = await sample.json(prompt, { signal: ctl.current.signal, images: imgs.length ? imgs : undefined, cache: false });
        const lines = Array.isArray(r && r.lines) ? r.lines : [];
        const rows = x.scheme.map((ln, k) => {
          const l = lines.find(y => Number(y.i) === k + 1) || lines[k] || {};
          return { aw: Math.max(0, Math.min(ln.m, Math.round(Number(l.awarded) || 0))), cm: String(l.comment || "").slice(0, 600) };
        });
        const weak = Array.isArray(r && r.weak) ? r.weak.map(String).filter(k => mod.skills[k]) : [];
        out[x.id] = { a: a.slice(0, 8000), f: fl.length, s: Math.min(x.marks, rows.reduce((t, y) => t + y.aw, 0)), rows, sum: String((r && r.summary) || "").slice(0, 1200), weak, by: "claude" };
      }
      setBusy(null);
      finish(out, "claude");
    } catch (e) {
      setBusy(null);
      const m = sampleError(e); if (m) setErr(m + " Your answers are kept; you can try again or mark it yourself.");
    }
  };
  const startSelf = () => setSelf(Object.fromEntries(parts.map(p => [p.x.id, p.x.scheme.map(() => ({ aw: 0 }))])));
  const saveSelf = () => {
    const out = {};
    for (const p of parts) { const rows = self[p.x.id]; out[p.x.id] = { a: (ans[p.x.id] || "").slice(0, 8000), f: (files[p.x.id] || []).length, s: Math.min(p.x.marks, rows.reduce((t, y) => t + y.aw, 0)), rows, sum: "", weak: [], by: "self" }; }
    finish(out, "self");
  };
  if (self) {
    return (
      <div className="view game-view playing-view tip-play ex-play">
        <div className="hud"><div className="hud-l"><button className="ghost sm" onClick={() => setSelf(null)}><Ic name="left" />Back</button><span className="tag">{paper.title}</span><span className="tag dim">Self-marking</span></div></div>
        <div className="oa-stage"><div className="oa-body ex-body">
          <p className="small muted" style={{ margin: 0 }}>Tap each box to set the marks you earned. Model answers are shown under each part.</p>
          {parts.map(({ q, x }) => (
            <div key={x.id} className="ex-mark">
              <div className="ex-part-h"><b>{x.label}</b><span className="sp"></span><span className="wb-score">{self[x.id].reduce((t, y) => t + y.aw, 0)}<span className="muted"> of {x.marks}</span></span></div>
              <div className="box small"><div className="tip-lbl" style={{ margin: "0 0 4px" }}>Your answer</div>{(ans[x.id] || "").trim() ? <Rt text={ans[x.id]} /> : <span className="muted">{(files[x.id] || []).length ? "Attached files only" : "No answer"}</span>}</div>
              <Rubric part={x} rows={self[x.id]} onCycle={k => setSelf(s => ({ ...s, [x.id]: s[x.id].map((r, j) => j === k ? { aw: (r.aw + 1) % (x.scheme[k].m + 1) } : r) }))} />
              <details className="oa-rev"><summary><RevMark k="" /><span className="oa-rev-q">Model answer</span></summary><div className="oa-rev-x"><Rt text={x.model} /></div></details>
            </div>
          ))}
          <div className="row"><span className="sp"></span><button className="start" onClick={saveSelf}>Save marks</button></div>
        </div></div>
      </div>
    );
  }
  return (
    <div className="view game-view playing-view tip-play ex-play">
      <div className="hud">
        <div className="hud-l">{!timeUp && left > 0 && !busy ? <button className="ghost sm" onClick={onBack}><Ic name="left" />Back to questions</button> : null}<span className="tag">{paper.title}</span><span className="tag dim">Submit</span></div>
      </div>
      <Stage cls="ex-stage" title="Submit your paper" sub={answered + " of " + parts.length + " parts answered"}
        clock={busy ? null : left} clockFrac={left / total} clockSize={68} stats={[{ label: "Answered", value: answered + " of " + parts.length }, { label: "Time used", value: fmtClock(el) }]}
        total={parts.length} results={parts.map(p => has(p) ? "skip" : null)} at={-1}>
        <div className="ex-body">
          {timeUp || left <= 0 ? <Banner ok={false} title="Time's up">Your answers are locked. Submit them for marking, or quit to throw the attempt away.</Banner> : null}
          {busy ? (
            <div className="ex-marking">
              <div className="tip-lbl">Claude is marking</div>
              <div className="ex-mbar"><i style={{ width: (100 * busy.i / busy.n) + "%" }}></i></div>
              <div className="row small muted"><span className="wb-think">{busy.text}</span><span className="sp mono">{busy.i + 1} of {busy.n}</span></div>
              <div><button className="btn sm" onClick={() => ctl.current && ctl.current.abort()}>Stop</button></div>
            </div>
          ) : (
            <>
              <div className="qlist ex-sum">{parts.map(({ q, x }, i) => {
                const a = (ans[x.id] || "").trim(), fl = (files[x.id] || []).length;
                return (
                  <button key={x.id} className="qrow" disabled={timeUp || left <= 0} onClick={() => onBack(i)}>
                    <span className={"check" + (a || fl ? " on" : "")}>{a || fl ? <Ic name="check" size={14} /> : null}</span>
                    <div className="grow"><div className="qt">Question {x.label}</div>
                      <div className="meta"><span className="chip">{x.marks} marks</span>{a ? <span className="chip acc">{a.split(/\s+/).length} words</span> : null}{fl ? <span className="chip acc">{fl} file{fl === 1 ? "" : "s"}</span> : null}{!a && !fl ? <span className="chip hard">Not answered</span> : null}</div></div>
                    {timeUp || left <= 0 ? null : <Ic name="right" />}
                  </button>);
              })}</div>
              {err ? <Banner ok={false} title="Marking stopped">{err}</Banner> : null}
              <div className="row ex-nav">
                <button className="btn ghost" onClick={() => setAskQuit(true)}>Quit without marking</button>
                <span className="sp"></span>
                <button className="btn" onClick={startSelf}>Mark it myself</button>
                {sample ? <button className="start" onClick={markAll}><Ic name="check" />Submit for marking</button> : null}
              </div>
              {sample === null ? <p className="small muted" style={{ margin: 0 }}>Claude marking isn't available in this view, so mark it yourself against the scheme.</p> : null}
            </>
          )}
        </div>
      </Stage>
      {askQuit ? <Modal title="Quit without marking?" onClose={() => setAskQuit(false)}>
        <p style={{ marginTop: 0 }}>This attempt is thrown away and not marked. The paper stays locked for a week from when you started it.</p>
        <div className="row"><span className="sp"></span><button className="btn" onClick={() => setAskQuit(false)}>Keep it</button><button className="btn primary" onClick={() => { setAskQuit(false); onQuit(); }}>Quit</button></div>
      </Modal> : null}
    </div>
  );
}

/* ---------- results of a marked attempt ---------- */
function Results({ paper, d, idx, onBack, onAgain }) {
  const { mod } = useApp();
  const parts = flatParts(paper, d.qns);
  const byQ = paper.qs.filter(q => !d.qns || d.qns.includes(q.n)).map(q => {
    const s = q.parts.reduce((a, x) => a + ((d.parts[x.id] || {}).s || 0), 0), m = q.parts.reduce((a, x) => a + x.marks, 0);
    return { label: "Q" + q.n, value: s + " of " + m, tone: s / m >= 0.7 ? "ok" : s / m < 0.4 ? "bad" : "" };
  });
  const pct = d.m ? d.s / d.m : 0;
  return (
    <div className="view game-view playing-view tip-play ex-play">
      <div className="hud"><div className="hud-l"><button className="ghost sm" onClick={onBack}><Ic name="left" />{paper.title}</button><span className="tag">{d.by === "claude" ? "Marked by Claude" : "Self-marked"}</span><span className="tag dim">{schemeName(paper)}</span></div></div>
      <div className="oa-stage">
        <Result kicker="Paper marked" headline={d.s + " of " + d.m + " marks"} sub={(pct >= 0.7 ? "First-class standard. " : pct >= 0.6 ? "2:1 standard. " : pct >= 0.5 ? "2:2 standard. " : pct >= 0.4 ? "Third-class standard. " : "Below a pass. ") + "Time used " + fmtClock(d.el || 0) + "."}
          ring={pct} action={<button className="start" onClick={onAgain}>Back to paper</button>}
          metrics={[...byQ, { label: "Time", value: fmtClock(d.el || 0) }]}>
          <Timing parts={parts} d={d} />
          <div className="oa-review">
            <div className="oa-sub">Part by part</div>
            {parts.map(({ q, x }) => {
              const r = d.parts[x.id] || { s: 0, rows: [] };
              return (
                <details key={x.id} className={"oa-rev " + (r.s >= x.marks ? "ok" : r.s === 0 ? "bad" : "")}>
                  <summary><RevMark k={r.s >= x.marks ? "ok" : r.s === 0 ? "bad" : ""} /><span className="oa-rev-q">Question {x.label}</span><span className="oa-rev-a">{r.s} of {x.marks}</span></summary>
                  <div className="oa-rev-x ex-rev">
                    <Prob className="prob small" text={x.q} />
                    <div className="box small"><div className="tip-lbl" style={{ margin: "0 0 4px" }}>Your answer</div>{(r.a || "").trim() ? <Rt text={r.a} /> : <span className="muted">{r.f ? r.f + " attached file" + (r.f === 1 ? "" : "s") + " (kept on the device you used)" : "No answer"}</span>}</div>
                    <Rubric part={x} rows={r.rows} />
                    {r.sum ? <div className="box hint"><b className="small">What to fix</b><Rt text={r.sum} /></div> : null}
                    <Remark paper={paper} idx={idx} d={d} q={q} x={x} r={r} />
                    {(r.weak || []).length ? <div className="row" style={{ gap: 6 }}><span className="small muted">Added to weak areas:</span>{r.weak.map(k => <span key={k} className="chip">{(mod.skills[k] || {}).name || k}</span>)}</div> : null}
                    <details className="ex-model"><summary className="small">Model answer</summary><Rt text={x.model} /></details>
                  </div>
                </details>
              );
            })}
          </div>
        </Result>
      </div>
    </div>
  );
}

/* time by part: minutes against marks, slow parts flagged (24 Nov) */
function Timing({ parts, d }) {
  const pt = d.pt;
  if (!pt) return null;
  const tot = parts.reduce((a, p) => a + (pt[p.x.id] || 0), 0) || 1, mtot = parts.reduce((a, p) => a + p.x.marks, 0) || 1;
  const max = Math.max(...parts.map(p => pt[p.x.id] || 0), 1);
  const fmt = ms => { const s = Math.round(ms / 1000); return s < 60 ? s + "s" : Math.floor(s / 60) + "m " + String(s % 60).padStart(2, "0") + "s"; };
  return (
    <div className="ex-time">
      <div className="oa-sub">Time by part</div>
      {parts.map(({ x }) => {
        const t = pt[x.id] || 0, r = d.parts[x.id] || { s: 0 };
        const slow = t / tot > 1.5 * x.marks / mtot && t > 120000;
        return (
          <div key={x.id} className={"ex-trow" + (slow ? " slow" : "")}>
            <span className="ex-tl">{x.label}</span>
            <span className="ex-tbar"><i style={{ width: (100 * t / max) + "%" }}></i></span>
            <span className="ex-tv">{fmt(t)}</span>
            <span className="ex-tm">{r.s} of {x.marks}</span>
            {slow ? <span className="chip medium">Slow</span> : <span className="ex-tsp"></span>}
          </div>
        );
      })}
      <p className="small muted" style={{ margin: "6px 0 0" }}>Slow: over 2 minutes and at least 1.5× the time its marks were worth.</p>
    </div>
  );
}

/* one re-mark per part: your argument goes to Claude with the answer and the scheme; the new mark replaces the old */
function Remark({ paper, idx, d, q, x, r }) {
  const { mod, updateExam } = useApp();
  const { sample, images } = useSample();
  const [open, setOpen] = useState(false);
  const [arg, setArg] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (r.rm) return (
    <div className="box small ex-rm">
      <div className="tip-lbl" style={{ margin: "0 0 4px" }}>Re-marked · {r.rm.from} → {r.s} of {x.marks}</div>
      <div className="small"><b>Your case:</b> <Rt as="span" text={r.rm.arg} /></div>
      <div className="small" style={{ marginTop: 6 }}><b>Claude:</b> <Rt as="span" text={r.rm.reply} /></div>
    </div>
  );
  if (r.by !== "claude" || idx == null) return null;
  if (!open) return <div><button className="btn sm" onClick={() => setOpen(true)} disabled={!sample}>Request re-mark</button>{!sample ? <span className="small muted"> Re-marking needs Claude, which isn't available in this view.</span> : null}</div>;
  const go = async () => {
    if (!arg.trim() || !sample) return;
    setBusy(true); setErr("");
    try {
      let imgs = [];
      const fl = (await fGet(d.id + "/" + x.id)) || [];
      for (const f of fl) { if (/pdf/.test(f.type)) { try { imgs.push(...await pdfToImages(f.blob, 6)); } catch (e) { } } else imgs.push(f.blob); }
      imgs = images ? imgs.slice(0, 8) : [];
      const prompt = [
        `You are a second examiner for ${mod.code} ${mod.title} at the University of Warwick. A student has asked for one part of their exam to be re-marked. Look at the answer afresh against the scheme, consider the student's argument on its merits, and award the marks the answer actually earns: you may raise, keep or lower the mark. Be fair and rigorous; an argument earns nothing on its own unless the written answer supports it.`,
        q.intro ? `QUESTION ${q.n} (shared stem):\n${q.intro}` : "",
        `PART (${x.label}) [${x.marks} marks]:\n${x.q}`,
        `MARK SCHEME:\n` + x.scheme.map((ln, k) => `${k + 1}. [max ${ln.m}] ${ln.d}`).join("\n"),
        `MODEL ANSWER:\n${x.model}`,
        `STUDENT'S ANSWER:\n${(r.a || "").trim() || "(nothing typed)"}`,
        imgs.length ? `The student's attached working is included as ${imgs.length} image(s).` : r.f ? `The student attached files that are not available on this device; judge the typed answer.` : "",
        `FIRST MARKING:\n` + (r.rows || []).map((y, k) => `${k + 1}. awarded ${y.aw}: ${y.cm || ""}`).join("\n") + `\nTotal ${r.s}/${x.marks}`,
        `STUDENT'S CASE FOR A RE-MARK:\n${arg.trim().slice(0, 2000)}`,
        `Reply with ONLY a JSON object:\n{"lines":[{"i":1,"awarded":0,"comment":"one short sentence"}],"reply":"2-4 sentences to the student: what changed and why, or why the mark stands"}\nOne entry per scheme line, in order. Maths in LaTeX between $...$.`
      ].filter(Boolean).join("\n\n");
      const res = await sample.json(prompt, { images: imgs.length ? imgs : undefined, cache: false });
      const lines = Array.isArray(res && res.lines) ? res.lines : [];
      const rows = x.scheme.map((ln, k) => { const l = lines.find(y => Number(y.i) === k + 1) || lines[k] || {}; return { aw: Math.max(0, Math.min(ln.m, Math.round(Number(l.awarded) || 0))), cm: String(l.comment || "").slice(0, 600) }; });
      const s = Math.min(x.marks, rows.reduce((t, y) => t + y.aw, 0));
      updateExam(X => {
        const D = X.papers[paper.id].done[idx]; if (!D || D.id !== d.id) return;
        const P = D.parts[x.id];
        D.parts[x.id] = { ...P, s, rows, prev: { s: P.s, rows: P.rows, sum: P.sum }, rm: { from: P.s, arg: arg.trim().slice(0, 2000), reply: String((res && res.reply) || "").slice(0, 1200), at: Date.now() } };
        D.s = Object.values(D.parts).reduce((t, y) => t + (y.s || 0), 0);
      });
    } catch (e) { setErr(sampleError(e) || "Re-marking failed. Try again."); }
    setBusy(false);
  };
  return (
    <div className="box small ex-rm">
      <div className="tip-lbl" style={{ margin: "0 0 4px" }}>Request re-mark · one per part</div>
      <textarea className="inp" rows={3} value={arg} onChange={e => setArg(e.target.value)} placeholder="Which marks do you think you earned, and where in your answer?" disabled={busy}></textarea>
      {err ? <div className="small" style={{ color: "var(--err)" }}>{err}</div> : null}
      <div className="row" style={{ gap: 8, marginTop: 6 }}><button className="btn sm" onClick={() => setOpen(false)} disabled={busy}>Cancel</button><button className="start sm" onClick={go} disabled={busy || !arg.trim()}>{busy ? "Re-marking…" : "Send for re-mark"}</button></div>
      <p className="small muted" style={{ margin: "6px 0 0" }}>The new mark replaces this one, up or down.</p>
    </div>
  );
}

/* ---------- one paper: settings, the attempt, submit, results ---------- */
function PaperView({ paper }) {
  const { E, updateExam, toast } = useApp();
  const rec = E.papers[paper.id] || {};
  const cur = rec.cur;
  const [stage, setStage] = useState(cur && cur.at >= flatParts(paper, cur.qns).length ? "submit" : "play");
  const [timeUp, setTimeUp] = useState(false);
  const [show, setShow] = useState(null);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [paper.id, stage, show, !!cur]);
  const start = ({ qns, mins }) => {
    if (examLeft(rec)) return;
    const id = paper.id + "-" + Date.now().toString(36);
    updateExam(X => { const p = (X.papers[paper.id] = X.papers[paper.id] || { done: [] }); p.cur = { id, t0: Date.now(), mins, qns, at: 0, ans: {} }; p.st = Date.now(); });
    setStage("play"); setTimeUp(false); setShow(null);
  };
  const quit = () => {
    const id = cur && cur.id;
    updateExam(X => { const p = X.papers[paper.id]; if (p) delete p.cur; });
    if (id) fClear(id + "/");
    toast("Attempt discarded, nothing marked. This paper stays locked for 7 days from when you started it.");
  };
  if (show != null && rec.done && rec.done[show]) return <Results paper={paper} d={rec.done[show]} idx={show} onBack={() => setShow(null)} onAgain={() => setShow(null)} />;
  if (cur && stage === "submit") return <Submit paper={paper} cur={cur} timeUp={timeUp} onQuit={quit}
    onBack={i => { updateExam(X => { const p = X.papers[paper.id]; if (p && p.cur) p.cur.at = typeof i === "number" ? i : Math.max(0, flatParts(paper, cur.qns).length - 1); }); setStage("play"); }}
    onMarked={() => { const n = (E.papers[paper.id].done || []).length; setStage("play"); setShow(n); }} />;
  if (cur) return <Play paper={paper} cur={cur} onQuit={quit} onSubmitPage={up => { setTimeUp(!!up); setStage("submit"); }} />;
  return <Setup paper={paper} onStart={start} onShow={i => setShow(i)} />;
}

const KIND = { past: "Past paper", practice: "Practice paper", topic: "Topic exam" };
const KINDS = [["All", "All"], ["past", "Past papers"], ["practice", "Practice papers"], ["topic", "Topic exams"]];
export const kindName = p => KIND[p.kind] || "Paper";
export const schemeName = p => p.scheme === "official" ? "Warwick scheme" : "Model scheme";
export const fmtMins = m => m % 60 === 0 ? m / 60 + " h" : m > 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : m + " min";

export function ExamsView({ sub }) {
  const { mod, E, go } = useApp();
  useNow(60000);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("All");
  const [ch, setCh] = useState([]);
  const [st, setSt] = useState("All");
  const paper = sub && mod.papers.find(p => p.id === sub);
  if (paper) return <PaperView key={paper.id} paper={paper} />;
  const chName = id => (mod.chapters.find(c => c.id === id) || {}).name || "";
  const needle = q.trim().toLowerCase();
  const list = mod.papers.filter(p => {
    if (kind !== "All" && p.kind !== kind) return false;
    if (ch.length && !(p.kind === "topic" ? ch.includes(p.ch) : p.qs.some(x => x.parts.some(y => ch.includes(y.ch))))) return false;
    const rec = E.papers[p.id] || {};
    const done = rec.done && rec.done.length;
    if (st === "Not sat" && (done || rec.cur)) return false;
    if (st === "In progress" && !rec.cur) return false;
    if (st === "Sat" && !done) return false;
    if (needle && !(p.title + " " + kindName(p) + " " + chName(p.ch)).toLowerCase().includes(needle)) return false;
    return true;
  });
  const active = !!(q || kind !== "All" || ch.length || st !== "All");
  return (
    <div className="view">
      <div className="sec-h"><h2>Exams</h2><span className="muted small mono">{mod.papers.length} exams · timed · marked by Claude at the end</span></div>
      <FilterBar q={q} onQ={setQ} placeholder="Search exams by title or topic…" count={list.length} noun="exam" active={active} onReset={() => { setQ(""); setKind("All"); setCh([]); setSt("All"); }}
        rows={[
          { label: "Type", value: kind, onChange: setKind, options: KINDS.map(([value, label]) => ({ value, label })) },
          { label: "Topic", multi: true, value: ch, onChange: setCh, options: [{ value: "All", label: "All" }, ...mod.chapters.filter(c => mod.papers.some(p => p.ch === c.id)).map(c => ({ value: c.id, label: c.name }))] },
          { label: "Status", value: st, onChange: setSt, options: ["All", "Not sat", "In progress", "Sat"] }
        ]} />
      <div className="card" style={{ padding: "8px 12px 12px" }}>
        {list.length ? <div className="qlist">
          {list.map(p => {
            const rec = E.papers[p.id] || {};
            const last = rec.done && rec.done[rec.done.length - 1];
            return (
              <button key={p.id} className="qrow" onClick={() => go("exams", p.id)}>
                <span className={"check" + (last ? " on" : "")}>{last ? <Ic name="check" size={14} /> : null}</span>
                <div className="grow">
                  <div className="qt">{p.title}</div>
                  <div className="meta"><span className={"chip" + (p.kind === "past" ? " acc" : p.kind === "topic" ? " medium" : " easy")}>{kindName(p)}</span><span className="chip">{p.qs.length} questions · {paperMarks(p)} marks</span><span className="chip">{fmtMins(p.minutes)}</span>
                    {p.scheme === "official" ? <span className="chip easy">Warwick scheme</span> : null}
                    {rec.cur ? <span className="chip medium">In progress</span> : last ? <span className="chip tip-due">Last: {last.s} of {last.m}</span> : null}
                    {!rec.cur && examLeft(rec) ? <span className="chip wb-lockchip">Locked · {fmtLeft(examLeft(rec))}</span> : null}</div>
                </div>
                <Ic name="right" />
              </button>
            );
          })}
        </div> : <div className="muted small" style={{ padding: "18px 6px" }}>No exams match these filters.</div>}
      </div>
    </div>
  );
}
