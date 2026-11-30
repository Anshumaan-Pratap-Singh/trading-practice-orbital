/* Dashboard: same layout as the trading app's (hero stats, two action rows, weakest areas). */
import React, { useState } from "react";
import { Ic, Rt, useApp, SCORE, today, fmtDay, Bar, lsGet, lsSet, cardDue, dailyLeft, dayOf, useNow } from "./core.jsx";
import { dueIds, dailyIds, practiceIds } from "./drills.jsx";
import { paperScore } from "./exams.jsx";
import { lessonDone } from "./lessons.jsx";

const COLS = ["var(--tip-c1)", "var(--tip-c2)", "var(--tip-c3)", "var(--tip-c4)", "var(--tip-c5)", "var(--tip-c6)"];
const MIN_N = 3;

function streak(days) {
  const s = new Set(days || []);
  let d = today();
  if (!s.has(d)) d -= 1;
  let n = 0;
  while (s.has(d)) { n++; d--; }
  return n;
}

/* every answered item with a 0..1 score: drills (latest attempt) and marked exam parts */
function answered(mod, P, E) {
  const out = [];
  const att = P.att || {};
  for (const d of mod.drills) { const a = att[d.id]; if (a) out.push({ ch: d.ch, skills: d.skills || [], v: SCORE[a.g] }); }
  for (const p of mod.papers) {
    const rec = E.papers[p.id]; if (!rec || !rec.done || !rec.done.length) continue;
    const last = rec.done[rec.done.length - 1];
    for (const q of p.qs) for (const x of q.parts) {
      const r = last.parts && last.parts[x.id]; if (!r || r.s == null) continue;
      const v = r.s / x.marks;
      out.push({ ch: x.ch, skills: [...new Set([...(x.skills || []), ...(r.weak || [])])], v: (r.weak || []).length ? Math.min(v, 0.5) : v });
    }
  }
  return out;
}

export function Dashboard() {
  const { mod, P, E, W, update, start, go, chName } = useApp();
  useNow(60000); /* re-render so the Daily set and the week strip roll over at midnight (26 Nov) */
  const [hid, setHid] = useState(() => { const x = lsGet("dash-hidden-" + mod.id); return Array.isArray(x) ? x : []; });
  const tog = id => setHid(h => { const n = h.includes(id) ? h.filter(x => x !== id) : [...h, id]; lsSet("dash-hidden-" + mod.id, n); return n; });
  const att = P.att || {}, sv = P.solved || {};
  const groups = mod.chapters.map((c, i) => {
    const ds = mod.drills.filter(d => d.ch === c.id);
    return { id: c.id, name: c.name, col: COLS[i % COLS.length], n: ds.length, s: ds.filter(d => sv[d.id]).length };
  }).filter(g => g.n > 0);
  const on = groups.filter(g => !hid.includes(g.id));
  const r = on.reduce((x, g) => x + g.n, 0), s = on.reduce((x, g) => x + g.s, 0);
  const SZ = 66, SW = 7, RR = (SZ - SW) / 2, CC = 2 * Math.PI * RR;
  const segs = on.filter(g => g.s > 0), GAP = segs.length > 1 ? 2 : 0;
  let pos = 0;
  const arcs = segs.map(g => { const len = r ? CC * g.s / r : 0, st = pos; pos += len; return <circle key={g.id} cx={SZ / 2} cy={SZ / 2} r={RR} fill="none" strokeWidth={SW} stroke={g.col} strokeDasharray={Math.max(len - GAP, 0.01) + " " + CC} strokeDashoffset={-st} transform={"rotate(-90 " + SZ / 2 + " " + SZ / 2 + ")"} className="tip-arc"><title>{g.name + ": " + g.s + " of " + g.n}</title></circle>; });
  const les = P.les || {};
  const lessonsDone = mod.lessons.filter(l => lessonDone(l, P)).length;
  const attempts = mod.papers.map(p => { const rec = E.papers[p.id]; const d = rec && rec.done && rec.done[rec.done.length - 1]; return d ? { p, d } : null; }).filter(Boolean).sort((a, b) => (a.d.ts || 0) - (b.d.ts || 0));
  const ready = attempts.length ? Math.round(100 * attempts.reduce((a, x) => a + (x.d.m ? x.d.s / x.d.m : 0), 0) / attempts.length) : null;
  const cardsDue = mod.cards.filter(c => cardDue(P, c.id)).length;
  const cardsNew = mod.cards.filter(c => !(P.fc || {})[c.id]).length;
  const st = streak(W.days);
  const due = dueIds(mod, P);
  const nextDue = Object.values(P.rev || {}).map(x => x.d).filter(d => d > today()).sort((a, b) => a - b)[0];
  const toRetry = mod.drills.filter(d => att[d.id] && att[d.id].g !== "c").length, notTried = mod.drills.filter(d => !att[d.id]).length;
  /* fixed Monday-to-Sunday week (24 Nov); day 0 of the count was a Thursday, so (d + 3) % 7 is days since Monday */
  const wk = Array.from({ length: 7 }, (_, i) => today() - (today() + 3) % 7 + i);
  const days = new Set(P.days || []);
  /* today's Daily set is fixed when first started, so answering drills doesn't reshuffle it (25 Nov) */
  const left = dailyLeft(P), setIds = left == null ? [] : P.daily.ids;
  const startDaily = () => {
    let ids = setIds;
    if (left == null) { ids = dailyIds(mod, P); update(Q => { Q.daily = { d: today(), ids }; }); }
    /* continue with the drills not answered yet today; reopening an answered one would start a second attempt (26 Nov) */
    if (left != null) ids = ids.filter(id => !(P.att && P.att[id] && dayOf(P.att[id].t) === today()));
    start({ title: "Daily set", ids });
  };
  const A = answered(mod, P, E);
  const area = (pred) => { const xs = A.filter(pred); return { answered: xs.length, score: xs.length ? xs.reduce((a, x) => a + x.v, 0) / xs.length : null }; };
  const chRows = mod.chapters.map(c => ({ id: c.id, name: c.name, ...area(x => x.ch === c.id) })).filter(x => x.answered >= MIN_N).sort((a, b) => a.score - b.score).slice(0, 3);
  const skRows = Object.entries(mod.skills).map(([k, v]) => ({ id: k, name: v.name, lesson: v.lesson, ...area(x => x.skills.includes(k)) })).filter(x => x.answered >= MIN_N).sort((a, b) => a.score - b.score || b.answered - a.answered).slice(0, 4);
  const lastAtt = [...attempts].sort((a, b) => b.d.ts - a.d.ts)[0];
  return (
    <div className="view">
      <div className="card hero">
        <div className="grid4">
          <div className="stat">
            <div className="tip-ring" style={{ position: "relative", width: SZ, height: SZ, flex: "0 0 auto" }}>
              <svg width={SZ} height={SZ} role="img" aria-label="Drills solved by topic"><circle cx={SZ / 2} cy={SZ / 2} r={RR} fill="none" strokeWidth={SW} stroke="var(--empty)" />{arcs}</svg>
              <div className="wb-ring-n">{r ? Math.round(100 * s / r) : 0}%</div>
            </div>
            <div><div className="stat-lbl">Drills solved</div><div className="stat-big">{s}<span className="muted" style={{ fontSize: 16 }}> of {r}</span></div></div>
          </div>
          <div className="stat">
            <span className="gicon" style={{ width: 44, height: 44, background: "var(--accent-soft)", color: "var(--accent)" }}><Ic name="book" size={22} /></span>
            <div><div className="stat-lbl">Lessons done</div><div className="stat-big">{lessonsDone}<span className="muted" style={{ fontSize: 16 }}> of {mod.lessons.length}</span></div><div className="small muted">every part green</div></div>
          </div>
          <div className="stat">
            <span className="gicon" style={{ width: 44, height: 44, background: "var(--ok-soft)", color: "var(--ok)" }}><Ic name="target" size={22} /></span>
            <div><div className="stat-lbl">Exam readiness</div><div className="stat-big">{ready == null ? "—" : ready + "%"}</div><div className="small muted">{attempts.length ? "latest attempt on " + attempts.length + " paper" + (attempts.length === 1 ? "" : "s") : "sit a timed paper to start"}</div></div>
          </div>
          <div className="stat">
            <span className="gicon streak-ic" style={{ width: 44, height: 44, background: "var(--warn-soft)", color: "var(--warn)" }}><Ic name="flame" size={22} /></span>
            <div><div className="stat-lbl">Study streak</div><div className="stat-big">{st}<span className="muted" style={{ fontSize: 16 }}> day{st === 1 ? "" : "s"}</span></div><div className="small muted">{(W.days || []).length} active day{(W.days || []).length === 1 ? "" : "s"} · both modules</div></div>
          </div>
        </div>
        <div className="tip-key" role="group" aria-label="Topics shown in Drills solved">
          {groups.map(g => { const off = hid.includes(g.id); return (
            <button key={g.id} className={"tip-key-i" + (off ? " off" : "")} aria-pressed={!off} title={off ? "Add back to Drills solved" : "Leave out of Drills solved"} onClick={() => tog(g.id)}>
              <i style={{ background: g.col }}></i><span>{g.name}</span><b>{g.s} of {g.n}</b>
            </button>); })}
        </div>
      </div>

      <div className="grid2 tip-dash2 rd-dash">
        <div className="rd-lcol">
          <div className="card tip-act rd-daily">
            <div className="tip-act-h"><span className="gicon" style={{ background: "var(--warn-soft)", color: "var(--warn)" }}><Ic name="flame" /></span>
              <div><b>Daily set</b><div className="small muted">{left == null ? "10 drills: " + due.length + " due, " + toRetry + " to retry, " + notTried + " not tried yet" : left === 0 ? "Done for today · come back tomorrow for a new set" : (setIds.length - left) + " of " + setIds.length + " answered today · finish all to tick today"}</div></div></div>
            <div className="rd-week" aria-label="Study days, last 7 days">{wk.map(d => (
              <span key={d} className={"rd-day" + (days.has(d) ? " on" : "") + (d === today() ? " today" : "") + (d > today() ? " future" : "")} title={fmtDay(d)}><i>{days.has(d) ? <Ic name="check" size={16} /> : null}</i><em>{fmtDay(d).slice(0, 1)}</em></span>
            ))}</div>
            {left === 0 ? null : <div><button className="btn primary" onClick={startDaily}>{left == null ? "Start today's set" : "Continue today's set"}</button></div>}
          </div>
          <div className="card tip-act">
            <div className="tip-act-h"><span className="gicon"><Ic name="refresh" /></span>
              <div><b>Review queue</b><div className="small muted">{due.length ? due.length + " drill" + (due.length === 1 ? "" : "s") + " due today" : nextDue ? "Nothing due · next on " + fmtDay(nextDue) : "Hinted and missed drills come back here"}</div></div></div>
            <button className="btn primary" disabled={!due.length} onClick={() => start({ title: "Review", ids: due })}>Start review</button>
          </div>
        </div>
        <div className="card rd-dcard">
          <div className="row"><b>Topic readiness</b><span className="sp"></span><button className="link" onClick={() => go("lessons")}>Lessons<Ic name="right" /></button></div>
          {mod.chapters.map(c => {
            const ds = mod.drills.filter(d => d.ch === c.id);
            if (!ds.length) return null;
            const v = ds.reduce((a, d) => a + (att[d.id] ? SCORE[att[d.id].g] : 0), 0) / ds.length;
            const ls = mod.lessons.filter(l => l.ch === c.id);
            const ld = ls.filter(l => lessonDone(l, P)).length;
            const pct = Math.round(100 * v), cls = pct >= 70 ? "hi" : pct >= 35 ? "mid" : "";
            return (
              <button key={c.id} type="button" className="rd-row sm" title={ld + " of " + ls.length + " lessons done · " + ds.filter(d => att[d.id]).length + " of " + ds.length + " drills tried"} onClick={() => start({ title: c.name, ids: practiceIds(ds.map(d => d.id), P) })}>
                <span className="rd-name"><b>{c.name}</b></span>
                <div className={"tip-wbar rd-bar " + cls}><i style={{ width: pct + "%" }}></i></div>
                <span className={"rd-num " + cls}>{pct}</span>
              </button>
            );
          })}
          <div className="small muted">Clean answers count 1, hinted ½, missed or untried 0 · tap a topic to practise it</div>
        </div>
      </div>

      <div className="grid2 tip-dash2">
        <div className="card tip-act">
          <div className="tip-act-h"><span className="gicon"><Ic name="cards" /></span>
            <div><b>Flashcards</b><div className="small muted">{cardsDue ? cardsDue + " card" + (cardsDue === 1 ? "" : "s") + " due today" : cardsNew === mod.cards.length ? mod.cards.length + " definitions and theorems to learn" : cardsNew + " not seen yet · nothing due"}</div></div></div>
          <button className="btn primary" onClick={() => go("flashcards")}>Study cards</button>
        </div>
        <div className="card tip-act">
          <div className="tip-act-h"><span className="gicon"><Ic name="clock" /></span>
            <div><b>Exams</b><div className="small muted">{attempts.length ? attempts.length + " of " + mod.papers.length + " sat · latest " + Math.round(100 * attempts[attempts.length - 1].d.s / Math.max(1, attempts[attempts.length - 1].d.m)) + "%" : mod.papers.length + " timed exams: past, practice and topic"}</div></div></div>
          <button className="btn primary" onClick={() => go("exams")}>Open exams</button>
        </div>
      </div>

      <div className="card tip-weakcard">
        <div className="row"><h3 className="tip-h" style={{ margin: 0 }}>Weakest areas</h3><span className="sp"></span><span className="small muted">{A.length} answered</span></div>
        <p className="small muted" style={{ margin: "4px 0 12px" }}>Score: clean answers count 1, hinted ½, missed 0, using your latest attempt at each drill; exam parts count their share of the marks. An area needs {MIN_N}+ answers to be ranked.</p>
        <div className="grid2">
          <div className="tip-weak"><div className="tip-lbl">By topic</div>
            {chRows.length ? chRows.map(x => (
              <div key={x.id} className="tip-weak-r">
                <div className="tip-weak-t"><b>{x.name}</b><span className="small muted">{Math.round(100 * x.score)}% · {x.answered} answered</span></div>
                <Bar v={x.score} />
                <div className="row nowrap" style={{ gap: 6 }}><button className="btn sm" onClick={() => start({ title: x.name, ids: practiceIds(mod.drills.filter(d => d.ch === x.id).map(d => d.id), P) })}>Practise</button></div>
              </div>)) : <p className="small muted" style={{ margin: 0 }}>Answer a few drills to see this.</p>}
          </div>
          <div className="tip-weak"><div className="tip-lbl">By skill</div>
            {skRows.length ? skRows.map(x => (
              <div key={x.id} className="tip-weak-r">
                <div className="tip-weak-t"><b>{x.name}</b><span className="small muted">{Math.round(100 * x.score)}% · {x.answered} answered</span></div>
                <Bar v={x.score} />
                <div className="row nowrap" style={{ gap: 6 }}>
                  {x.lesson ? <button className="btn sm ghost" onClick={() => go("lessons", x.lesson)}>Lesson</button> : null}
                  <button className="btn sm" onClick={() => start({ title: x.name, ids: practiceIds(mod.drills.filter(d => (d.skills || []).includes(x.id)).map(d => d.id), P) })}>Practise</button>
                </div>
              </div>)) : <p className="small muted" style={{ margin: 0 }}>Skills are tagged on every drill and exam part, so they fill in as you go.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
