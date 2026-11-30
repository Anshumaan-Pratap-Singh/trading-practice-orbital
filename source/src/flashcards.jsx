/* Flashcards: every definition and theorem in the notes as a card that flips over.
   Setup and play screens use the trading app's trainer layout (settings panel, statistics panel, HUD and stage). */
import React, { useState, useEffect, useMemo, useRef } from "react";
import { Ic, Rt, useApp, inSel, RevMark, lsGet, lsSet, cardRecord, cardDue, cardNext, CARD_GRADE, Stage, Result, today, Bar } from "./core.jsx";

const WHICH = [{ v: "all", l: "All cards" }, { v: "due", l: "Due today" }, { v: "new", l: "Not seen yet" }, { v: "weak", l: "Again or Hard last time" }];
const GOOD = g => g === "c" || g === "e";

function pickDeck(mod, P, cfg) {
  const fc = P.fc || {};
  let cs = mod.cards.filter(c => inSel(cfg.chs, c.ch));
  if (cfg.which === "due") cs = cs.filter(c => cardDue(P, c.id));
  else if (cfg.which === "new") cs = cs.filter(c => !fc[c.id]);
  else if (cfg.which === "weak") cs = cs.filter(c => fc[c.id] && !GOOD(fc[c.id].g));
  if (cfg.shuffle !== false) { cs = cs.slice(); for (let i = cs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cs[i], cs[j]] = [cs[j], cs[i]]; } }
  return cs.map(c => c.id);
}

/* settings dropdown in the trainer's tile box, opening the same option list as the filter dropdowns */
function DropBox({ label, options, value, onChange, multi, allLbl }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const d = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const k = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", d); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", d); document.removeEventListener("keydown", k); };
  }, [open]);
  const sel = multi ? value || [] : value;
  const isOn = v => multi ? sel.includes(v) : sel === v;
  const lab = v => { const o = options.find(x => x.value === v); return o ? o.label : String(v); };
  const sum = multi ? (!sel.length ? allLbl || "All" : sel.length === 1 ? lab(sel[0]) : sel.length + " selected") : lab(sel);
  const pick = v => {
    if (!multi) { onChange(v); setOpen(false); return; }
    let next = sel.includes(v) ? sel.filter(x => x !== v) : options.map(o => o.value).filter(x => x === v || sel.includes(x));
    if (next.length === options.length) next = [];
    onChange(next);
  };
  return (
    <div className="tip-wide"><div className="tip-lbl">{label}</div>
      <div className="tip-tile edit tf-dd wb-ddw" ref={box}>
        <button type="button" className="tf-btn wb-ddb" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <span className="tf-sum">{sum}</span><span className="tf-car" aria-hidden="true">▾</span>
        </button>
        {open ? <div className="tf-pop" role="listbox" aria-multiselectable={!!multi} aria-label={label}>
          {multi ? <div className="tf-acts"><button type="button" className="link" onClick={() => onChange([])}>All</button>{sel.length ? <span className="muted small">{sel.length} selected</span> : null}</div> : null}
          {options.map(o => (
            <button type="button" role="option" aria-selected={isOn(o.value)} key={String(o.value)} className={"tf-opt" + (isOn(o.value) ? " on" : "")} onClick={() => pick(o.value)}>
              <span className={"tf-box" + (multi ? "" : " r")} aria-hidden="true">{isOn(o.value) ? <Ic name="check" /> : null}</span><span>{o.label}</span>
            </button>))}
        </div> : null}
      </div>
    </div>
  );
}

function Setup({ cfg, setCfg, onStart }) {
  const { mod, P, chName } = useApp();
  const fc = P.fc || {};
  const chs = mod.chapters.filter(c => mod.cards.some(x => x.ch === c.id));
  const n = useMemo(() => pickDeck(mod, P, { ...cfg, shuffle: false }).length, [cfg, P]);
  useEffect(() => {
    const h = e => { if (e.key === "Enter" && n && !(e.target && /input|textarea|select/i.test(e.target.tagName))) { e.preventDefault(); onStart(); } };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [n, cfg]);
  const seen = mod.cards.filter(c => fc[c.id]).length, known = mod.cards.filter(c => fc[c.id] && GOOD(fc[c.id].g)).length;
  const due = mod.cards.filter(c => cardDue(P, c.id)).length;
  const sessions = (P.fcs || []).length;
  return (
    <div className="view game-view setup-view tip-setup">
      <div className="row tm-titlebar"><h2 className="tm-gname">Flashcards</h2></div>
      <div className="tip-grid">
        <section className="card tip-panel">
          <h3 className="tip-h">Settings</h3>
          <p className="lead">Every definition, lemma and theorem in the notes, in the wording to learn. Read the front, say the statement out loud, flip the card, then rate yourself. Cards you rate Again come back tomorrow; Good and Easy ones come back later and later.</p>
          <DropBox label="Topics" multi value={cfg.chs} onChange={v => setCfg(c => ({ ...c, chs: v }))} options={chs.map(c => ({ value: c.id, label: c.name }))} allLbl="All topics" />
          <DropBox label="Cards" value={cfg.which} onChange={v => setCfg(c => ({ ...c, which: v }))} options={WHICH.map(o => ({ value: o.v, label: o.l }))} />
          <div className="tip-tiles">
            <div className="tip-tile"><span>In this deck</span><b>{n} card{n === 1 ? "" : "s"}</b></div>
            <div className="tip-tile"><span>Topics</span><b>{cfg.chs.length ? cfg.chs.length + " of " + chs.length : "All " + chs.length}</b></div>
          </div>
          <p className="note">Tap the card or press Space to flip. Rate with 1–4 or the buttons.</p>
          <button className="start tip-go" disabled={!n} onClick={onStart}>Start Flashcards</button>
          <span className="hint tip-enter">or press <kbd>Enter</kbd></span>
        </section>
        <div className="tip-side">
          <section className="card tip-panel">
            <h3 className="tip-h">Statistics</h3>
            <div className="tip-stats">
              <div className="tip-stat"><span>Known</span><b>{known}<small className="muted"> of {mod.cards.length}</small></b></div>
              <div className="tip-stat"><span>Due today</span><b>{due}</b></div>
              <div className="tip-stat"><span>Sessions</span><b>{sessions}</b></div>
            </div>
            <div className="tip-cbox">
              <div className="tip-ch"><h4>By topic</h4><span>rated Good or Easy last time</span></div>
              <div className="fc-topics">{chs.map(c => {
                const cs = mod.cards.filter(x => x.ch === c.id), k = cs.filter(x => fc[x.id] && GOOD(fc[x.id].g)).length;
                return <div key={c.id} className="fc-trow"><span>{c.name}</span><Bar v={cs.length ? k / cs.length : 0} /><b>{k} of {cs.length}</b></div>;
              })}</div>
            </div>
            <div className="small muted">{seen ? seen + " of " + mod.cards.length + " cards seen at least once." : "Nothing studied yet."}</div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Play({ ids, onDone, onBack, onRestart }) {
  const { mod, P, update, chName } = useApp();
  const cards = useMemo(() => ids.map(id => mod.cards.find(c => c.id === id)).filter(Boolean), []);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [res, setRes] = useState([]);   // grade per card index
  const [anim, setAnim] = useState("in");
  const busy = useRef(false);
  const c = cards[i];
  const rate = g => {
    if (!flip || busy.current) return;
    busy.current = true;
    update(Q => cardRecord(Q, c.id, g));
    const nr = [...res]; nr[i] = g; setRes(nr);
    setAnim("out-" + (GOOD(g) ? "r" : "l"));
    setTimeout(() => {
      busy.current = false;
      if (i + 1 >= cards.length) { onDone(nr, cards); return; }
      setFlip(false); setI(i + 1); setAnim("in");
    }, 260);
  };
  useEffect(() => {
    const h = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlip(f => !f); }
      else if (flip && "1234".includes(e.key)) { e.preventDefault(); rate(["m", "h", "c", "e"][+e.key - 1]); }
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  });
  if (!c) return null;
  const iv = cardNext(P, c.id);
  const known = res.filter(GOOD).length, again = res.filter(g => g === "m").length;
  return (
    <div className="view game-view playing-view tip-play">
      <div className="hud">
        <div className="hud-l"><button className="ghost sm" onClick={onBack}><Ic name="left" />Settings</button><span className="tag">Flashcards</span><span className="tag dim">{cards.length} cards</span></div>
        <div className="tm-clock clock"></div>
        <div className="hud-r"><button className="link" onClick={onRestart}><Ic name="refresh" />Restart</button></div>
      </div>
      <Stage cls="fc-stage" title="Flashcards" sub={"Card " + (i + 1) + " of " + cards.length}
        stats={[{ label: "Known", value: known, pop: true }, { label: "Again", value: again, pop: true }]}
        total={cards.length} results={res.map(g => g == null ? null : GOOD(g) ? true : g === "m" ? false : "skip")} at={i}>
        <div className="fc-wrap">
          <div className="fc-deck">
            <button type="button" key={c.id} className={"fc-card " + anim + (flip ? " flipped" : "")} onClick={() => setFlip(f => !f)} aria-label={flip ? "Show the front" : "Show the answer"}>
              <div className="fc-inner">
                <div className="fc-face fc-front">
                  <div className="fc-top"><span className="fc-kind">{c.kind}</span><span className="fc-ch">{chName(c.ch)}{c.ref ? " · " + c.ref : ""}</span></div>
                  <div className="fc-mid"><Rt className="fc-name" text={c.name} />{c.front ? <Rt className="fc-ask" text={c.front} /> : null}</div>
                  <div className="fc-foot"><Ic name="refresh" size={13} />Tap to flip</div>
                </div>
                <div className="fc-face fc-back">
                  <div className="fc-top"><span className="fc-kind">{c.kind}</span><span className="fc-ch"><Rt as="span" text={c.name} /></span></div>
                  <div className="fc-mid"><Rt className="fc-ans" text={c.back} /></div>
                  {c.note ? <div className="fc-note"><Rt text={c.note} /></div> : <div className="fc-foot"><Ic name="refresh" size={13} />Tap to flip back</div>}
                </div>
              </div>
            </button>
          </div>
          <div className={"fc-rate" + (flip ? " on" : "")} aria-hidden={!flip}>
            {[["m", "wb-r-m"], ["h", "wb-r-h"], ["c", "wb-r-c"], ["e", "wb-r-e"]].map(([g, cl], k) => (
              <button key={g} type="button" className={"btn " + cl} disabled={!flip} onClick={() => rate(g)}><kbd>{k + 1}</kbd>{CARD_GRADE[g]}<em>{iv[g]}</em></button>
            ))}
          </div>
          <div className="mt-help"><span><kbd>Space</kbd> flip</span><span><kbd>1</kbd>–<kbd>4</kbd> rate</span></div>
        </div>
      </Stage>
    </div>
  );
}

function Done({ res, cards, onAgain, onBack, onWeak }) {
  const known = res.filter(GOOD).length, n = cards.length;
  const cnt = g => res.filter(x => x === g).length;
  const weak = cards.filter((c, i) => !GOOD(res[i]));
  return (
    <div className="view game-view playing-view tip-play">
      <div className="hud"><div className="hud-l"><button className="ghost sm" onClick={onBack}><Ic name="left" />Settings</button><span className="tag">Flashcards</span></div></div>
      <div className="oa-stage">
        <Result headline={known + " of " + n + " known"} sub={known === n ? "Every card rated Good or Easy." : weak.length + " card" + (weak.length === 1 ? "" : "s") + " to look at again. They come back first in Due today."}
          ring={n ? known / n : 0}
          action={<div className="row nowrap" style={{ gap: 8 }}>{weak.length ? <button className="btn" onClick={() => onWeak(weak.map(c => c.id))}>Redo {weak.length} weak</button> : null}<button className="start" onClick={onAgain}>Study again</button></div>}
          metrics={[{ label: "Again", value: cnt("m"), tone: cnt("m") ? "bad" : "" }, { label: "Hard", value: cnt("h") }, { label: "Good", value: cnt("c"), tone: "ok" }, { label: "Easy", value: cnt("e"), tone: "ok" }]}>
          <div className="oa-review">
            <div className="oa-sub">Review</div>
            {cards.map((c, i) => (
              <details key={c.id} className={"oa-rev " + (GOOD(res[i]) ? "ok" : res[i] === "m" ? "bad" : "")}>
                <summary><RevMark k={GOOD(res[i]) ? "ok" : res[i] === "m" ? "bad" : ""} /><span className="oa-rev-q"><Rt as="span" text={c.name} /></span><span className="oa-rev-a">{CARD_GRADE[res[i]] || ""}</span></summary>
                <div className="oa-rev-x"><Rt text={c.back} /></div>
              </details>
            ))}
          </div>
        </Result>
      </div>
    </div>
  );
}

export function FlashcardsView() {
  const { mod, P, update } = useApp();
  const chs = mod.chapters.filter(c => mod.cards.some(x => x.ch === c.id)).map(c => c.id);
  const [cfg, setCfg0] = useState(() => {
    const s = lsGet("fc-setup-" + mod.id) || {};
    const sel = Array.isArray(s.chs) ? s.chs.filter(x => chs.includes(x)) : [];
    return { chs: sel.length === chs.length ? [] : sel, which: s.which || "all" };
  });
  const setCfg = f => setCfg0(c => { const n = typeof f === "function" ? f(c) : f; lsSet("fc-setup-" + mod.id, n); return n; });
  const [run, setRun] = useState(null);   // { key, ids } while playing, { res, cards } when done
  const begin = ids => { setRun({ key: Date.now(), ids }); window.scrollTo({ top: 0 }); };
  if (!mod.cards.length) return <div className="view"><div className="card"><p className="muted" style={{ margin: 0 }}>No flashcards in this module yet.</p></div></div>;
  if (run && run.done) return <Done res={run.res} cards={run.cards} onBack={() => setRun(null)} onAgain={() => begin(pickDeck(mod, P, cfg))} onWeak={ids => begin(ids)} />;
  if (run) return <Play key={run.key} ids={run.ids} onBack={() => setRun(null)} onRestart={() => begin(run.ids)}
    onDone={(res, cards) => { update(Q => { Q.fcs = [...(Q.fcs || []), { t: Date.now(), n: cards.length, k: res.filter(GOOD).length }].slice(-200); }); setRun({ done: true, res, cards }); window.scrollTo({ top: 0 }); }} />;
  return <Setup cfg={cfg} setCfg={setCfg} onStart={() => { const ids = pickDeck(mod, P, cfg); if (ids.length) begin(ids); }} />;
}
