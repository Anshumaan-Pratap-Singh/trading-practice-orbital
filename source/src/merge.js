/* Merging two copies of a progress document (27 Nov).
   Used when the same account was used on two devices, or offline: each item keeps its newest version, lists that only
   grow (study days, lesson checks, finished exams) are combined. Anything this file does not know about comes from the
   copy saved last. */

const newerT = (a, b) => ((b && b.t) || 0) > ((a && a.t) || 0) ? b : a;
const keys = (a, b) => [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])];
const byNewest = (A, B, f) => { const o = {}; for (const k of keys(A, B)) { const v = f((A || {})[k], (B || {})[k]); if (v !== undefined) o[k] = v; } return o; };
const union = (a, b) => [...new Set([...(a || []), ...(b || [])])].sort((x, y) => x - y);

function mergeProgress(A, B) {
  const late = (B.updated || 0) > (A.updated || 0) ? B : A;
  const out = { ...A, ...B, ...late };
  // a drill: the newer attempt wins, and its review slot comes with it
  const att = {}, rev = {};
  for (const k of keys(A.att, B.att)) {
    const a = (A.att || {})[k], b = (B.att || {})[k];
    const win = !a ? B : !b ? A : (b.t || 0) > (a.t || 0) ? B : A;
    att[k] = (win.att || {})[k];
    if ((win.rev || {})[k]) rev[k] = win.rev[k];
  }
  for (const k of keys(A.rev, B.rev)) if (!(k in att)) rev[k] = (late.rev || {})[k] || (A.rev || {})[k] || (B.rev || {})[k];
  out.att = att; out.rev = rev;
  out.solved = { ...(A.solved || {}), ...(B.solved || {}) };
  out.fc = byNewest(A.fc, B.fc, newerT);
  out.lck = byNewest(A.lck, B.lck, newerT);
  out.les = byNewest(A.les, B.les, (a, b) => (a || 0) | (b || 0));
  // lesson dots: each dot keeps the value that was set last
  const rd = {}, rdt = {};
  for (const k of keys(A.rd, B.rd)) {
    const ra = (A.rd || {})[k] || [], rb = (B.rd || {})[k] || [], ta = (A.rdt || {})[k] || [], tb = (B.rdt || {})[k] || [];
    const n = Math.max(ra.length, rb.length), r = [], t = [];
    for (let i = 0; i < n; i++) { const useB = (tb[i] || 0) > (ta[i] || 0) || (ta[i] == null && tb[i] == null && late === B); r[i] = useB ? rb[i] || 0 : ra[i] || 0; t[i] = useB ? tb[i] || 0 : ta[i] || 0; }
    rd[k] = r; rdt[k] = t;
  }
  if (A.rd || B.rd) { out.rd = rd; out.rdt = rdt; }
  const seen = new Set(), fcs = [];
  for (const s of [...(A.fcs || []), ...(B.fcs || [])].sort((x, y) => x.t - y.t)) if (!seen.has(s.t)) { seen.add(s.t); fcs.push(s); }
  out.fcs = fcs.slice(-200);
  out.days = union(A.days, B.days).slice(-400);
  if (A.daily || B.daily) out.daily = !A.daily ? B.daily : !B.daily ? A.daily : (B.daily.d > A.daily.d || (B.daily.d === A.daily.d && late === B)) ? B.daily : A.daily;
  out.updated = Math.max(A.updated || 0, B.updated || 0);
  return out;
}

function mergeExam(A, B) {
  const late = (B.updated || 0) > (A.updated || 0) ? B : A;
  const out = { ...A, ...B, ...late }, papers = {};
  for (const k of keys(A.papers, B.papers)) {
    const a = (A.papers || {})[k], b = (B.papers || {})[k];
    if (!a || !b) { papers[k] = a || b; continue; }
    const done = new Map();
    // a finished attempt: the copy changed last (re-marking a part stamps it) wins
    const ver = d => Math.max(d.ts || 0, ...Object.values(d.parts || {}).map(x => (x && x.rm && x.rm.at) || 0));
    for (const d of [...(a.done || []), ...(b.done || [])]) { const o = done.get(d.id); if (!o || ver(d) > ver(o)) done.set(d.id, d); }
    const p = { ...a, ...b, ...((late.papers || {})[k] || {}) };
    p.done = [...done.values()].sort((x, y) => (x.ts || 0) - (y.ts || 0)).slice(-20);
    p.st = Math.max(a.st || 0, b.st || 0) || undefined;
    // a running attempt: the one started last, unless it has already been handed in on the other device
    const cur = !a.cur ? b.cur : !b.cur ? a.cur : (b.cur.t0 || 0) > (a.cur.t0 || 0) ? b.cur : a.cur;
    if (cur && !done.has(cur.id)) p.cur = cur; else delete p.cur;
    papers[k] = p;
  }
  out.papers = papers;
  out.updated = Math.max(A.updated || 0, B.updated || 0);
  return out;
}

export function mergeDoc(key, A, B) {
  if (!A) return B; if (!B) return A;
  try {
    if (key === "wb-study") return { ...A, ...B, days: union(A.days, B.days).slice(-800), updated: Math.max(A.updated || 0, B.updated || 0) };
    if (/-exam$/.test(key)) return mergeExam(A, B);
    if (/^wb-/.test(key)) return mergeProgress(A, B);
  } catch (e) {}
  return (B.updated || 0) >= (A.updated || 0) ? B : A;
}
