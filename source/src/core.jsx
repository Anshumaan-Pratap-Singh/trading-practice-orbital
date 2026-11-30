/* Maths Workbook: shared pieces (icons, maths text, storage and sync, scheduling, small UI parts).
   Visual language copied from Trading Interview Practice: same CSS files, same class names. */
import { cloudConn } from "./cloud.jsx";
import { mergeDoc } from "./merge.js";
import React, { useState, useEffect, useRef, useLayoutEffect, useMemo, createContext, useContext } from "react";
import katex from "katex";
import ICONS from "./icons.json";

/* ---------- icons ---------- */
/* review row marker: centred icon, not a text glyph, so it sits in the middle of its circle */
export function RevMark({ k }) {
  return <span className="oa-rev-m wb-revm">{k === "ok" ? <Ic name="check" size={12} /> : k === "bad" ? <Ic name="x" size={12} /> : <i />}</span>;
}
export function Ic({ name, size, style, className }) {
  const parts = ICONS[name] || [];
  return (
    <svg viewBox="0 0 24 24" width={size || 16} height={size || 16} fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" style={style} className={className} aria-hidden="true">
      {parts.map(([t, a], i) => React.createElement(t, { key: i, ...a }))}
    </svg>
  );
}

/* ---------- maths text: $inline$, $$display$$, **bold**, *italic*, `code`, line breaks ---------- */
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const kc = new Map();
/* prerequisite links (24 Nov): references such as "Lemma 2.4" or "LUB axiom" in text outside maths become
   links when the module has a box for them; refs.jsx builds the table and RefPop shows the preview */
let REFS = null, REF_RE = null;
export const refKey = (kind, num) => (kind.replace(/s$/, "").replace(/^Prop\.?$/, "Proposition") + " " + num).toLowerCase();
export function setRefs(table, names) {
  REFS = table; kc.clear();
  names = Object.fromEntries(Object.entries(names).map(([k, v]) => [esc(k), v])); /* match the escaped text (Bernoulli's → Bernoulli&#39;s) */
  const nm = Object.keys(names).sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  REF_RE = new RegExp("\\b(?:(Lemmas?|Definitions?|Propositions?|Prop\\.|Theorems?|Corollary|Remark|Axioms?)\\s+(\\d+\\.\\d+)" + (nm.length ? "|(" + nm.join("|") + ")" : "") + ")", "g");
  REFS.__names = names;
}
let NOLINK = true, SKIP = null;
const linkRefs = h => !REF_RE || NOLINK ? h : h.replace(REF_RE, (m, kind, num, name) => {
  const key = name ? REFS.__names[name] : refKey(kind, num);
  return key && REFS[key] && !(SKIP && REFS[key].p === SKIP) ? '<a class="xl" role="button" tabindex="0" data-ref="' + key + '">' + m + "</a>" : m;
});
/* same rules as the trading app: inline maths is set in display style and a/b becomes a stacked fraction */
const FR_ATOM = String.raw`(?:\\sqrt\d+|\\[a-zA-Z]+(?:\{[^{}]*\})?(?:\((?:[^()]|\([^()]*\))*\)|\[[^\[\]]*\])?|\|[^|$]+\||\((?:[^()]|\([^()]*\))*\)|[a-zA-Z](?:\((?:[^()]|\([^()]*\))*\))?)`;
const FR_OP = String.raw`((?:\d+(?:\.\d+)?(?:[a-zA-Z]|\\(?:varepsilon|epsilon|delta|eta|alpha|beta|gamma|lambda|mu|pi|sqrt\{[^{}]*\}|sqrt\d+)(?![a-zA-Z]))?|` + FR_ATOM + String.raw`)(?:[\^_](?:\{(?:[^{}]|\{[^{}]*\})*\}|\\[a-zA-Z]+|[a-zA-Z0-9]))*!?)`;
/* an operand is a number, a letter, a command (\varepsilon, \sqrt{n}), an absolute value or a bracket, optionally after a number (2\varepsilon, 5c)
   and with any powers, indices and a factorial (n^2, a_n, 2^{n-1}, (n-1)!); it may follow a relation or operator command
   (\le1/N, \sum1/n). A bracket that is a whole operand loses its brackets once stacked. */
const FR_PRE = String.raw`(^|[^\\\w}^_!)]|\\(?:le|ge|leq|geq|lt|gt|to|sum|Rightarrow|Leftarrow|iff|implies|mapsto|in|sim|ne|neq|cdot|times|pm|mp|quad|qquad|approx|min|max|lfloor|lceil|left[(|.\[])(?![a-zA-Z]))`;
const FR_RE = new RegExp(FR_PRE + FR_OP + String.raw`\s*\/\s*` + FR_OP + String.raw`(?![\w{^_!(])`, "g");
const frBare = o => /^\((?:[^()]|\([^()]*\))*\)$/.test(o) ? o.slice(1, -1) : o;
const frPass = (e, f) => e.replace(FR_RE, (m, p, a, b) => p + f + "{" + frBare(a) + "}{" + frBare(b) + "}");
const fracOne = (e, f) => frPass(frPass(e.replace(/\\[td]?frac(?![a-zA-Z])/g, f), f), f);
/* every a/b and \frac is stacked: display size in the line, script size inside superscripts and subscripts */
/* brackets around a fraction grow to fit it (27 Nov): ( ... ) and [ ... ] holding a fraction become \left( ... \right) */
const frSize = e => { const C = { "(": ")", "[": "]" }; const rec = s => { let o = "", i = 0; while (i < s.length) { const c = s[i]; if (C[c] && s[i - 1] !== "\\" && !/\\(?:left|right|[bB]ig+[lr]?)\s*$/.test(o)) { let d = 1, j = i + 1; while (j < s.length && d) { if (s[j] === c && s[j - 1] !== "\\") d++; else if (s[j] === C[c] && s[j - 1] !== "\\") d--; j++; } if (!d) { const n = rec(s.slice(i + 1, j - 1)); o += /\\[dt]?frac(?![a-zA-Z])/.test(n) ? "\\left" + c + n + "\\right" + C[c] : c + n + C[c]; i = j; continue; } } o += c; i++; } return o; }; return rec(e); };
const fracTex = e => frSize(fracOne(String(e).replace(/[\^_]\{(?:[^{}]|\{[^{}]*\})*\}/g, g => g.slice(0, 2) + fracOne(g.slice(2, -1), "\\FRSCRIPT") + "}"), "\\dfrac").replace(/\\FRSCRIPT/g, "\\frac"));
/* the wrapping copy keeps each bracketed group whole, so lines break after = or a top-level + rather than inside (a-b) */
function atomParens(e) {
  let out = "", i = 0;
  while (i < e.length) {
    const m = /^(\\left|\\bigl|\\Bigl|\\big|\\Big|\\biggl|\\bigg)?\(/.exec(e.slice(i));
    if (m) {
      let j = i + m[0].length, d = 1;
      while (j < e.length && d) { if (e[j] === "(") d++; else if (e[j] === ")") d--; j++; }
      if (!d) { out += "{" + e.slice(i, j) + "}"; i = j; continue; }
    }
    out += e[i]; i++;
  }
  return out;
}
function tex(src, display) {
  const k = (display ? "D" : "I") + src;
  let h = kc.get(k);
  if (h == null) {
    let e = fracTex(src);
    /* inline lists of pairs, such as {(0,1),(1,2),...}, may break between pairs on a narrow screen (26 Nov) */
    if (!display) e = "\\displaystyle " + e.replace(/\),\s*(?=\()/g, "),\\allowbreak ");
    try { h = katex.renderToString(e, { displayMode: display, throwOnError: false, strict: "ignore", trust: false, output: "html" }); }
    catch (x) { h = esc(src); }
    /* a displayed formula also carries a line-breaking copy (inline mode breaks after = and +), used when it is
       wider than its column, so it wraps at full size instead of shrinking (24 Nov) */
    if (display) { let w; try { w = katex.renderToString("\\displaystyle " + atomParens(fracTex(src)), { displayMode: false, throwOnError: false, strict: "ignore", trust: false, output: "html" }); } catch (x) { w = esc(src); }
      h = '<span class="wb-dm"><span class="wb-dm-d">' + h + '</span><span class="wb-dm-w">' + w + "</span></span>"; }
    kc.set(k, h);
  }
  return h;
}
function fmt(s) {
  return linkRefs(esc(s))
    .replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, '<code class="ic">$1</code>')
    .replace(/\n/g, "<br>");
}
export function rtHtml(src) {
  src = String(src == null ? "" : src).replace(/\s*\n\s*(?=\$\$)/g, " ").replace(/(\$\$[\s\S]+?\$\$)\s*\n\s*/g, "$1");
  /* bold that contains maths (27 Nov): mark it before the text is split at the formulas, so the ** pair never
     ends up in two different text pieces (it showed as raw asterisks) */
  if (src.indexOf("**") >= 0 && src.indexOf("$") >= 0) {
    const parts = src.split("**");
    if (parts.length % 2) src = parts.map((x, i) => i % 2 ? (x.indexOf("$") >= 0 ? "\u0001" + x + "\u0002" : "**" + x + "**") : x).join("");
  }
  const re = /\$\$([\s\S]+?)\$\$|\$((?:\\\$|[^$])+?)\$/g;
  let out = "", last = 0, m;
  while ((m = re.exec(src))) {
    if (m[1] != null) { out += fmt(src.slice(last, m.index)) + tex(m[1], true); last = re.lastIndex; continue; }
    /* inline maths keeps an opening bracket before it and punctuation after it on the same line */
    let pre = src.slice(last, m.index);
    const op = /[(\[“‘"']+$/.exec(pre); const lead = op ? op[0] : "";
    if (lead) pre = pre.slice(0, -lead.length);
    const cl = /^[)\],.;:!?”’"']+/.exec(src.slice(re.lastIndex)); const tail = cl ? cl[0] : "";
    out += fmt(pre);
    const body = tex(m[2], false);
    out += lead || tail ? '<span class="wb-nw">' + fmt(lead) + body + fmt(tail) + "</span>" : body;
    last = re.lastIndex + tail.length; re.lastIndex = last;
  }
  return (out + fmt(src.slice(last))).replace(/\u0001/g, "<strong>").replace(/\u0002/g, "</strong>");
}
/* links are opt-in (24 Nov): only lesson body text passes link, never titles, headings or cards */
export function Rt({ text, as, className, link, skip }) {
  const h = useMemo(() => { NOLINK = !link; SKIP = skip || null; try { return rtHtml(text); } finally { NOLINK = true; SKIP = null; } }, [text, link, skip]);
  return React.createElement(as || "div", { className, dangerouslySetInnerHTML: { __html: h } });
}
/* a problem statement: blank lines make paragraphs, "- " lines make a list (the trading app's Zo) */
export function Prob({ text, className, skip, link }) {
  const blocks = useMemo(() => {
    const out = [];
    for (const para of String(text || "").split(/\n\s*\n/)) {
      let ps = [], li = [];
      const fp = () => { if (ps.length) { out.push({ t: "p", s: ps.join("\n") }); ps = []; } };
      const fl = () => { if (li.length) { out.push({ t: "ul", items: li }); li = []; } };
      for (const line of para.split("\n")) {
        const m = /^\s*[-*•]\s+(.*)$/.exec(line);
        if (m) { fp(); li.push(m[1]); }
        else if (li.length && /^\s{2,}\S/.test(line)) li[li.length - 1] += " " + line.trim();
        else { fl(); ps.push(line); }
      }
      fp(); fl();
    }
    return out;
  }, [text]);
  return <div className={className}>{blocks.map((b, i) => b.t === "p" ? <Rt key={i} as="p" link={link} skip={skip} text={b.s} /> : <ul key={i} style={{ margin: "0 0 8px", paddingLeft: 20 }}>{b.items.map((x, j) => <Rt key={j} as="li" link={link} skip={skip} text={x} />)}</ul>)}</div>;
}

/* ---------- answer checking (the trading app's parser, plus infinity) ---------- */
export function parseNum(v) {
  if (v == null) return NaN;
  let t = String(v).trim().toLowerCase().replace(/[−–]/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/√/g, "sqrt")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)").replace(/\\pi/g, "pi").replace(/\\infty|∞|infinity/g, "inf").replace(/[$\\{}]/g, "").replace(/,/g, "").replace(/\s+/g, "");
  if (!t) return NaN;
  if (t === "inf" || t === "+inf") return Infinity;
  if (t === "-inf") return -Infinity;
  let pct = false;
  if (t.endsWith("%")) { pct = true; t = t.slice(0, -1); }
  let l = 0;
  const peek = () => t[l], eat = c => t[l] === c ? (l++, true) : false;
  const F = { sqrt: Math.sqrt, ln: Math.log, log: Math.log, exp: Math.exp };
  function atom() {
    if (eat("(")) { const v = sum(); if (!eat(")")) throw 0; return v; }
    if (eat("-")) return -pow();
    if (eat("+")) return pow();
    const m = /^(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?)/.exec(t.slice(l));
    if (m) { l += m[0].length; return parseFloat(m[0]); }
    for (const f of ["sqrt", "ln", "log", "exp"]) if (t.startsWith(f, l)) { l += f.length; return F[f](atom()); }
    if (t.startsWith("pi", l)) { l += 2; return Math.PI; }
    if (t[l] === "e") { l++; return Math.E; }
    throw 0;
  }
  function pow() { let v = atom(); if (eat("^")) v = Math.pow(v, pow()); return v; }
  function prod() {
    let v = pow();
    for (;;) {
      if (eat("*")) v *= pow(); else if (eat("/")) v /= pow();
      else if (peek() && /[(\dpse]/.test(peek()) && !/[+\-*/^)]/.test(peek())) v *= pow();
      else return v;
    }
  }
  function sum() { let v = prod(); for (;;) { if (eat("+")) v += prod(); else if (eat("-")) v -= prod(); else return v; } }
  try { const v = sum(); return l !== t.length ? NaN : pct ? v / 100 : v; } catch (e) { return NaN; }
}
export function checkAnswer(v, ans) {
  if (!ans || ans.value == null) return null;
  const want = ans.value === "inf" ? Infinity : ans.value === "-inf" ? -Infinity : ans.value;
  const got = parseNum(v);
  if (isNaN(got)) return { ok: false, parsed: NaN };
  if (!isFinite(want) || !isFinite(got)) return { ok: got === want, parsed: got };
  const tol = ans.tolerance != null ? ans.tolerance : Math.max(1e-6, Math.abs(want) * 0.001);
  return { ok: Math.abs(got - want) <= tol, parsed: got };
}
export const fmtNum = x => x === Infinity ? "∞" : x === -Infinity ? "−∞" : Number.isInteger(x) ? String(x) : String(+x.toPrecision(4));

/* a displayed formula wider than its column switches to its line-breaking copy; nothing is shrunk (24 Nov) */
(function fitMath() {
  let q = 0;
  const run = () => {
    q = 0;
    document.querySelectorAll(".wb-dm").forEach(m => {
      const d = m.querySelector(".katex-display");
      if (!d) return;
      m.classList.remove("wrap");
      if (!d.clientWidth) return;
      if (d.scrollWidth > d.clientWidth + 1) m.classList.add("wrap");
    });
    /* an inline formula wider than its line was cut off at the card's edge on phones (26 Nov): it now breaks
       like text, and one that still cannot fit (a matrix) scrolls sideways on its own */
    document.querySelectorAll(".katex.wb-brk, .katex.wb-wide").forEach(k => k.classList.remove("wb-brk", "wb-wide"));
    const inl = [];
    document.querySelectorAll(".katex").forEach(k => {
      if (k.closest(".katex-display") || k.closest(".wb-dm-w")) return;
      let box = k.parentElement; while (box && getComputedStyle(box).display === "inline") box = box.parentElement;
      if (!box || !box.clientWidth) return;
      const cs = getComputedStyle(box), inner = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (k.getBoundingClientRect().width > inner + 1) inl.push([k, inner]);
    });
    /* first let it break after = or + like ordinary text; only if one piece is still too wide does it scroll */
    inl.forEach(([k]) => k.classList.add("wb-brk"));
    inl.forEach(([k, inner]) => { if (Math.max(0, ...Array.from(k.getClientRects(), r => r.width)) > inner + 1) { k.classList.remove("wb-brk"); k.classList.add("wb-wide"); } });
  };
  const later = () => { if (!q) q = requestAnimationFrame(run); };
  try { new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true }); window.addEventListener("resize", later); document.addEventListener("animationend", later, true); document.addEventListener("transitionend", later, true); } catch (e) {}
})();

/* ---------- days ---------- */
export const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
/* the local day a timestamp falls on, in the same count as today() */
export const dayOf = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5);
/* a day counts as studied only once all of that day's Daily set has been answered that day (25 Nov) */
export const dailyLeft = P => { const s = P.daily; if (!s || s.d !== today()) return null; const att = P.att || {}; return s.ids.filter(id => !(att[id] && dayOf(att[id].t) === today())).length; };
export const dayDate = n => new Date(n * 864e5 + new Date().getTimezoneOffset() * 60000);
export const fmtDay = n => dayDate(n).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

/* ---------- drills: the trading app's grading. c clean, h hinted, m missed; review after 1, 3, 7 days ---------- */
export const SCORE = { c: 1, h: 0.5, m: 0 };
export const GRADE_NAME = { c: "Clean", h: "Hinted", m: "Missed" };
const INT = [2, 3, 7];
export function applyGrade(P, id, g) {
  P.att = P.att || {}; P.rev = P.rev || {};
  const a = P.att[id] || { n: 0, h: "" };
  /* attempts in the current round: three, then the drill locks for two days and a new round starts (24 Nov) */
  if ((a.c || 0) >= TRIES && Date.now() >= (a.t || 0) + LOCK.drill) a.c = 0;
  a.c = (a.c || 0) + 1;
  a.n = (a.n || 0) + 1; a.g = g; a.t = Date.now(); a.h = ((a.h || "") + g).slice(-8);
  P.att[id] = a;
  const r = P.rev[id];
  if (g === "c") { if (r) { if (r.s >= INT.length - 1) delete P.rev[id]; else P.rev[id] = { s: r.s + 1, d: today() + INT[r.s + 1] }; } }
  else P.rev[id] = { s: 0, d: today() + INT[0] };
}
export const isDue = (P, id) => { const r = P.rev && P.rev[id]; return !!r && r.d <= today() && !drillLeft(P, id); };

/* ---------- cooldowns (24 Nov): an exam locks for a week from the moment it is started, a drill for
   two days after it is answered, a lesson's checks for a day after they are checked ---------- */
const H = 36e5, DAY = 864e5;
export const LOCK = { exam: 7 * DAY, drill: 2 * DAY, check: DAY };
const left = (t, span) => t ? Math.max(0, t + span - Date.now()) : 0;
export const TRIES = 3;
export const drillLeft = (P, id) => { const a = P.att && P.att[id]; return a && (a.c || 0) >= TRIES ? left(a.t, LOCK.drill) : 0; };
export const drillTry = (P, id) => { const a = P.att && P.att[id]; if (!a || !a.c) return 1; return a.c >= TRIES ? 1 : a.c + 1; };
export const examStart = rec => rec ? Math.max(rec.st || 0, ...(rec.done || []).map(d => d.ts || 0)) : 0;
export const examLeft = rec => left(examStart(rec), LOCK.exam);
export const checkLeft = (P, lid) => left(P.lck && P.lck[lid] && P.lck[lid].t, LOCK.check);
export const fmtLeft = ms => {
  const m = Math.ceil(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  return d ? d + "d " + h + "h" : h ? h + "h " + mm + "m" : mm + "m";
};
export function useNow(every) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), every || 30000); return () => clearInterval(t); }, []);
  return Date.now();
}
export function LockNote({ ms, what }) {
  return <div className="wb-lock"><Ic name="clock" /><div><b>{what}</b><span>Available again in {fmtLeft(ms)}</span></div></div>;
}

/* ---------- flashcards: a light SM-2 with Again / Hard / Good / Easy ---------- */
export const CARD_GRADE = { m: "Again", h: "Hard", c: "Good", e: "Easy" };
const nextOf = (r, g) => {
  r = r || { i: 0, e: 2.5 };
  if (g === "m") return { i: 1, e: Math.max(1.3, r.e - 0.2) };
  if (g === "h") return { i: Math.max(1, Math.round((r.i || 1) * 1.2)), e: Math.max(1.3, r.e - 0.15) };
  if (g === "c") return { i: r.i ? Math.max(r.i + 1, Math.round(r.i * r.e)) : 3, e: r.e };
  return { i: r.i ? Math.max(r.i + 2, Math.round(r.i * r.e * 1.3)) : 6, e: Math.min(3, r.e + 0.15) };
};
export function cardRecord(P, id, g) {
  P.fc = P.fc || {};
  const old = P.fc[id];
  const nx = nextOf(old, g);
  P.fc[id] = { ...nx, d: today() + nx.i, g, n: ((old && old.n) || 0) + 1, t: Date.now() };
}
export const cardDue = (P, id) => { const r = P.fc && P.fc[id]; return !!r && r.d <= today(); };
export const cardNext = (P, id) => { const r = P.fc && P.fc[id], lab = n => n <= 1 ? "1d" : n + "d"; return { m: lab(1), h: lab(nextOf(r, "h").i), c: lab(nextOf(r, "c").i), e: lab(nextOf(r, "e").i) }; };

/* ---------- storage: claude db when available, this device otherwise ----------
   Outside Claude (27 Nov) the signed-in Firebase account is the database (cloud.jsx). Each account's copy on this
   device sits under its own "u:<uid>:" keys; loads and reconnects merge the device copy with the account copy
   per item, newest wins (merge.js), so work done offline is kept. */
const LS = "wb:";
let NS = "";
export const lsGet = k => { try { const v = localStorage.getItem(LS + NS + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
export const lsSet = (k, v) => { try { localStorage.setItem(LS + NS + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const lsRaw = k => { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

let conn = null;
export function connect() {
  if (conn) return conn;
  conn = (async () => {
    try {
      const cc = cloudConn();
      if (cc) { NS = cc.ns; return cc; }
      if (!window.claude || typeof window.claude.use !== "function") return null;
      const r = await withTimeout(Promise.all([window.claude.use("db"), window.claude.use("user")]), 10000);
      if (!r) return null;
      const [db, user] = r;
      if (!db || !user) return null;
      const uid = await withTimeout(user.id(), 10000);
      return uid ? { db, uid } : null;
    } catch (e) { return null; }
  })();
  return conn;
}
/* call once the account is known, before any document loads */
export function useAccount(uid) { NS = uid ? "u:" + uid + ":" : ""; conn = null; }

const docs = new Set();
if (typeof window !== "undefined") {
  const again = () => { if (navigator.onLine !== false) docs.forEach(d => d.resync()); };
  window.addEventListener("online", again);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
}

/* one synced JSON document: load once, then save with a debounce and one write at a time.
   onMerged(data) is called when a reconnect brings in changes made on another device. */
export function makeDoc(key, onStatus, onMerged) {
  let c = null, ref = null, pending = null, writing = false, timer = null, broken = false, last = null, cloud = false;
  const local = () => lsSet("probe", 1) ? "local" : "memory";
  const denied = e => e && /not-found|permission|denied|forbidden|unauth/i.test(String(e.code || "") + " " + String(e.message || ""));
  async function load() {
    c = await connect();
    cloud = !!(c && c.ns);
    let fromLs = lsGet(key);
    /* first sign-in on a device that already has progress from before accounts: bring it into the account */
    if (cloud && !fromLs) { const old = lsRaw(key); if (old && !lsRaw("moved:" + key)) { fromLs = old; try { localStorage.setItem(LS + "moved:" + key, "1"); } catch (e) {} } }
    if (!c) { onStatus(local()); return (last = fromLs); }
    ref = c.db.doc("data/users/" + c.uid + "/" + key);
    if (cloud) docs.add(api);
    try {
      const snap = await withTimeout(ref.get(), 10000);
      if (!snap) throw { code: "timeout" };
      const remote = snap.exists ? JSON.parse(JSON.stringify(snap.data())) : null;
      onStatus("ok");
      if (cloud) {
        const m = remote && fromLs ? mergeDoc(key, remote, fromLs) : (remote || fromLs);
        if (m) { lsSet(key, m); if (!remote || JSON.stringify(m) !== JSON.stringify(remote)) { pending = m; flush(); } }
        return (last = m);
      }
      if (remote && (!fromLs || (remote.updated || 0) >= (fromLs.updated || 0))) return (last = remote);
      if (fromLs) { pending = fromLs; flush(); }
      return (last = fromLs);
    } catch (e) {
      if (denied(e)) { broken = true; onStatus("local"); }
      else onStatus("err");
      return (last = fromLs);
    }
  }
  async function flush() {
    if (writing || !ref || broken) return;
    writing = true;
    while (pending) {
      const d = pending; pending = null;
      onStatus("pending");
      try { await ref.set(d); onStatus("ok"); }
      catch (e) {
        if (denied(e)) { broken = true; onStatus("local"); break; }
        onStatus("err"); pending = pending || d;
        if (cloud && navigator.onLine === false) break; /* offline: kept on this device, sent again by resync */
        await new Promise(r => setTimeout(r, 3000));
      }
    }
    writing = false;
  }
  async function resync() {
    if (!ref || broken || writing) return;
    try {
      const snap = await withTimeout(ref.get(), 10000);
      if (!snap) return;
      const remote = snap.exists ? JSON.parse(JSON.stringify(snap.data())) : null;
      const mine = pending || lsGet(key) || last;
      const m = remote && mine ? mergeDoc(key, remote, mine) : (remote || mine);
      if (!m) { onStatus("ok"); return; }
      const ms = JSON.stringify(m);
      if (ms !== JSON.stringify(mine)) { lsSet(key, m); last = m; onMerged && onMerged(m); }
      if (!remote || ms !== JSON.stringify(remote)) { pending = m; flush(); } else onStatus("ok");
    } catch (e) { onStatus("err"); }
  }
  function save(data) {
    last = data;
    lsSet(key, data);
    if (!ref || broken) { onStatus(lsSet("probe", 1) ? "local" : "memory"); return; }
    pending = data;
    clearTimeout(timer);
    timer = setTimeout(flush, 700);
  }
  async function saveNow(data) { last = data; lsSet(key, data); if (ref && !broken) { pending = data; clearTimeout(timer); await flush(); } }
  function close() { docs.delete(api); }
  const api = { load, save, saveNow, resync, close };
  return api;
}

/* ---------- exam focus mode (26 Nov) ----------
   While an exam is running the header, tabs, module switcher and backup bar are hidden, and leaving the exam asks
   first (app.jsx checks focus.on before changing page). */
export const focus = { on: false, hash: "" };
export function useFocus() {
  useEffect(() => {
    focus.on = true; focus.hash = location.hash;
    document.documentElement.setAttribute("data-focus", "");
    const bu = e => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", bu);
    return () => { focus.on = false; document.documentElement.removeAttribute("data-focus"); window.removeEventListener("beforeunload", bu); };
  }, []);
}

/* ---------- app context ---------- */
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

/* ---------- small UI parts (same markup as the trading app) ---------- */
export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = e => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, []);
  return (
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" style={wide ? { maxWidth: 860 } : null}>
        <div className="modal-h"><div className="grow">{title}</div><button className="btn icon ghost" aria-label="Close" onClick={onClose}><Ic name="x" /></button></div>
        <div className="modal-b">{children}</div>
      </div>
    </div>
  );
}

const optOf = o => typeof o === "object" ? o : { value: o, label: o };
export const isAll = v => v == null || v === "All" || v === "all" || (Array.isArray(v) && !v.length);
export const inSel = (v, x) => isAll(v) || (Array.isArray(v) ? v.includes(x) : v === x);
export function Filter({ label, options, value, onChange, multi }) {
  let opts = options.map(optOf);
  const allOpt = multi ? opts.find(o => isAll(o.value)) : null;
  if (multi) opts = opts.filter(o => !isAll(o.value));
  const sel = multi ? (Array.isArray(value) ? value : isAll(value) ? [] : [value]) : value;
  const ctl = useRef(null), meas = useRef(null), box = useRef(null);
  const [fits, setFits] = useState(true), [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const c = ctl.current, m = meas.current; if (!c || !m) return;
    const check = () => setFits(m.scrollWidth <= c.clientWidth + 1);
    check();
    if (typeof ResizeObserver === "undefined") { window.addEventListener("resize", check); return () => window.removeEventListener("resize", check); }
    const ro = new ResizeObserver(check); ro.observe(c); return () => ro.disconnect();
  }, [options.length]);
  useEffect(() => {
    if (!open) return;
    const d = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const k = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", d); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", d); document.removeEventListener("keydown", k); };
  }, [open]);
  useEffect(() => { if (fits) setOpen(false); }, [fits]);
  const isOn = v => multi ? sel.includes(v) : sel === v;
  const pick = v => {
    if (!multi) { onChange(v); setOpen(false); return; }
    onChange(sel.includes(v) ? sel.filter(x => x !== v) : opts.map(o => o.value).filter(x => x === v || sel.includes(x)));
  };
  const allLbl = allOpt ? allOpt.label : "All";
  const chips = ghost => <>
    {multi ? <button type="button" tabIndex={ghost ? -1 : undefined} className={sel.length ? "" : "on"} aria-pressed={!sel.length} onClick={() => onChange([])}>{allLbl}</button> : null}
    {opts.map(o => <button type="button" tabIndex={ghost ? -1 : undefined} key={String(o.value)} className={isOn(o.value) ? "on" : ""} aria-pressed={isOn(o.value)} onClick={() => pick(o.value)}>{o.label}</button>)}
  </>;
  const lab = v => { const o = opts.find(x => x.value === v); return o ? o.label : String(v); };
  const sum = multi ? (!sel.length ? allLbl : sel.length === 1 ? lab(sel[0]) : sel.length + " selected") : lab(sel);
  return (
    <div className="frow tf-row">
      <span className="flbl">{label}</span>
      <div className="tf-ctl" ref={ctl}>
        <div className="tf-mwrap" aria-hidden="true"><div className="pills tf-measure" ref={meas}>{chips(true)}</div></div>
        {fits ? <div className="pills tf-chips" role="group" aria-label={label}>{chips(false)}</div> : (
          <div className="tf-dd" ref={box}>
            <button type="button" className={"tf-btn" + ((multi ? sel.length : opts.length && sel !== opts[0].value) ? " active" : "")} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(o => !o)}>
              <span className="tf-sum">{sum}</span><span className="tf-car" aria-hidden="true">▾</span>
            </button>
            {open ? <div className="tf-pop" role="listbox" aria-multiselectable={!!multi} aria-label={label}>
              {multi ? <div className="tf-acts"><button type="button" className="link" onClick={() => onChange([])}>All</button>{sel.length ? <span className="muted small">{sel.length} selected</span> : null}</div> : null}
              {opts.map(o => (
                <button type="button" role="option" aria-selected={isOn(o.value)} key={String(o.value)} className={"tf-opt" + (isOn(o.value) ? " on" : "")} onClick={() => pick(o.value)}>
                  <span className={"tf-box" + (multi ? "" : " r")} aria-hidden="true">{isOn(o.value) ? <Ic name="check" /> : null}</span><span>{o.label}</span>
                </button>))}
            </div> : null}
          </div>
        )}
      </div>
    </div>
  );
}

export function FilterBar({ q, onQ, placeholder, rows, count, noun, active, onReset, noCount }) {
  return (
    <>
      <div className={"card fbar" + (noCount ? "" : " tip-fbar")}>
        <div className="search"><Ic name="search" /><input className="inp" type={noCount ? "text" : "search"} placeholder={placeholder} value={q} onChange={e => onQ(e.target.value)}
          autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={placeholder} /></div>
        {rows.map(r => <Filter key={r.label} {...r} />)}
      </div>
      {noCount ? null : <div className="row small muted tip-fcount"><span>{count} {noun}{count === 1 ? "" : "s"}</span>{active ? <button className="ghost sm" onClick={onReset}>Clear filters</button> : null}</div>}
    </>
  );
}

export function Pager({ page, pages, onPage }) {
  if (pages <= 1) return null;
  const nums = [];
  for (let p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - page) <= 1) nums.push(p); else if (nums[nums.length - 1] !== "…") nums.push("…");
  return (
    <div className="pager">
      <button disabled={page <= 1} aria-label="Previous page" onClick={() => onPage(page - 1)}><Ic name="left" /></button>
      {nums.map((p, i) => p === "…" ? <span key={"g" + i} className="gap">…</span> : <button key={p} className={p === page ? "on" : ""} onClick={() => onPage(p)}>{p}</button>)}
      <button disabled={page >= pages} aria-label="Next page" onClick={() => onPage(page + 1)}><Ic name="right" /></button>
    </div>
  );
}

export const Diff = ({ d }) => d ? <span className={"chip " + String(d).toLowerCase()}>{d}</span> : null;
export const Bar = ({ v, cls }) => <div className={"tip-wbar" + (cls ? " " + cls : "")}><i style={{ width: Math.round(100 * Math.max(0, Math.min(1, v || 0))) + "%" }}></i></div>;

/* ---------- Claude (sample capability) ---------- */
let sampleP = null;
export function getSample() {
  if (!sampleP) sampleP = (async () => { try { if (!window.claude || typeof window.claude.use !== "function") return null; return await window.claude.use("sample"); } catch (e) { return null; } })();
  return sampleP;
}
export function useSample() {
  const [s, setS] = useState(undefined);
  const [img, setImg] = useState(false);
  useEffect(() => {
    let live = true;
    getSample().then(async x => {
      if (!live) return;
      setS(() => x || null);   // a function in state must go through an updater
      if (x && x.limits) { try { const l = await x.limits(); if (live) setImg(!!(l && l.images)); } catch (e) {} }
    });
    return () => { live = false; };
  }, []);
  return { sample: s, images: img };
}
export const sampleError = e => {
  const c = e && e.code;
  if (c === "not_granted" || c === "sampling_disabled" || c === "not_declared" || c === "capability_disabled" || c === "capability_removed") return "Claude isn't available here. Use Self-mark instead.";
  if (c === "rate_limited") return "Too many requests just now. Try again in a minute.";
  if (c === "session_expired") return "Sign in to Claude again, then retry.";
  if (c === "image_rejected") return "That photo couldn't be read. Try a clearer JPEG or PNG.";
  if (c === "images_unavailable") return "Photos can't be sent from here. Type the key lines instead.";
  if (c === "refused") return "Claude declined this one. Try rewording your answer.";
  if (c === "invalid_json" || c === "empty_completion") return "The marking came back garbled. Try again.";
  if (c === "cancelled") return "";
  return "Something went wrong. Try again.";
};

/* ---------- the trading app's in-game kit: ring timer, HUD stats, progress rail, stage, banner, results ---------- */
const cx = (...a) => a.filter(Boolean).join(" ");
export function Ring({ frac, label, size, warn, tone: force }) {
  const s = size || 54, r = s / 2 - 4, C = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac == null ? 1 : frac));
  const tone = force || (f < 0.2 || warn ? "bad" : f < 0.45 ? "mid" : "ok");
  return (
    <div className={"oa-ring " + tone} style={{ width: s, height: s }}>
      <svg viewBox={`0 0 ${s} ${s}`} width={s} height={s} aria-hidden="true">
        <circle cx={s / 2} cy={s / 2} r={r} className="oa-ring-bg" />
        <circle cx={s / 2} cy={s / 2} r={r} className="oa-ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - f)} transform={`rotate(-90 ${s / 2} ${s / 2})`} />
      </svg>
      <b>{label}</b>
    </div>
  );
}
export const fmtClock = s => s >= 3600 ? Math.floor(s / 3600) + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0")
  : s >= 60 ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : s >= 10 ? Math.ceil(s) + "s" : Math.max(0, s).toFixed(1) + "s";
export function Stat({ label, value, tone, pop }) {
  return <div className={cx("oa-stat", tone)}><span>{label}</span><b key={pop ? String(value) : undefined} className={pop ? "oa-pop" : ""}>{value}</b></div>;
}
export function Rail({ total, results, at, onPick }) {
  if (!total) return null;
  const n = Math.min(total, 80);
  return <div className="oa-rail" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>{Array.from({ length: n }, (_, i) => {
    const r = results[i];
    const c = i === at ? "on" : r == null ? "" : r === true ? "ok" : r === false ? "bad" : "skip";
    return onPick ? <i key={i} className={c} onClick={() => onPick(i)} style={{ cursor: "pointer" }} /> : <i key={i} className={c} />;
  })}</div>;
}
export function Stage({ title, sub, clock, clockFrac, clockLabel, clockSize, clockTone, stats, total, results, at, onPick, children, cls }) {
  return (
    <div className={cx("oa-stage", cls)}>
      <div className="oa-hud">
        <div className="oa-hud-l">{title ? <div className="oa-title">{title}</div> : null}{sub ? <div className="oa-sub">{sub}</div> : null}</div>
        {clock != null ? <Ring frac={clockFrac} label={clockLabel || fmtClock(clock)} size={clockSize} tone={clockTone} /> : <span></span>}
        <div className="oa-hud-r">{(stats || []).map((s, i) => <Stat key={i} {...s} />)}</div>
      </div>
      <Rail total={total} results={results || []} at={at} onPick={onPick} />
      <div className="oa-body">{children}</div>
    </div>
  );
}
export function Banner({ ok, title, children }) {
  return (
    <div className={cx("oa-banner", ok === true ? "ok" : ok === false ? "bad" : "info")} role="status">
      <span className="oa-banner-i">{ok === true ? <Ic name="check" size={12} /> : ok === false ? <Ic name="x" size={12} /> : "i"}</span>
      <div className="oa-banner-t">{title ? <b>{title}</b> : null}{children ? <div>{children}</div> : null}</div>
    </div>
  );
}
export function Result({ kicker, headline, sub, ring, ringLabel, metrics, action, notes, children }) {
  return (
    <div className="oa-result">
      <div className="oa-result-top">
        {ring != null ? <Ring frac={ring} label={ringLabel || Math.round(ring * 100) + "%"} size={96} /> : null}
        <div className="oa-result-h"><div className="oa-sub">{kicker || "Session complete"}</div><h3>{headline}</h3>{sub ? <p>{sub}</p> : null}</div>
        <span className="sp"></span>
        {action}
      </div>
      <div className="oa-metrics">{(metrics || []).map((m, i) => <div key={i} className={cx("oa-metric", m.tone)} style={{ animationDelay: (i * 0.04) + "s" }}><span>{m.label}</span><b>{m.value}</b>{m.sub ? <em>{m.sub}</em> : null}</div>)}</div>
      {notes ? <div className="oa-notes">{notes}</div> : null}
      {children}
    </div>
  );
}
