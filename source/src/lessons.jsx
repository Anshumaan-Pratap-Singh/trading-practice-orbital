/* Lessons: grouped cards (same as the trading app's Lessons tab) and the lesson page. */
import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Ic, Rt, Prob, FilterBar, Diff, useApp, inSel, checkLeft, fmtLeft, LockNote, useNow, refKey } from "./core.jsx";
import { practiceIds, typeLabel, shuffle } from "./drills.jsx";
import { Art } from "./art.jsx";

/* ---------- prerequisite links: every numbered or named result that has a box ---------- */
/* named results only: a bare person's name (Bernoulli, Archimedes) does not link (24 Nov); one table per module (25 Nov) */
const NAMES_BY = { ma140: { "Bolzano–Weierstrass theorem": "Theorem 2.49", "Bernoulli's inequality": "Lemma 0.3", "LUB axiom": "Least Upper Bound Axiom", "Least Upper Bound Axiom": "Least Upper Bound Axiom", "Archimedean principle": "Archimedean Principle", "Archimedean Principle": "Archimedean Principle",
  "AoL": "Lemma 2.13", "algebra of limits": "Lemma 2.13", "Algebra of limits": "Lemma 2.13", "sandwich rule": "Lemma 2.20", "Sandwich rule": "Lemma 2.20",
  "triangle inequality": "Lemma 1.20", "IVT": "Intermediate Value Theorem", "Intermediate Value Theorem": "Intermediate Value Theorem", "EVT": "Extreme Value Theorem", "Extreme Value Theorem": "Extreme Value Theorem",
  "comparison test": "Lemma 3.9", "term test": "Lemma 3.5", "monotone convergence": "Theorem 2.32" },
  ma138: { "Cantor's theorem": "Theorem 1.26", "axiom of extension": "Axiom 1.4", "double inclusion": "Lemma 1.10",
    "well-ordering principle": "Theorem 3.43", "Well-ordering principle": "Theorem 3.43", "fundamental theorem of arithmetic": "Theorem 3.46",
    "pigeonhole principle": "Theorem 3.47", "Bézout's lemma": "Theorem 4.15", "Bézout's Lemma": "Theorem 4.15",
    "sudoku theorem": "Corollary 5.11", "Lagrange's theorem": "Corollary 5.61" } };
export function buildRefs(mod) {
  const T = {}, byLabel = {};
  mod.lessons.forEach(L => L.secs.forEach(s => s.p.forEach(p => {
    if (typeof p === "string" || p.k === "pf" || p.k === "why") return;
    const box = { L, p };
    byLabel[p.t.toLowerCase()] = box;
    const m = /^(Lemmas?|Definitions?|Propositions?|Theorems?|Corollary|Axioms?)\s+([\d.,\s]+)/.exec(p.t);
    if (m) m[2].split(/[,\s]+/).filter(x => /^\d+\.\d+$/.test(x)).forEach(num => { T[refKey(m[1], num)] = box; });
    else byLabel[p.t.replace(/\s*\(.*\)$/, "").toLowerCase()] = box;
    String(p.x).replace(/(Remark|Corollary)\s+(\d+\.\d+)/g, (x, k, num) => { const key = refKey(k, num); if (!T[key]) T[key] = box; return x; });
  })));
  const names = {};
  for (const [nm, lab] of Object.entries(NAMES_BY[mod.id] || {})) {
    const key = lab.toLowerCase(), hit = T[key] || byLabel[key];
    if (hit) { T["n:" + key] = hit; names[nm] = "n:" + key; }
  }
  return { T, names };
}

/* the preview card: white card, the result inside in its own box colour, and a link to its lesson */
export function RefPop() {
  const { go, chName } = useApp();
  const [st, setSt] = useState(null);
  const ref = useRef(null);
  const [up, setUp] = useState(false);
  useLayoutEffect(() => { if (!st || !ref.current) return; const h = ref.current.offsetHeight; setUp(st.vb + h * st.z + 20 > window.innerHeight && st.vt - h * st.z - 20 > 0); }, [st]);
  useEffect(() => {
    const open = e => {
      const a = e.target.closest && e.target.closest("a.xl[data-ref]");
      if (!a) return;
      e.preventDefault(); e.stopPropagation();
      const box = REFT && REFT[a.dataset.ref];
      if (!box) return;
      const r = a.getBoundingClientRect();
      const z = parseFloat(getComputedStyle(document.body).zoom) || 1; /* Big text zooms the body: work in its units */
      setUp(false); setSt(s => s && s.a === a ? null : { a, box, z, vb: r.bottom, vt: r.top, r: { left: (r.left + window.scrollX) / z, top: (r.bottom + window.scrollY) / z, h: r.height / z, w: r.width / z } });
    };
    const key = e => { if (e.key === "Escape") setSt(null); if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("a.xl")) open(e); };
    const away = e => { if (!(e.target.closest && (e.target.closest(".wb-pop") || e.target.closest("a.xl")))) setSt(null); };
    document.addEventListener("click", open, true); document.addEventListener("keydown", key); document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("click", open, true); document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, []);
  useEffect(() => { if (!st) return; st.a.classList.add("on"); return () => st.a.classList.remove("on"); }, [st]);
  useEffect(() => { const h = () => setSt(null); window.addEventListener("hashchange", h); return () => window.removeEventListener("hashchange", h); }, []);
  if (!st) return null;
  const { box, r } = st, vw = document.documentElement.clientWidth / st.z, w = Math.min(380, vw - 24);
  const left = Math.max(12, Math.min(r.left - 24, vw - w - 12));
  const goTo = () => {
    const L = box.L, label = box.p.t; setSt(null); go("lessons", L.id);
    let n = 0; const find = () => { const el = [...document.querySelectorAll(".wb-box[data-box]")].find(x => x.dataset.box === label);
      if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.remove("wb-land"); void el.offsetWidth; el.classList.add("wb-land"); } else if (n++ < 20) setTimeout(find, 100); };
    setTimeout(find, 150);
  };
  return createPortal(
    <div ref={ref} className={"wb-pop" + (up ? " up" : "")} role="dialog" aria-label={box.p.t} style={{ left, top: up ? r.top - r.h - 10 - (ref.current ? ref.current.offsetHeight : 0) : r.top + 10, width: w, "--ax": Math.max(14, Math.min(w - 26, r.left + r.w / 2 - left - 6)) + "px" }}>
      <Para p={box.p} />
      <div className="wb-pop-f"><span>{chName(box.L.ch)} · <Rt as="span" text={box.L.title} /></span><button className="link" onClick={goTo}>Open lesson<Ic name="right" size={14} /></button></div>
    </div>, document.body);
}
let REFT = null;
export const useRefTable = t => { REFT = t; };

export const relatedDrills = (mod, L) => {
  const sk = new Set(L.skills || []);
  return mod.drills.filter(d => (d.lessons && d.lessons.includes(L.id)) || (d.skills || []).some(s => sk.has(s)));
};
const checksDone = (bits, n) => { let k = 0; for (let j = 0; j < n; j++) if (bits & (1 << j)) k++; return k; };
/* a lesson is done only when every timeline circle is green: each part marked done, and the latest check all right (24 Nov) */
export const manualSteps = L => L.secs.length + ((L.examples || []).length ? 1 : 0) + ((L.traps || []).length + (L.exam || []).length ? 1 : 0);
export const checksRight = (L, P) => { const r = (P.lck || {})[L.id]; return !!(r && r.picks && L.checks.every((q, j) => r.picks[j] === q.ans)); };
/* spaced repetition (24 Nov): a part marked done comes back as "to read" after 3, then 7, then 21 days */
const REV = [3, 7, 21];
const OLD = { t: Date.UTC(2026, 10, 24, 8, 15), s: 0 }; /* parts marked before review dates were kept */
export const effDots = (L, P) => {
  const d = ((P.rd || {})[L.id] || []).slice(), t = (P.rdt || {})[L.id] || [], now = Date.now();
  d.forEach((x, i) => { const r = t[i] || OLD; if (x === 1 && r && r.s < REV.length && now >= r.t + REV[r.s] * 864e5) d[i] = 0; });
  return d;
};
export const reviewDue = (L, P) => { const raw = (P.rd || {})[L.id] || [], e = effDots(L, P); return raw.some((x, i) => x === 1 && e[i] !== 1); };
export const lessonDone = (L, P) => { const d = effDots(L, P); for (let i = 0; i < manualSteps(L); i++) if (d[i] !== 1) return false; return !L.checks.length || checksRight(L, P); };
/* lesson lock (27 Nov): a lesson opens once the one before it (module order, non-examinable included) has at least
   n-1 of its n parts done. Uses the marks as made, so a part coming back for review never re-locks anything. */
export const partsOf = (L, P) => ({ d: Math.min(((P.rd || {})[L.id] || []).filter(x => x === 1).length, manualSteps(L)) + (checksRight(L, P) ? 1 : 0), n: manualSteps(L) + (L.checks.length ? 1 : 0) });
export const lockedBy = (mod, L, P) => {
  const i = mod.lessons.indexOf(L); if (i <= 0) return null;
  const pv = mod.lessons[i - 1], { d, n } = partsOf(pv, P), need = Math.max(n - 1, 1);
  return d >= need ? null : { pv, d, need };
};
const LockIc = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
const lessonStarted = (L, P) => effDots(L, P).some(x => x) || !!(P.lck || {})[L.id];

/* ---------- lesson page (24 Nov): Learn / Examples / Traps & exam / Check tabs, sections on a timeline,
   colour-coded boxes (definitions blue, lemmas purple, propositions and theorems green, proofs grey,
   "why it works" amber), and checks answered together then locked for a day ---------- */
const BIG = /^(Proposition|Theorem|Intermediate|Extreme|Least|Archimedean|Axiom|Corollary)/;
const boxKind = p => p.k === "def" ? "def" : p.k === "pf" ? "pf" : p.k === "why" ? "why" : BIG.test(p.t) ? "prop" : "lem";
/* proof skeleton (24 Nov): a proof's lines start hidden and are revealed one at a time */
function ProofBox({ p }) {
  const lines = String(p.x).split("\n").filter(l => /^\s*-\s+/.test(l)).map(l => l.replace(/^\s*-\s+/, ""));
  const [k, setK] = useState(0);
  if (lines.length < 2) return <div className="wb-box wb-box-pf" data-box={p.t}><div className="wb-box-l"><Rt as="span" text={p.t} /></div><Prob className="wb-box-x" link skip={p} text={p.x} /></div>;
  return (
    <div className="wb-box wb-box-pf wb-skel" data-box={p.t}>
      <div className="wb-box-l"><Rt as="span" text={p.t} /><span className="wb-skel-n">{k} of {lines.length} lines</span></div>
      <ol className="wb-skel-l">
        {lines.map((l, i) => i < k ? <li key={i} className="wb-skel-on"><Rt link skip={p} text={l} /></li> : <li key={i} className="wb-skel-off" aria-hidden="true"><i style={{ width: (55 + (i * 37) % 40) + "%" }}></i></li>)}
      </ol>
      <div className="row" style={{ gap: 8 }}>
        {k < lines.length ? <><button className="btn sm" onClick={() => setK(k + 1)}>Next line</button><button className="ghost sm" onClick={() => setK(lines.length)}>Show all</button></>
          : <button className="ghost sm" onClick={() => setK(0)}>Hide again</button>}
        {k === 0 ? <span className="small muted">Try each step yourself before revealing it.</span> : null}
      </div>
    </div>
  );
}
function Para({ p }) {
  if (typeof p === "string") return <Prob className="wb-lp" link text={p} />;
  if (p.k === "pf") return <ProofBox p={p} />;
  return <div className={"wb-box wb-box-" + boxKind(p)} data-box={p.t}><div className="wb-box-l"><Rt as="span" text={p.t} /></div><Prob className="wb-box-x" link skip={p} text={p.x} /></div>;
}

function Example({ e, n }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={"wb-ex" + (open ? " open" : "")}>
      <div className="wb-ex-h"><span className="wb-ex-n">{n}</span><Rt as="span" text={e.t} /></div>
      <Prob className="wb-ex-q" link text={e.q} />
      {open ? <ol className="wb-ex-steps">{e.a.map((x, k) => <li key={k}><Rt link text={x} /></li>)}</ol> : null}
      <button className="btn sm" onClick={() => setOpen(!open)}>{open ? "Hide solution" : "Show solution"}</button>
    </div>
  );
}

function Traps({ L }) {
  if (!(L.traps || []).length && !(L.exam || []).length) return <p className="muted small">No traps or exam notes for this lesson.</p>;
  return (
    <div className="wb-tt">
      {(L.traps || []).length ? <div className="wb-tt-c bad"><div className="wb-tt-h">Common traps</div><ul>{L.traps.map((t, i) => <li key={i}><Rt link text={t} /></li>)}</ul></div> : null}
      {(L.exam || []).length ? <div className="wb-tt-c good"><div className="wb-tt-h">In the exam</div><ul>{L.exam.map((t, i) => <li key={i}><Rt link text={t} /></li>)}</ul></div> : null}
    </div>
  );
}

/* all checks answered first, then marked together; the set then locks for a day */
function CheckSet({ L }) {
  const { P, update } = useApp();
  useNow();
  const n = L.checks.length;
  const rec = (P.lck || {})[L.id];
  const lockMs = checkLeft(P, L.id);
  const [picks, setPicks] = useState(() => Array(n).fill(null));
  const orders = useMemo(() => L.checks.map(q => shuffle(q.opts.map((_, i) => i), q.q)), [L.id]);
  const shown = lockMs && rec ? rec.picks : picks;
  const marked = !!(lockMs && rec);
  const all = picks.every(x => x != null);
  const submit = () => {
    if (!all || checkLeft(P, L.id)) return;
    update(Q => {
      Q.lck = Q.lck || {}; Q.lck[L.id] = { t: Date.now(), picks: picks.slice() };
      Q.les = Q.les || {}; let b = Q.les[L.id] || 0;
      L.checks.forEach((q, j) => { if (picks[j] === q.ans) b |= 1 << j; });
      Q.les[L.id] = b;
    });
  };
  const score = marked ? L.checks.filter((q, j) => shown[j] === q.ans).length : 0;
  return (
    <div className="wb-chk">
      <div className="wb-chk-main">
        {L.checks.map((q, j) => {
          const pick = shown[j], right = pick === q.ans;
          return (
            <div key={L.id + j} className="wb-q">
              <div className="wb-q-n">Question {j + 1} of {n}</div>
              <Prob className="wb-q-q" text={q.q} />
              <div className="wb-opts">
                {orders[j].map((i, k) => {
                  const cls = marked ? (i === q.ans ? " ok" : i === pick ? " bad" : "") : pick === i ? " sel" : "";
                  return (
                    <button key={i} className={"wb-opt" + cls} disabled={marked} onClick={() => setPicks(ps => { const c = ps.slice(); c[j] = i; return c; })}>
                      <span className="wb-key">{marked && i === q.ans ? "✓" : marked && i === pick ? "✕" : "ABCDEF"[k]}</span><Rt className="grow" text={q.opts[i]} />
                    </button>
                  );
                })}
              </div>
              {marked ? <div className={"wb-fb " + (right ? "ok" : "bad")}><b>{right ? "Correct" : "Not quite — the answer is " + "ABCDEF"[orders[j].indexOf(q.ans)]}</b>{q.why ? <Rt text={q.why} /> : null}</div> : null}
            </div>
          );
        })}
        {!marked ? <div className="row"><button className="start" disabled={!all} onClick={submit}><Ic name="check" />Check all</button>{!all ? <span className="small muted">Answer all {n} questions to check them.</span> : <span className="small muted">Checking locks this set for 1 day.</span>}</div> : null}
      </div>
      <aside className="wb-chk-side card">
        <div className="wb-side-k">This lesson</div>
        {marked ? <><div className="wb-score">{score}<small> of {n} correct</small></div>
          <div className="wb-pips">{L.checks.map((q, j) => <i key={j} className={shown[j] === q.ans ? "ok" : "bad"}></i>)}</div>
          <LockNote ms={lockMs} what="Checks locked" /></>
          : <><div className="wb-score">{picks.filter(x => x != null).length}<small> of {n} answered</small></div>
          <div className="wb-pips">{picks.map((x, j) => <i key={j} className={x != null ? "on" : ""}></i>)}</div>
          {rec ? <p className="small muted">Last checked {new Date(rec.t).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}.</p> : null}</>}
      </aside>
    </div>
  );
}

/* timeline dots: tap to cycle to read (blue) -> done (green) -> re-do (red) -> to read. A blue step hides
   everything after it; marking it done or re-do reveals the next step with an animation (24 Nov). */
const DOT = ["", "done", "redo"];
const DOT_TIP = ["To read · tap when done (comes back for review after 3, 7 and 21 days)", "Done · tap to mark for re-doing", "Re-do · tap to reset"];
function Step({ state, title, sub, children, onDot, fresh, auto }) {
  return (
    <section className={"wb-step " + (state || "") + (fresh ? " wb-fresh" : "")}>
      {auto ? <span className="wb-dot" title={state ? "All checks correct" : "Turns green once every check is answered correctly"}></span>
        : <button type="button" className="wb-dot" onClick={onDot} title={DOT_TIP[DOT.indexOf(state || "")]} aria-label={DOT_TIP[DOT.indexOf(state || "")]}></button>}
      <h3><Rt as="span" text={title} />{sub ? <small>{sub}</small> : null}</h3>
      {children}
    </section>
  );
}

const TABS = [["learn", "Learn"], ["examples", "Examples"], ["traps", <><span className="wb-full">Traps &amp; exam</span><span className="wb-short">Traps</span></>], ["check", "Check"]];
function LessonPage({ L }) {
  const { mod, P, go, start, chName, update } = useApp();
  const [tab, setTab] = useState("learn");
  const bits = (P.les || {})[L.id] || 0;
  const n = L.checks.length, k = checksDone(bits, n);
  const words = [L.intro, ...L.secs.flatMap(s => s.p.map(p => typeof p === "string" ? p : p.x)), ...(L.examples || []).flatMap(e => [e.q, ...e.a])].join(" ").split(/\s+/).length;
  const mins = Math.max(3, Math.round(words / 150));
  const rel = relatedDrills(mod, L);
  const idx = mod.lessons.indexOf(L);
  const att = P.att || {};
  const done = lessonDone(L, P);
  const lockMs = checkLeft(P, L.id);
  useEffect(() => { try { window.scrollTo({ top: 0 }); } catch (e) {} }, [L.id, tab]);
  useEffect(() => setTab("learn"), [L.id]);
  const refs = L.secs.map(s => s.p.filter(p => typeof p !== "string" && p.k !== "why" && p.k !== "pf").map(p => p.t.replace(/\s*\(.*\)$/, "")).join(" · "));
  const count = { examples: (L.examples || []).length, check: k + " of " + n };
  const hasTraps = (L.traps || []).length + (L.exam || []).length > 0;
  const steps = [
    ...L.secs.map((x, i) => ({ title: x.h, sub: refs[i], body: x.p.map((p, j) => <Para key={j} p={p} />) })),
    ...((L.examples || []).length ? [{ title: "Worked examples", sub: String(L.examples.length), body: L.examples.map((e, i) => <Example key={L.id + i} e={e} n={i + 1} />) }] : []),
    ...(hasTraps ? [{ title: "Traps & exam tips", body: <Traps L={L} /> }] : []),
    ...(n ? [{ title: "Check yourself", auto: checksRight(L, P) ? 1 : 0, body: <CheckSet L={L} /> }] : []) /* checks answered right here (27 Nov: no tabs) */
  ];
  const dots = effDots(L, P);
  const firstBlue = steps.findIndex((_, i) => !dots[i]);
  const shownN = firstBlue < 0 ? steps.length : firstBlue + 1;
  const [seenN, setSeenN] = useState(shownN);
  useEffect(() => { const t = setTimeout(() => setSeenN(shownN), 700); return () => clearTimeout(t); }, [shownN]);
  useEffect(() => setSeenN(shownN), [L.id]);
  const cycle = i => update(Q => {
    Q.rd = Q.rd || {}; Q.rdt = Q.rdt || {};
    const eff = effDots(L, Q)[i] || 0, raw = (Q.rd[L.id] || [])[i] || 0;
    const a = (Q.rd[L.id] || []).slice(), t = (Q.rdt[L.id] || []).slice();
    const next = (eff + 1) % 3;
    if (next === 1) t[i] = raw === 1 && eff === 0 ? { t: Date.now(), s: (t[i] || OLD).s + 1 } : { t: Date.now(), s: 0 }; /* a due review done moves to the next interval */
    if (next === 0) t[i] = null;
    a[i] = next; Q.rd[L.id] = a; Q.rdt[L.id] = t;
  });
  return (
    <div className="view tip-lessonview wb-lv">
      <div className="row tm-titlebar">
        <button className="ghost sm" onClick={() => go("lessons")}><Ic name="left" />All lessons</button>
      </div>
      <article className="card wb-lesson" key={L.id}>
        <header className="wb-lh">
          <div className="wb-lh-k">{chName(L.ch)}{L.ref ? " · " + L.ref : ""}{L.optional ? <span className="chip wb-nonex">Non-examinable</span> : null}{done ? <span className="chip solved">Done</span> : null}</div>
          <h2><Rt as="span" text={L.title} /></h2>
          {L.desc ? <p className="wb-lh-d"><Rt as="span" text={L.desc} /></p> : null}
          <div className="wb-lh-m">{mins} min read · {(L.examples || []).length} worked examples · {k} of {n} checks</div>
        </header>
        {(
          <div className="wb-tl">
            <div className="wb-intro"><Rt link text={L.intro} /></div>
            {steps.slice(0, shownN).map((st, i) => (
              <Step key={L.id + i} state={DOT[st.auto != null ? st.auto : dots[i] || 0]} title={st.title} sub={st.sub} onDot={st.auto != null ? null : () => cycle(i)} auto={st.auto != null} fresh={i >= seenN}>
                {st.body}
              </Step>
            ))}
            {shownN < steps.length ? <div className="wb-gate"><Ic name="info" />Tap the circle when you've finished this part to reveal the next ({steps.length - shownN} more).</div> : null}
          </div>
        )}
        {rel.length ? (
          <div className="tip-rel">
            <div className="row"><div className="tip-lbl" style={{ margin: 0 }}>Practise this in Drills · {rel.length} drill{rel.length === 1 ? "" : "s"}</div><span className="sp"></span>
              <button className="btn sm primary" onClick={() => start({ title: L.title.replace(/\$[^$]*\$/g, "").trim() || "Practice", ids: practiceIds(rel.map(d => d.id), P) })}>Practise</button></div>
            <div className="tip-rel-list">{rel.slice(0, 12).map(d => { const a = att[d.id]; return (
              <button key={d.id} className="tip-rel-q" onClick={() => start({ title: "Practice", ids: [d.id] })}>
                <span className={"tip-gdot" + (a ? " tip-g-" + a.g : "")}></span><span className="grow"><Rt as="span" text={d.title} /></span><span className="chip acc">{typeLabel(d.type)}</span>
              </button>); })}</div>
          </div>
        ) : null}
        <div className="row" style={{ marginTop: 14 }}>
          <span className="sp"></span>
          {idx > 0 ? <button className="ghost sm" onClick={() => go("lessons", mod.lessons[idx - 1].id)}>Previous</button> : null}
          {idx < mod.lessons.length - 1 ? <button className="start sm" onClick={() => go("lessons", mod.lessons[idx + 1].id)}>Next lesson</button> : null}
        </div>
      </article>
    </div>
  );
}

function LockedPage({ L, lk }) {
  const { go } = useApp();
  return (<div className="view"><div className="card wb-lockpage">
    <div className="wb-lockpage-ic"><LockIc /></div>
    <h2><Rt as="span" text={L.title} /> is locked</h2>
    <p className="muted">Finish {lk.need} parts of “<Rt as="span" text={lk.pv.title} />” to unlock it. You've done {lk.d}.</p>
    <div className="wb-lock-bar"><b style={{ width: Math.min(100, 100 * lk.d / lk.need) + "%" }}></b></div>
    <div className="row"><button className="start" onClick={() => go("lessons", lk.pv.id)}>Go to “<Rt as="span" text={lk.pv.title} />”</button><button className="btn" onClick={() => go("lessons")}>All lessons</button></div>
  </div></div>);
}
export function LessonsView({ sub }) {
  const { mod, P, go } = useApp();
  const [q, setQ] = useState("");
  const [ch, setCh] = useState([]);
  const [st, setSt] = useState("All");
  const les = P.les || {};
  const L = sub && mod.lessons.find(l => l.id === sub);
  const status = l => lessonDone(l, P) ? "Done" : lessonStarted(l, P) ? "In progress" : "Not started";
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return mod.lessons.filter(l => {
      if (!inSel(ch, l.ch)) return false;
      if (st !== "All" && status(l) !== st) return false;
      if (s && !JSON.stringify([l.title, l.desc, l.intro, l.secs]).toLowerCase().includes(s)) return false;
      return true;
    });
  }, [q, ch, st, P]);
  if (L) { const lk = lockedBy(mod, L, P); return lk ? <LockedPage L={L} lk={lk} /> : <LessonPage L={L} />; }
  const done = mod.lessons.filter(l => status(l) === "Done").length;
  const active = q || ch.length > 0 || st !== "All";
  return (
    <div className="view tip-lessons-tab">
      <div className="sec-h"><h2>Lessons</h2><span className="muted small">{done} of {mod.lessons.length} done · theory, worked examples and checks for every section of the notes</span></div>
      <FilterBar q={q} onQ={setQ} placeholder="Search lessons by title or content…" count={list.length} noun="lesson" active={active} onReset={() => { setQ(""); setCh([]); setSt("All"); }}
        rows={[
          { label: "Topic", multi: true, value: ch, onChange: setCh, options: [{ value: "All", label: "All" }, ...mod.chapters.map(c => ({ value: c.id, label: c.name }))] },
          { label: "Status", value: st, onChange: setSt, options: ["All", "Not started", "In progress", "Done"] }
        ]} />
      {mod.chapters.map(c => {
        const ls = list.filter(l => l.ch === c.id);
        if (!ls.length) return null;
        const all = mod.lessons.filter(l => l.ch === c.id);
        return (
          <section key={c.id} className="tip-lgroup">
            <div className="tip-lgroup-h"><h3>{c.name}</h3><span className="small muted">{all.filter(l => status(l) === "Done").length} of {all.length}</span>{c.examinable === false ? <span className="chip wb-nonex">Non-examinable</span> : null}</div>
            <div className="tgrid">
              {ls.map(l => {
                const n = l.checks.length, k = checksDone(les[l.id] || 0, n), rel = relatedDrills(mod, l).length;
                const lk = lockedBy(mod, l, P);
                if (lk) return (
                  <article key={l.id} className="card tcard wb-locked" aria-disabled="true" title={"Locked: finish " + lk.need + " parts of the lesson before"}>
                    <div className="tart"><Art kind={l.art} /><div className="wb-lock-ov"><i><LockIc /></i>Locked</div></div>
                    <div className="tbody">
                      <h3><Rt as="span" text={l.title} /></h3>
                      <p><Rt as="span" text={l.desc} /></p>
                      <div className="tfoot wb-lock-foot"><div className="wb-lock-bar"><b style={{ width: Math.min(100, 100 * lk.d / lk.need) + "%" }}></b></div>
                        <span className="tmeta">“<Rt as="span" text={lk.pv.title} />”: {lk.d} of {lk.need} parts needed</span></div>
                    </div>
                  </article>
                );
                return (
                  <article key={l.id} className={"card tcard" + (lessonDone(l, P) ? " done" : "")} onClick={() => go("lessons", l.id)}>
                    <div className="tart"><Art kind={l.art} /></div>
                    <div className="tbody">
                      <h3><Rt as="span" text={l.title} /></h3>
                      <p><Rt as="span" text={l.desc} /></p>
                      <div className="tfoot"><span className="tmeta">{lessonDone(l, P) ? "Done · " : (effDots(l, P).filter(x => x === 1).length + (checksRight(l, P) ? 1 : 0)) + " of " + (manualSteps(l) + (n ? 1 : 0)) + " parts · "}{rel} drill{rel === 1 ? "" : "s"}{l.optional ? " · non-examinable" : ""}{reviewDue(l, P) ? " · review due" : ""}</span><button className="start sm" onClick={e => { e.stopPropagation(); go("lessons", l.id); }}>Open</button></div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
