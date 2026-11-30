/* Drills: the same list, question window and review session as the trading app's Trading Questions tab.
   Exercises have an answer box when the answer is a number; proofs are drilled by ordering steps,
   spotting the wrong line and filling gaps. Every drill has hints and a step-by-step solution. */
import React, { useState, useMemo, useRef, useEffect } from "react";
import { Ic, Rt, Prob, Modal, FilterBar, Pager, Diff, useApp, applyGrade, isDue, fmtDay, today, GRADE_NAME, checkAnswer, fmtNum, inSel, drillLeft, drillTry, TRIES, LockNote, useNow, fmtLeft } from "./core.jsx";

export const TYPES = [
  { id: "ex", label: "Exercise" },
  { id: "order", label: "Proof ordering" },
  { id: "error", label: "Spot the error" },
  { id: "gap", label: "Fill the gap" }
];
export const typeLabel = t => (TYPES.find(x => x.id === t) || { label: t }).label;

/* seeded shuffle so an item looks the same each time it is opened */
function seeded(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; }; }
export function shuffle(arr, seed) { const r = seeded(String(seed)), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const auto = it => it.type !== "ex" || !!(it.answer && it.answer.value != null);

/* one attempt per opening of a drill; the first resolution counts (the trading app's useAttempt) */
function useAttempt(it, onGraded) {
  const { update } = useApp();
  const st = useRef(null);
  const [, force] = useState(0);
  if (!st.current || st.current.id !== it.id) st.current = { id: it.id, wrong: 0, hints: 0, graded: null };
  const grade = g => {
    const s = st.current; if (s.graded) return; s.graded = g;
    update(P => applyGrade(P, it.id, g));
    onGraded && onGraded(g);
    force(x => x + 1);
  };
  return {
    st: st.current,
    check(ok) { const s = st.current; if (s.graded) return; if (ok) grade(s.wrong || s.hints ? "h" : "c"); else { s.wrong++; force(x => x + 1); if (s.wrong >= 3) grade("m"); } },
    miss() { grade("m"); },
    hint() { if (!st.current.graded) st.current.hints++; },
    reveal() { if (auto(it) && !st.current.graded) grade("m"); },
    rate(g) { grade(g); }
  };
}

function useSolve() {
  const { P, update, toast } = useApp();
  return (id, on) => {
    const was = !!(P.solved && P.solved[id]);
    if (was === on) return;
    update(Q => { Q.solved = Q.solved || {}; if (on) Q.solved[id] = true; else delete Q.solved[id]; });
    return was;
  };
}

/* ---------- the proof formats ---------- */
function Order({ it, ta, onRight }) {
  const all = useMemo(() => [...it.steps, ...(it.decoys || [])], [it.id]);
  const n = it.steps.length;
  const poolOrder = useMemo(() => shuffle(all.map((_, i) => i), it.id), [it.id]);
  const [placed, setPlaced] = useState([]);
  const [res, setRes] = useState(null);
  const [fin, setFin] = useState(false);
  const add = i => { if (fin) return; setPlaced(p => [...p, i]); setRes(null); };
  const remove = k => { if (fin) return; setPlaced(p => p.filter((_, j) => j !== k)); setRes(null); };
  const check = () => {
    const st = placed.map((x, k) => x >= n ? "decoy" : x === k ? "ok" : "bad");
    setRes(st);
    const ok = placed.length === n && st.every(s => s === "ok");
    ta.check(ok);
    if (ok) { setFin(true); onRight(); }
  };
  const pool = poolOrder.filter(i => !placed.includes(i));
  const decoysIn = placed.some(x => x >= n);
  const nd = (it.decoys || []).length;
  return (
    <>
      <Prob className="prob" text={it.q} />
      <div className="small muted">Tap the steps in order. Tap a placed step to send it back.{nd ? " " + nd + " of the cards " + (nd === 1 ? "is a decoy" : "are decoys") + " and should be left out." : ""}</div>
      <div className="wb-slots">
        {placed.map((x, k) => (
          <button key={x} className={"wb-slot" + (res ? " " + res[k] : "")} onClick={() => remove(k)} disabled={fin}>
            <span className="wb-n">{res && res[k] === "decoy" ? <Ic name="x" size={12} /> : k + 1}</span><Rt className="grow" text={all[x]} />
          </button>
        ))}
        {placed.length < n ? <div className="wb-slot empty">{n - placed.length} more step{n - placed.length === 1 ? "" : "s"} to place</div> : null}
      </div>
      {!fin ? (
        <div className="wb-pool">
          {pool.length ? pool.map(i => <button key={i} className="wb-slot" onClick={() => add(i)}><span className="wb-n">+</span><Rt className="grow" text={all[i]} /></button>)
            : <div className="wb-pool-empty">All cards placed.</div>}
        </div>
      ) : null}
      {res && !fin ? <div className="small neg" style={{ fontWeight: 600 }}>
        {decoysIn ? "A decoy is in your proof (red cards don't belong). " : ""}
        {placed.length < n ? "Place all " + n + " steps. " : "Amber steps are out of place; green ones are right where they are. "}
        {ta.st.graded === "m" ? "Recorded as missed." : ""}</div> : null}
      {fin ? <div className="small pos" style={{ fontWeight: 600 }}>Correct order{it.why ? ". " : ""}{it.why ? <Rt as="span" text={it.why} /> : null}</div> : null}
      {!fin ? (
        <div className="row">
          <button className="btn primary" disabled={placed.length < n} onClick={check}>Check order</button>
          {placed.length ? <button className="btn ghost" onClick={() => { setPlaced([]); setRes(null); }}>Clear</button> : null}
        </div>
      ) : null}
    </>
  );
}

function SpotError({ it, ta, onRight }) {
  const [pick, setPick] = useState(null);
  const choose = i => {
    if (pick != null) return;
    setPick(i);
    if (i === it.bad) { ta.check(true); onRight(); } else ta.miss();
  };
  return (
    <>
      <Prob className="prob" text={it.q} />
      <div className="small muted">Tap the first line that is wrong.</div>
      <div className="wb-lines">
        {it.lines.map((l, i) => (
          <button key={i} className={"wb-opt" + (pick != null ? (i === it.bad ? " ok" : i === pick ? " bad" : " dim") : "")} disabled={pick != null} onClick={() => choose(i)}>
            <span className="wb-key">{i + 1}</span><Rt className="grow" text={l} />
          </button>
        ))}
      </div>
      {pick != null ? <div className={"small " + (pick === it.bad ? "pos" : "neg")} style={{ fontWeight: 600 }}>
        {pick === it.bad ? "Found it. " : "Not that one: the first wrong line is line " + (it.bad + 1) + ". "}<Rt as="span" text={it.why || ""} /></div> : null}
    </>
  );
}

function Gap({ it, ta, onRight }) {
  const [sel, setSel] = useState(() => it.blanks.map(() => null));
  const [res, setRes] = useState(null);
  const [fin, setFin] = useState(false);
  const orders = useMemo(() => it.blanks.map((b, k) => shuffle(b.opts.map((_, i) => i), it.id + k)), [it.id]);
  const parts = useMemo(() => {
    let k = 0;
    return it.q.replace(/\{\{\s*\d*\s*\}\}/g, () => { k++; return "[[" + k + "]]"; }).split(/\[\[(\d+)\]\]/);
  }, [it.id]);
  const check = () => {
    const st = sel.map((s, k) => s === it.blanks[k].ans);
    setRes(st);
    const ok = st.every(Boolean);
    ta.check(ok);
    if (ok) { setFin(true); onRight(); }
  };
  return (
    <>
      <div className="prob wb-gapq">{parts.map((p, i) => i % 2 ? <span key={i} className={"wb-gap" + (res ? (res[+p - 1] ? " ok" : " bad") : "")}>{sel[+p - 1] != null ? <Rt as="span" text={it.blanks[+p - 1].opts[sel[+p - 1]]} /> : p}</span> : <Rt key={i} as="span" text={p} />)}</div>
      {it.blanks.map((b, k) => (
        <div key={k} className="wb-blank">
          <div className="tip-lbl" style={{ margin: 0 }}>Blank {k + 1}</div>
          <div className="tip-chk-opts">{orders[k].map(i => (
            <button key={i} type="button" disabled={fin} className={"chip" + (sel[k] === i ? (res ? (res[k] ? " ok" : " bad") : " on") : "")}
              onClick={() => { setSel(s => s.map((x, j) => j === k ? i : x)); setRes(null); }}><Rt as="span" text={b.opts[i]} /></button>
          ))}</div>
        </div>
      ))}
      {res && !fin ? <div className="small neg" style={{ fontWeight: 600 }}>Red blanks are wrong; change them and check again.{ta.st.graded === "m" ? " Recorded as missed." : ""}</div> : null}
      {fin ? <div className="small pos" style={{ fontWeight: 600 }}>All correct{it.why ? ". " : ""}{it.why ? <Rt as="span" text={it.why} /> : null}</div> : null}
      {!fin ? <div className="row"><button className="btn primary" disabled={sel.some(s => s == null)} onClick={check}>Check</button></div> : null}
    </>
  );
}

function AnswerBox({ it, ta, onRight }) {
  const [val, setVal] = useState("");
  const [res, setRes] = useState(null);
  const check = () => { const x = checkAnswer(val, it.answer); if (!x) return; setRes(x); if (isNaN(x.parsed)) return; ta.check(x.ok); if (x.ok) onRight(); };
  return (
    <div className="box">
      <div className="small muted" style={{ marginBottom: 6 }}>Check your answer. Fractions, decimals and expressions like <code className="ic">3/4</code>, <code className="ic">sqrt(2)</code>, <code className="ic">1/e</code> or <code className="ic">inf</code> all work.</div>
      <div className="row nowrap">
        <input className="inp num grow" value={val} onChange={e => { setVal(e.target.value); setRes(null); }} onKeyDown={e => e.key === "Enter" && val.trim() && check()} placeholder="Your answer" inputMode="text" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        <button className="btn primary" onClick={check} disabled={!val.trim()}>Check</button>
      </div>
      {res ? <div className={"small " + (res.ok ? "pos" : "")} style={{ marginTop: 6, fontWeight: 600 }}>{isNaN(res.parsed) ? "Couldn't read that. Try a number, fraction or expression." : res.ok ? "Correct (" + fmtNum(res.parsed) + ")" : "Not quite: you entered " + fmtNum(res.parsed) + (ta.st.graded === "m" ? ". Recorded as missed." : "")}</div> : null}
    </div>
  );
}

/* after revealing a question with nothing to check, rate yourself (as in the trading app) */
function SelfRate({ ta }) {
  const g = ta.st.graded;
  return (
    <div className="tip-rate">
      <span className="small muted">{g ? "Recorded as " + GRADE_NAME[g] + "." : "How did it go?"}</span>
      {g ? null : ["c", "h", "m"].map(k => <button key={k} className={"btn sm tip-rate-" + k} onClick={() => ta.rate(k)}>{k === "c" ? "Solved it alone" : k === "h" ? "Needed hints" : "Missed it"}</button>)}
    </div>
  );
}

function answerLine(it) {
  if (it.type === "ex") return it.answer && it.answer.display ? it.answer.display : "";
  if (it.type === "error") return "line " + (it.bad + 1) + ": " + it.lines[it.bad];
  if (it.type === "gap") return it.blanks.map((b, i) => (it.blanks.length > 1 ? "(" + (i + 1) + ") " : "") + b.opts[b.ans]).join(";  ");
  return "";
}

/* the body of one drill: the task, hints, the step-by-step solution */
export function DrillBody({ it, onGraded }) {
  const { toast, P } = useApp();
  const [lockedAtOpen] = useState(() => drillLeft(P, it.id) > 0);
  if (lockedAtOpen) return <LockedDrill it={it} />;
  return <DrillLive it={it} onGraded={onGraded} />;
}
/* answered in the last two days: the question and its solution can be read, not answered again */
function LockedDrill({ it }) {
  const { P } = useApp();
  useNow();
  const [sol, setSol] = useState(false);
  const ms = drillLeft(P, it.id), a = P.att[it.id] || {};
  const S = it.sol || [], line = answerLine(it);
  return (
    <>
      <LockNote ms={ms} what={"All " + TRIES + " attempts used, last on " + (a.t ? new Date(a.t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "recently") + (a.g ? " · " + GRADE_NAME[a.g] : "")} />
      {it.q ? <Prob className="prob" text={it.q} /> : null}
      {S.length ? <div><button className="btn" onClick={() => setSol(!sol)}><Ic name="book" />{sol ? "Hide" : "Show"} Step-by-Step Solution</button></div> : null}
      {sol ? <div className="box sol">{line ? <div style={{ marginBottom: 8 }}><b>Answer: </b><Rt as="span" text={line} /></div> : null}<ol className="steps">{S.map((x, k) => <li key={k}><Rt text={x} /></li>)}</ol></div> : null}
    </>
  );
}
function DrillLive({ it, onGraded }) {
  const { toast, P } = useApp();
  const [tryNo] = useState(() => drillTry(P, it.id));
  const solve = useSolve();
  const ta = useAttempt(it, onGraded);
  const [hints, setHints] = useState(0);
  const [sol, setSol] = useState(false);
  /* a right answer after the solution was revealed, or after all three tries failed, stays Missed and is not
     marked Solved (26 Nov) */
  const onRight = () => {
    if (ta.st.graded === "m") { toast("Correct, but this attempt already counts as missed"); return; }
    if (solve(it.id, true) === false) toast("Correct — marked as solved");
  };
  const H = it.hints || [], S = it.sol || [];
  const line = answerLine(it);
  return (
    <>
      <div className="wb-try">Attempt {tryNo} of {TRIES}{tryNo === TRIES ? " · the drill locks for 2 days after this one" : ""}</div>
      {it.type === "order" ? <Order it={it} ta={ta} onRight={onRight} />
        : it.type === "error" ? <SpotError it={it} ta={ta} onRight={onRight} />
        : it.type === "gap" ? <Gap it={it} ta={ta} onRight={onRight} />
        : <><Prob className="prob" text={it.q} />{auto(it) ? <AnswerBox it={it} ta={ta} onRight={onRight} /> : null}</>}
      {H.length ? (
        <div className="col" style={{ gap: 8 }}>
          {H.slice(0, hints).map((h, k) => <div key={k} className="box hint"><b className="small">Hint {k + 1}</b><div><Rt text={h} /></div></div>)}
          {hints < H.length ? <div><button className="btn" onClick={() => { ta.hint(); setHints(hints + 1); }}><Ic name="bulb" />Show Hint {hints + 1} of {H.length}</button></div> : null}
        </div>
      ) : null}
      {S.length ? <div><button className="btn" onClick={() => { if (!sol) ta.reveal(); setSol(!sol); }}><Ic name="book" />{sol ? "Hide" : "Reveal"} Step-by-Step Solution</button></div> : null}
      {sol ? (
        <div className="box sol">
          {it.type === "order" ? <div style={{ marginBottom: 8 }}><b>The proof in order:</b></div>
            : line ? <div style={{ marginBottom: 8 }}><b>Answer: </b><Rt as="span" text={line} /></div> : null}
          <ol className="steps">{S.map((x, k) => <li key={k}><Rt text={x} /></li>)}</ol>
        </div>
      ) : null}
      {!auto(it) && sol ? <SelfRate ta={ta} /> : null}
    </>
  );
}

export function Badges({ id }) {
  const { P } = useApp();
  const a = P.att && P.att[id], r = P.rev && P.rev[id];
  return <>
    {a ? <span className={"chip tip-g tip-g-" + a.g} title={"Answered " + a.n + " time" + (a.n === 1 ? "" : "s")}>Last: {GRADE_NAME[a.g]}</span> : null}
    {r ? <span className={"chip tip-due" + (r.d <= today() ? " now" : "")}>{r.d <= today() ? "Review due" : "Review " + fmtDay(r.d)}</span> : null}
  </>;
}

function QHead({ it, extra }) {
  const { P, chName } = useApp();
  return (
    <div className="col" style={{ gap: 6 }}>
      <h3 style={{ margin: 0, fontSize: 18 }}><Rt as="span" text={it.title} /></h3>
      <div className="row" style={{ gap: 6 }}>
        <Diff d={it.diff} /><span className="chip acc">{typeLabel(it.type)}</span><span className="chip">{chName(it.ch)}</span>
        {extra}{!extra && P.solved && P.solved[it.id] ? <span className="chip solved">Solved</span> : null}{!extra ? <Badges id={it.id} /> : null}
      </div>
    </div>
  );
}

/* the question window opened from the list (the trading app's question dialog) */
export function DrillDialog({ it, onClose, onPrev, onNext }) {
  const { P } = useApp();
  const solve = useSolve();
  const solved = !!(P.solved && P.solved[it.id]);
  return (
    <Modal onClose={onClose} title={<QHead it={it} />}>
      <DrillBody key={it.id} it={it} />
      <div className="divider"></div>
      <div className="row wb-qfoot">
        <button className={"btn " + (solved ? "" : "okb")} onClick={() => solve(it.id, !solved)}><Ic name={solved ? "x" : "check"} />{solved ? "Mark as Unsolved" : "Mark as Solved"}</button>
        <span className="sp"></span>
        <button className="btn sm" disabled={!onPrev} onClick={onPrev}><Ic name="left" />Prev</button>
        <button className="btn sm" disabled={!onNext} onClick={onNext}>Next<Ic name="right" /></button>
      </div>
    </Modal>
  );
}

/* ---------- review and practice sessions (the trading app's Practice window) ---------- */
export function Practice({ cfg, onClose }) {
  const { mod } = useApp();
  const qs = useMemo(() => cfg.ids.map(id => mod.byId[id]).filter(Boolean), []);
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const results = useRef({});
  const [, force] = useState(0);
  if (!qs.length) return <Modal onClose={onClose} title={<h3 style={{ margin: 0 }}>{cfg.title}</h3>}><p className="muted">Nothing to practise here yet.</p></Modal>;
  if (done) {
    const ids = qs.map(q => q.id);
    const count = k => ids.filter(id => results.current[id] === k).length;
    return (
      <Modal onClose={onClose} title={<h3 style={{ margin: 0 }}>{cfg.title}: summary</h3>}>
        <div className="tip-sum3">
          {["c", "h", "m"].map(k => <div key={k} className={"tip-sumbox tip-g-" + k}><b>{count(k)}</b><span>{GRADE_NAME[k]}</span></div>)}
          <div className="tip-sumbox"><b>{ids.length - Object.keys(results.current).length}</b><span>Skipped</span></div>
        </div>
        <p className="small muted">Each drill allows 3 attempts, then locks for 2 days. Hinted and missed drills come back for review after that, then after 3 and 7 days once you get them clean.</p>
        <div className="row"><span className="sp"></span><button className="btn primary" onClick={onClose}>Done</button></div>
      </Modal>
    );
  }
  const q = qs[i];
  return (
    <Modal onClose={onClose} title={<QHead it={q} extra={<span className="chip">{cfg.title} · {i + 1} of {qs.length}</span>} />}>
      <DrillBody key={q.id} it={q} onGraded={g => { results.current[q.id] = g; force(x => x + 1); }} />
      <div className="divider"></div>
      <div className="row">
        <button className="btn sm" disabled={i === 0} onClick={() => setI(i - 1)}><Ic name="left" />Prev</button>
        <span className="sp"></span>
        {i < qs.length - 1 ? <button className="btn sm primary" onClick={() => setI(i + 1)}>Next<Ic name="right" /></button>
          : <button className="btn sm primary" onClick={() => setDone(true)}>Finish</button>}
      </div>
    </Modal>
  );
}

/* ---------- picking sets ---------- */
export function practiceIds(ids, P, n) {
  const att = P.att || {}, sv = P.solved || {};
  ids = ids.filter(id => !drillLeft(P, id));
  const rank = id => { const a = att[id]; return isDue(P, id) ? 0 : !a ? 1 : a.g === "m" ? 2 : a.g === "h" ? 3 : sv[id] ? 5 : 4; };
  return shuffle(ids, "p" + today() + ids.length).sort((a, b) => rank(a) - rank(b)).slice(0, n || 10);
}
export function dueIds(mod, P) {
  return mod.drills.filter(d => isDue(P, d.id)).sort((a, b) => P.rev[a.id].d - P.rev[b.id].d).map(d => d.id);
}
export function dailyIds(mod, P) {
  const seed = today();
  const due = dueIds(mod, P).slice(0, 5);
  const att = P.att || {};
  const missed = shuffle(mod.drills.filter(d => att[d.id] && att[d.id].g !== "c" && !due.includes(d.id) && !drillLeft(P, d.id)).map(d => d.id), "m" + seed).slice(0, 2);
  const taken = new Set([...due, ...missed]);
  const lessonsDone = new Set(mod.lessons.filter(l => (P.les || {})[l.id]).map(l => l.ch));
  const fresh = shuffle(mod.drills.filter(d => !att[d.id] && !taken.has(d.id)), "f" + seed)
    .sort((a, b) => (lessonsDone.has(b.ch) ? 1 : 0) - (lessonsDone.has(a.ch) ? 1 : 0));
  const out = [...due, ...missed];
  for (const d of fresh) { if (out.length >= 10) break; out.push(d.id); }
  if (out.length < 10) for (const d of shuffle(mod.drills, "r" + seed)) { if (out.length >= 10) break; if (!out.includes(d.id) && !drillLeft(P, d.id)) out.push(d.id); }
  return out;
}

/* ---------- Drills tab ---------- */
const PER = 20;
export function DrillsView() {
  const { mod, P, start, chName } = useApp();
  const [q, setQ] = useState("");
  const [diff, setDiff] = useState("All");
  const [st, setSt] = useState("All");
  const [type, setType] = useState("All");
  const [ch, setCh] = useState([]);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const sv = P.solved || {};
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return mod.drills.filter(d => {
      if (diff !== "All" && d.diff !== diff) return false;
      if (st === "Solved" && !sv[d.id]) return false;
      if (st === "Unsolved" && sv[d.id]) return false;
      if (st === "Due" && !isDue(P, d.id)) return false;
      if (type !== "All" && d.type !== type) return false;
      if (!inSel(ch, d.ch)) return false;
      if (s && !d.title.replace(/[$\\{}]/g, "").replace(/\s+/g, " ").toLowerCase().includes(s)) return false;
      return true;
    });
  }, [q, type, ch, st, diff, P]);
  useEffect(() => setPage(1), [q, type, ch, st, diff]);
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const shown = list.slice((page - 1) * PER, page * PER);
  const solvedN = mod.drills.filter(d => sv[d.id]).length;
  const due = dueIds(mod, P);
  const active = q || type !== "All" || ch.length > 0 || st !== "All" || diff !== "All";
  const reset = () => { setQ(""); setType("All"); setCh([]); setSt("All"); setDiff("All"); };
  const idx = open ? list.findIndex(d => d.id === open) : -1;
  const cur = open ? mod.byId[open] : null;
  return (
    <div className="view">
      <div className="sec-h"><h2>Drills</h2><span className="muted small mono">{solvedN} of {mod.drills.length} solved</span></div>
      <div className="row tip-qbar">
        <button className="btn" disabled={!due.length} onClick={() => start({ title: "Review", ids: due })}><Ic name="refresh" />Review</button>
      </div>
      <FilterBar q={q} onQ={setQ} placeholder="Search drills by title…" active={active} onReset={reset} noCount
        rows={[
          { label: "Difficulty", value: diff, onChange: setDiff, options: ["All", "Easy", "Medium", "Hard"] },
          { label: "Status", value: st, onChange: setSt, options: ["All", "Solved", "Unsolved", "Due"] },
          { label: "Type", value: type, onChange: setType, options: [{ value: "All", label: "All" }, ...TYPES.map(t => ({ value: t.id, label: t.label }))] },
          { label: "Topic", multi: true, value: ch, onChange: setCh, options: [{ value: "All", label: "All" }, ...mod.chapters.filter(c => mod.drills.some(d => d.ch === c.id)).map(c => ({ value: c.id, label: c.name }))] }
        ]} />
      <div className="card" style={{ padding: "8px 12px 12px" }}>
        <div className="row small muted" style={{ padding: "4px 6px 8px", borderBottom: "1px solid var(--line)" }}><span>{list.length} drill{list.length === 1 ? "" : "s"}</span><span className="sp mono">Page {page} of {pages}</span></div>
        <div className="qlist">
          {shown.map(d => (
            <button key={d.id} className="qrow" onClick={() => setOpen(d.id)}>
              <span className={"check" + (sv[d.id] ? " on" : "")}>{sv[d.id] ? <Ic name="check" size={14} /> : null}</span>
              <div className="grow">
                <div className="qt"><Rt as="span" text={d.title} /></div>
                <div className="meta"><Diff d={d.diff} /><span className="chip acc">{typeLabel(d.type)}</span><span className="chip">{chName(d.ch)}</span>{drillLeft(P, d.id) ? <span className="chip wb-lockchip">Locked · {fmtLeft(drillLeft(P, d.id))}</span> : null}</div>
              </div>
              <Ic name="right" />
            </button>
          ))}
          {!shown.length ? <p className="small muted" style={{ padding: "14px 6px", margin: 0 }}>No drills match these filters.</p> : null}
        </div>
        <Pager page={page} pages={pages} onPage={p => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
      </div>
      <p className="tiny muted" style={{ margin: 0 }}>Exercises and proofs at the level of the {mod.code} lecture notes and example sheets, written in our own words. Hinted and missed drills come back in Review.</p>
      {cur ? <DrillDialog it={cur} onClose={() => setOpen(null)}
        onPrev={idx > 0 ? () => setOpen(list[idx - 1].id) : null}
        onNext={idx >= 0 && idx < list.length - 1 ? () => setOpen(list[idx + 1].id) : null} /> : null}
    </div>
  );
}
