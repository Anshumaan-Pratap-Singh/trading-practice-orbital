/* Animated card art for lesson cards: the Trading Interview Practice card-art system, ported.
   Rules every scene follows, so the cards read as one set:
   - a fixed 320 x 110 stage, clipped to itself, so nothing ever leaves the card;
   - one 6 s loop with one easing curve and the same phases:
       build (0 to .15), act (.15 to .6), payoff (.6 to .85), fade and reset (.9 to 1);
   - one colour code: 1 blue = the main object, 2 amber = the answer or result,
     3 green = correct / inside / bounded, 4 red = wrong / outside / divergent, 5 violet = a second object;
   - one set of moves: paths draw in, tokens travel with a comet trail, results land with a ripple and burst;
   - no words or numbers; a maths symbol only where the scene cannot read without it.
   With "reduce motion" on, every scene shows one still picture of its final state.
   Scenes are keyed by the lesson's `art` field, so other modules can add their own (MA138 adds 26 below). */
import React, { useMemo } from "react";

const W = 320, H = 110, LOOP = 6, EASE = ".22 1 .36 1";
let UID = "wa0";
const still = () => !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const n3 = v => Math.round(v * 1000) / 1000;
const n1 = v => Math.round(v * 10) / 10;

/* ---------- timing ---------- */
/* keyframes [[t, value], ...] on the shared loop: kept strictly in order and padded to 0 and 1 */
function norm(kf) {
  const out = [];
  let last = -1;
  kf.forEach(([t, v]) => {
    t = Math.max(t, last + 0.002);
    if (t > 1 || last >= 1) return;
    out.push([n3(t), v]);
    last = t;
  });
  if (out[0][0] > 0) out.unshift([0, out[0][1]]);
  if (out[out.length - 1][0] < 1) out.push([1, out[out.length - 1][1]]);
  return out;
}
const spl = k => ({ keyTimes: k.map(x => x[0]).join(";"), calcMode: "spline", keySplines: Array(k.length - 1).fill(EASE).join(";") });
const lin = k => ({ keyTimes: k.map(x => x[0]).join(";"), calcMode: "linear" });
/* `l` = linear between keyframes (used with sampled keyframes, which carry the easing themselves) */
const K = ({ a, kf, l }) => { if (still()) return null; const k = norm(kf); return <animate attributeName={a} values={k.map(x => x[1]).join(";")} {...(l ? lin(k) : spl(k))} dur={LOOP + "s"} repeatCount="indefinite" />; };
const KT = ({ type, kf, l }) => { if (still()) return null; const k = norm(kf); return <animateTransform attributeName="transform" type={type || "translate"} values={k.map(x => x[1]).join(";")} {...(l ? lin(k) : spl(k))} dur={LOOP + "s"} repeatCount="indefinite" />; };
const KM = ({ path, kf }) => { if (still()) return null; const k = norm(kf); return <animateMotion path={path} keyPoints={k.map(x => x[1]).join(";")} {...spl(k)} dur={LOOP + "s"} repeatCount="indefinite" />; };
/* visible from t0 to t1 */
const win = (t0, t1) => [[0, 0], [t0, 0], [t0 + .05, 1], [t1 == null ? .9 : t1, 1], [(t1 == null ? .9 : t1) + .05, 0]];

/* the loop's easing curve as a function, so sampled keyframes ease exactly like the rest */
function ease(p) {
  const [x1, y1, x2, y2] = EASE.split(" ").map(Number);
  const bx = t => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = t => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (bx(m) < p) lo = m; else hi = m; }
  return by((lo + hi) / 2);
}
/* sample fn(eased progress) between t0 and t1 into linear keyframes */
const smp = (t0, t1, fn, n) => Array.from({ length: (n || 14) + 1 }, (_, i) => { const p = i / (n || 14); return [t0 + (t1 - t0) * p, fn(ease(p))]; });
/* chain several sampled moves: segs = [[t0, t1, fn], ...] */
const chain = segs => [].concat(...segs.map(([a, b, f, n]) => smp(a, b, f, n)));
const lerp = (a, b, e) => a + (b - a) * e;

/* ---------- building blocks ---------- */
const Act = ({ children }) => <g><K a="opacity" kf={[[0, 0], [.05, 1], [.9, 1], [.97, 0]]} />{children}</g>;
/* shown between t0 and t1; `pre` marks things that only exist before the result (hidden in the still picture) */
const Show = ({ t0, t1, pre, children }) => still() && pre ? null : <g><K a="opacity" kf={win(t0 || 0, t1)} />{children}</g>;
/* labels: a fraction like 3/4 inside a label is drawn stacked, numerator over denominator (27 Nov) */
const Txt = ({ x, y, s, c, a, children, b }) => {
  const z = s || 11, cls = "tx" + (c ? " c" + c : "") + (b ? " b" : ""), t = typeof children === "string" ? children : null;
  const m = t && /(\d+(?:\.\d+)?|\b[A-Za-z])\/(\d+(?:\.\d+)?|[A-Za-z]\b)/.exec(t);
  if (!m) return <text x={x} y={y} className={cls} style={{ fontSize: z }} textAnchor={a || "middle"}>{children}</text>;
  const pre = t.slice(0, m.index), post = t.slice(m.index + m[0].length), cw = z * .58, fw = Math.max(m[1].length, m[2].length) * cw * .85 + z * .35;
  const W = (pre.length + post.length) * cw + fw, an = a || "middle", x0 = an === "middle" ? x - W / 2 : an === "end" ? x - W : x, fx = x0 + pre.length * cw + fw / 2;
  return <g>
    {pre ? <text x={x0} y={y} className={cls} style={{ fontSize: z }} textAnchor="start">{pre}</text> : null}
    <text x={fx} y={y - z * .5} className={cls} style={{ fontSize: z * .85 }} textAnchor="middle">{m[1]}</text>
    <rect x={fx - fw / 2 + z * .12} y={y - z * .38} width={fw - z * .24} height={Math.max(1, z * .08)} className={cls} />
    <text x={fx} y={y + z * .45} className={cls} style={{ fontSize: z * .85 }} textAnchor="middle">{m[2]}</text>
    {post ? <text x={x0 + pre.length * cw + fw} y={y} className={cls} style={{ fontSize: z }} textAnchor="start">{post}</text> : null}
  </g>;
};
const Axes = ({ x0, y0, x1, y1 }) => <path d={`M${x0},${y1}V${y0}H${x1}`} className="ax" />;
const Line = ({ x1, y1, x2, y2, c, dash, w }) => <path d={`M${n1(x1)},${n1(y1)}L${n1(x2)},${n1(y2)}`} className={(c ? "s" + c : "ax") + (dash ? " dash" : "") + (w ? " w3" : "")} />;
/* a path that draws itself in between t0 and t1 */
const Draw = ({ d, c, t0, t1, w, dash }) => <path d={d} pathLength="1" className={"s" + (c || 1) + (w ? " w3" : "")} strokeDasharray={dash ? undefined : "1 1"} strokeDashoffset={dash || still() ? 0 : 1} style={dash ? { strokeDasharray: "0.012 0.016" } : undefined}>
  {dash ? <K a="opacity" kf={[[0, 0], [t0 == null ? .08 : t0, 0], [t1 == null ? .45 : t1, 1]]} /> : <K a="stroke-dashoffset" kf={[[0, 1], [t0 == null ? .08 : t0, 1], [t1 == null ? .45 : t1, 0]]} />}</path>;
/* a token with a halo */
const Dot = ({ x, y, c, r, hollow }) => <g><circle cx={n1(x)} cy={n1(y)} r={(r || 4) * 2.3} className={"f" + (c || 1)} opacity=".16" />
  <circle cx={n1(x)} cy={n1(y)} r={r || 4} className={hollow ? "tile s" + (c || 1) : "f" + (c || 1)} style={hollow ? { fill: "var(--surface)" } : undefined} /></g>;
/* a small plain point */
const Pt = ({ x, y, c, r, cls }) => <circle cx={n1(x)} cy={n1(y)} r={r || 3} className={cls || "f" + (c || 1)} />;
/* a token that travels a path between t0 and t1 with a comet trail; `at` is where it rests in the still picture */
const Comet = ({ path, c, t0, t1, at, r }) => {
  r = r || 4; c = c || 1; t0 = t0 == null ? .1 : t0; t1 = t1 == null ? .6 : t1;
  if (still()) return at ? <Dot x={at[0]} y={at[1]} c={c} r={r} /> : null;
  const mv = lag => [[0, 0], [t0 + lag, 0], [t1 + lag, 1]];
  return <g><K a="opacity" kf={win(Math.max(0, t0 - .04), t1 + .07)} />
    {[3, 2, 1].map(i => <circle key={i} r={r * (1 - .2 * i)} className={"f" + c} opacity={n3(.5 - .13 * i)}><KM path={path} kf={mv(.018 * i)} /></circle>)}
    <circle r={r * 2.3} className={"f" + c} opacity=".16"><KM path={path} kf={mv(0)} /></circle>
    <circle r={r} className={"f" + c}><KM path={path} kf={mv(0)} /></circle>
  </g>;
};
/* the result signature: a ripple and a burst of rays */
const Hit = ({ x, y, c, at, r }) => {
  if (still()) return null;
  c = c || 2; at = at == null ? .62 : at; r = r || 15;
  return <g>
    <circle cx={n1(x)} cy={n1(y)} r="2" className={"s" + c} opacity="0"><K a="r" kf={[[0, 2], [at, 2], [at + .16, r]]} /><K a="opacity" kf={[[0, 0], [at, 0], [at + .01, .85], [at + .16, 0]]} /></circle>
    <g transform={`translate(${n1(x)} ${n1(y)})`}><g opacity="0">
      <K a="opacity" kf={[[0, 0], [at, 0], [at + .02, 1], [at + .13, 0]]} /><KT type="scale" kf={[[0, ".45"], [at, ".45"], [at + .13, "1"]]} />
      {Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + Math.PI / 8, cs = Math.cos(a), sn = Math.sin(a);
        return <path key={i} d={`M${n1(cs * r * .62)},${n1(sn * r * .62)}L${n1(cs * r * .95)},${n1(sn * r * .95)}`} className={"s" + c} />; })}
    </g></g>
  </g>;
};
/* a quick scale pulse around (x, y) at `at` */
const Bump = ({ x, y, at, k, children }) => <g transform={`translate(${n1(x)} ${n1(y)})`}><g>
  <KT type="scale" kf={[[0, "1"], [at, "1"], [at + .05, String(k || 1.3)], [at + .14, "1"]]} />
  <g transform={`translate(${n1(-x)} ${n1(-y)})`}>{children}</g></g></g>;
/* translate through keyframes [[t, "dx dy"]]; `fin` is the still-picture offset (default: the last keyframe) */
const Slide = ({ kf, fin, l, children }) => <g transform={still() ? `translate(${fin || kf[kf.length - 1][1]})` : undefined}><KT kf={kf} l={l} />{children}</g>;
/* rotate about (cx, cy) through keyframes [[t, degrees]] */
const Rot = ({ cx, cy, kf, fin, children }) => <g transform={still() ? `rotate(${fin == null ? kf[kf.length - 1][1] : fin} ${cx} ${cy})` : undefined}>
  <KT type="rotate" kf={kf.map(([t, d]) => [t, `${d} ${cx} ${cy}`])} />{children}</g>;
/* an attribute that moves through sampled keyframes; in the still picture it sits at `fin` (default: the last value) */
const Att = (tag, attrs, a, kf, extra) => {
  const fin = kf[kf.length - 1][1];
  return React.createElement(tag, { ...attrs, [a]: still() ? fin : attrs[a] }, <K a={a} kf={kf} l />, extra || null);
};
/* a rect whose x/width or y/height follow sampled keyframes: kf values are [x, y, w, h] */
const BoxAnim = ({ kf, cls, r, style }) => {
  const last = kf[kf.length - 1][1], first = kf[0][1], v = still() ? last : first;
  const pick = i => kf.map(([t, b]) => [t, n1(b[i])]);
  return <rect x={n1(v[0])} y={n1(v[1])} width={n1(v[2])} height={n1(v[3])} rx={r == null ? 3 : r} className={cls} style={style}>
    <K a="x" kf={pick(0)} l /><K a="y" kf={pick(1)} l /><K a="width" kf={pick(2)} l /><K a="height" kf={pick(3)} l /></rect>;
};
/* a fill that changes colour: overlay visible over [t0, t1] */
const Over = ({ t0, t1, children }) => still() ? (t1 != null && t1 < .9 ? null : children) : <g opacity="0"><K a="opacity" kf={[[0, 0], [t0, 0], [t0 + .03, 1], [t1 == null ? .9 : t1, 1], [(t1 == null ? .9 : t1) + .03, 0]]} />{children}</g>;

/* ---------- geometry helpers ---------- */
const poly = pts => "M" + pts.map(p => n1(p[0]) + "," + n1(p[1])).join("L");
const samp = (f, x0, x1, n) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, f(x)]; });
const arc = (x0, x1, y, h) => `M${n1(x0)},${n1(y)}Q${n1((x0 + x1) / 2)},${n1(y - h)} ${n1(x1)},${n1(y)}`;

/* ---------- scenes ---------- */
const S = {};

/* Quantifiers and negation: "for every" is checked one element at a time; one counterexample breaks it */
S.logic = () => {
  const xs = [56, 98, 140, 182, 224, 266], y = 56, bad = 4, tt = i => .16 + i * .085;
  const pos = [[0, "0 0"], [.1, "0 0"]];
  xs.forEach((x, i) => { if (i <= bad) pos.push([tt(i), (x - xs[0]) + " 0"]); });
  return <Act>
    <Show t0={.04} t1={.9}><Slide kf={pos}><rect x={xs[0] - 19} y={18} width="38" height="76" rx="10" className="t1" opacity=".55" /></Slide></Show>
    {xs.map((x, i) => <g key={i}>
      <Show t0={.02 + i * .02}><rect x={x - 14} y={y - 14} width="28" height="28" rx="7" className="tile" /><Pt x={x} y={y} r={3.2} cls="fn" /></Show>
      {i < bad ? <Over t0={tt(i) + .02}><rect x={x - 14} y={y - 14} width="28" height="28" rx="7" className="t3" /><Pt x={x} y={y} r={3.6} c={3} /></Over> : null}
      {i === bad ? <Over t0={tt(i) + .02}><Bump x={x} y={y} at={tt(i) + .02}><rect x={x - 14} y={y - 14} width="28" height="28" rx="7" className="t4" /><path d={`M${x - 5},${y - 5}L${x + 5},${y + 5}M${x + 5},${y - 5}L${x - 5},${y + 5}`} className="s4 w3" /></Bump></Over> : null}
      {i > bad ? <Over t0={tt(bad) + .06}><rect x={x - 14} y={y - 14} width="28" height="28" rx="7" className="tile" opacity=".7" style={{ fill: "var(--bg, var(--surface))" }} /></Over> : null}
    </g>)}
    <Hit x={xs[bad]} y={y} c={4} at={tt(bad) + .03} r={24} />
  </Act>;
};

/* Bernoulli: (1+x)^n stays above its tangent line 1+nx; the gap closes only at the touching point */
S.bernoulli = () => {
  const X = x => 46 + (x + 1) * 132, Y = v => 92 - v * 13, f = x => Math.pow(1 + x, 3), g = x => 1 + 3 * x;
  const cur = poly(samp(x => Y(f(x)), -1, 0.78, 40).map(([x, y]) => [X(x), y]));
  const line = `M${n1(X(-.62))},${n1(Y(g(-.62)))}L${n1(X(.78))},${n1(Y(g(.78)))}`;
  const gap = e => { const x = lerp(-.62, .78, e); return `M${n1(X(x))},${n1(Y(g(x)))}L${n1(X(x))},${n1(Y(f(x)))}`; };
  const kf = smp(.2, .78, e => gap(e), 28);
  const tTouch = .2 + .58 * (() => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (lerp(-.62, .78, ease(m)) < 0) lo = m; else hi = m; } return lo; })();
  return <Act>
    <Axes x0={40} y0={8} x1={296} y1={100} />
    <Draw d={line} c={5} t0={.04} t1={.18} />
    <Draw d={cur} c={1} t0={.06} t1={.22} w />
    <Show t0={.18}>{Att("path", { d: gap(still() ? 1 : 0), className: "s3 w3" }, "d", kf)}</Show>
    <Pt x={X(0)} y={Y(1)} r={3.5} c={2} />
    <Hit x={X(0)} y={Y(1)} at={tTouch} r={16} />
  </Act>;
};

/* sqrt 2 is irrational: the diagonal swings onto the line and every finer grid of fractions misses it */
S.sqrt2 = () => {
  const x0 = 40, yl = 88, u = 64, land = x0 + u * Math.SQRT2;
  const waves = [[2, 12, .5], [4, 8, .57], [8, 5.5, .64], [16, 4, .71]];
  return <Act>
    <path d={`M24,${yl}H296`} className="ax" />
    {[0, 1, 2, 3].map(k => <path key={k} d={`M${x0 + k * u},${yl - 9}V${yl + 9}`} className="sn" />)}
    <rect x={x0} y={yl - u} width={u} height={u} className="t1" opacity=".9" />
    <Draw d={`M${x0 + u},${yl - u}A${n1(u * Math.SQRT2)},${n1(u * Math.SQRT2)} 0 0 1 ${n1(land)},${yl}`} c={2} t0={.26} t1={.46} dash />
    <Rot cx={x0} cy={yl} kf={[[0, 0], [.24, 0], [.46, 45]]}><Draw d={`M${x0},${yl}L${x0 + u},${yl - u}`} c={2} t0={.06} t1={.2} w /></Rot>
    <Comet path={`M${x0 + u},${yl - u}A${n1(u * Math.SQRT2)},${n1(u * Math.SQRT2)} 0 0 1 ${n1(land)},${yl}`} c={2} t0={.26} t1={.46} at={[land, yl]} />
    {waves.map(([d, h, t], k) => <Show key={k} t0={t}>{Array.from({ length: d + 1 }, (_, j) => { const x = x0 + u + u * j / d; return j % 2 === 0 ? null : <path key={j} d={`M${n1(x)},${yl - h}V${yl + h}`} className="s5" />; })}</Show>)}
    {waves.map(([, , t], k) => <Hit key={k} x={land} y={yl} c={4} at={t + .01} r={9} />)}
    <Show t0={.46}><Pt x={land} y={yl} r={4} c={2} /></Show>
  </Act>;
};

/* sup and inf: an upper bound slides down onto the least upper bound, a lower bound up onto the greatest lower bound */
S.bounds = () => {
  const y = 58, pts = [66, 92, 118, 142, 162, 180, 194, 205, 213, 218], sup = 222, inf = 66;
  return <Act>
    <path d={`M24,${y}H296`} className="ax" />
    {pts.map((x, i) => <Show key={i} t0={.02 + i * .012}><Pt x={x} y={y} r={3.4} /></Show>)}
    <Slide kf={chain([[.14, .32, e => n1(lerp(68, 30, e)) + " 0"], [.36, .56, e => n1(lerp(30, 0, e)) + " 0"]])} l>
      <path d={`M${sup},${y - 30}V${y + 30}`} className="s5 dash" /><path d={`M${sup - 6},${y - 30}H${sup + 6}M${sup - 6},${y + 30}H${sup + 6}`} className="s5" />
    </Slide>
    <Over t0={.58}><path d={`M${sup},${y - 30}V${y + 30}`} className="s2 w3" /></Over>
    <Slide kf={chain([[.2, .5, e => n1(lerp(-42, 0, e)) + " 0"]])} l>
      <path d={`M${inf},${y - 30}V${y + 30}`} className="s3 dash" /><path d={`M${inf - 6},${y - 30}H${inf + 6}M${inf - 6},${y + 30}H${inf + 6}`} className="s3" />
    </Slide>
    <Hit x={inf} y={y} c={3} at={.5} r={12} />
    <Hit x={sup} y={y} at={.58} r={18} />
  </Act>;
};

/* Archimedean principle: equal steps from 0 always pass any target */
S.archimedes = () => {
  const y = 80, x0 = 36, st = 32, n = 8, r = 262, tt = k => .12 + k * .06;
  return <Act>
    <path d={`M24,${y}H296`} className="ax" />
    <path d={`M${r},${y - 46}V${y + 8}`} className="s2 dash" /><Pt x={r} y={y} r={4.5} c={2} />
    <Pt x={x0} y={y} r={3.5} />
    {Array.from({ length: n }, (_, k) => <g key={k}>
      <Draw d={arc(x0 + k * st, x0 + (k + 1) * st, y, 30)} c={k === n - 1 ? 3 : 1} t0={tt(k)} t1={tt(k + 1)} dash />
      <Comet path={arc(x0 + k * st, x0 + (k + 1) * st, y, 30)} c={k === n - 1 ? 3 : 1} t0={tt(k)} t1={tt(k + 1)} r={3.4} />
      <Show t0={tt(k + 1) - .01}><Pt x={x0 + (k + 1) * st} y={y} r={3.2} c={k === n - 1 ? 3 : 1} /></Show>
    </g>)}
    <Hit x={x0 + n * st} y={y} c={3} at={tt(n)} r={16} />
  </Act>;
};

/* A real sqrt 2 via the LUB axiom: S = {x : x^2 < 2} fills up to the parabola's crossing, and sup S lands there */
S.sqrtsup = () => {
  const X = x => 44 + x * 118, Y = v => 100 - v * 21, root = Math.SQRT2, xs = [.25, .55, .8, 1, 1.16, 1.27, 1.34, 1.38, 1.40];
  return <Act>
    <Axes x0={40} y0={8} x1={296} y1={100} />
    <path d={`M40,${Y(2)}H296`} className="s2 dash" />
    <Draw d={poly(samp(x => Y(x * x), 0, 2.08, 40).map(([x, y]) => [X(x), y]))} c={1} t0={.04} t1={.2} w />
    {xs.map((x, i) => <Show key={i} t0={.16 + i * .035}><path d={`M${n1(X(x))},100V${n1(Y(x * x))}`} className="s1 thin" /><Bump x={X(x)} y={100} at={.16 + i * .035}><Pt x={X(x)} y={100} r={3.2} /></Bump></Show>)}
    <Slide kf={chain([[.42, .6, e => n1(lerp(X(2.05) - X(root), 0, e)) + " 0"]])} l>
      <path d={`M${n1(X(root))},${Y(2) - 14}V104`} className="s5 dash" />
    </Slide>
    <Over t0={.6}><path d={`M${n1(X(root))},${Y(2)}V100`} className="s2 w3" /><Pt x={X(root)} y={100} r={4} c={2} /></Over>
    <Hit x={X(root)} y={Y(2)} at={.6} r={16} />
  </Act>;
};

/* Density: however tight the interval, a rational and an irrational land inside it */
S.density = () => {
  const y = 56, stages = [[50, 270], [104, 216], [140, 188], [154, 172]], ts = [.08, .26, .42, .58];
  const kf = chain(stages.slice(1).map((s, i) => [ts[i + 1] - .08, ts[i + 1], e => [lerp(stages[i][0], s[0], e), y - 16, lerp(stages[i][1] - stages[i][0], s[1] - s[0], e), 32]]));
  const A = chain(stages.slice(1).map((s, i) => [ts[i + 1] - .08, ts[i + 1], e => n1(lerp(stages[i][0], s[0], e) - stages[0][0]) + " 0"]));
  const B = chain(stages.slice(1).map((s, i) => [ts[i + 1] - .08, ts[i + 1], e => n1(lerp(stages[i][1], s[1], e) - stages[0][1]) + " 0"]));
  const drops = [[130, 186], [124, 196], [152, 170], [160, 166]];
  return <Act>
    <path d={`M24,${y}H296`} className="ax" />
    <BoxAnim kf={[[0, [50, y - 16, 220, 32]], ...kf]} cls="t1" r={6} style={{ strokeOpacity: 0 }} />
    <Slide kf={A} l><path d={`M50,${y - 18}V${y + 18}`} className="s1 w3" /></Slide>
    <Slide kf={B} l><path d={`M270,${y - 18}V${y + 18}`} className="s1 w3" /></Slide>
    {drops.map(([q, r], i) => <g key={i}>
      <Show t0={ts[i] + .02}><Bump x={q} y={y} at={ts[i] + .02}><Pt x={q} y={y} r={3.6} c={3} /></Bump><Bump x={r} y={y} at={ts[i] + .04}><rect x={r - 3.4} y={y - 3.4} width="6.8" height="6.8" rx="1" className="f5" transform={`rotate(45 ${r} ${y})`} /></Bump></Show>
    </g>)}
    <Hit x={163} y={y} c={3} at={.64} r={16} />
  </Act>;
};

/* Triangle inequality: |a+b| is shorter than |a|+|b| until b turns to line up with a */
S.abs = () => {
  const A = [70, 96], av = [82, -38], B = [A[0] + av[0], A[1] + av[1]], L = 78, th0 = 34 * Math.PI / 180, th1 = Math.atan2(av[1], av[0]);
  const C = e => { const t = lerp(th0, th1, e); return [B[0] + L * Math.cos(t), B[1] + L * Math.sin(t)]; };
  const dB = e => { const c = C(e); return `M${B[0]},${B[1]}L${n1(c[0])},${n1(c[1])}`; };
  const dS = e => { const c = C(e); return `M${A[0]},${A[1]}L${n1(c[0])},${n1(c[1])}`; };
  const kB = chain([[.3, .58, dB, 20]]), kS = chain([[.3, .58, dS, 20]]), cf = C(1);
  return <Act>
    <Draw d={`M${A[0]},${A[1]}L${B[0]},${B[1]}`} c={1} t0={.04} t1={.14} w />
    <Show t0={.12}>{Att("path", { d: dB(still() ? 1 : 0), className: "s5 w3" }, "d", [[0, dB(0)], ...kB])}</Show>
    <Show t0={.2}>{Att("path", { d: dS(still() ? 1 : 0), className: "s2 dash" }, "d", [[0, dS(0)], ...kS])}</Show>
    <Pt x={A[0]} y={A[1]} r={3.5} /><Pt x={B[0]} y={B[1]} r={3.5} />
    {Att("circle", { cx: n1(C(still() ? 1 : 0)[0]), cy: n1(C(still() ? 1 : 0)[1]), r: 3.5, className: "f5" }, "cx", [[0, n1(C(0)[0])], ...chain([[.3, .58, e => n1(C(e)[0]), 20]])], <K a="cy" kf={[[0, n1(C(0)[1])], ...chain([[.3, .58, e => n1(C(e)[1]), 20]])]} l />)}
    <Over t0={.6}><path d={`M${A[0]},${A[1]}L${n1(cf[0])},${n1(cf[1])}`} className="s2 w3" opacity=".55" /></Over>
    <Hit x={cf[0]} y={cf[1]} at={.6} r={16} />
  </Act>;
};

/* epsilon-N: as the band tightens, the cut-off N moves right and every later term sits inside */
S.seq = () => {
  const L = 56, xs = Array.from({ length: 16 }, (_, i) => 38 + i * 16), ys = xs.map((_, i) => L + (i % 2 ? 1 : -1) * 42 * Math.pow(.79, i) * (1 + .15 * Math.sin(i * 1.7)));
  const eps = [24, 12, 6], ts = [[.12, .2], [.36, .44], [.58, .66]];
  const Ns = eps.map(e => { let n = 0; ys.forEach((y, i) => { if (Math.abs(y - L) >= e) n = i + 1; }); return n; });
  const nx = n => xs[n] - 8;
  const band = chain(eps.map((e, k) => [ts[k][0], ts[k][1], p => [24, L - lerp(k ? eps[k - 1] : 44, e, p), 272, 2 * lerp(k ? eps[k - 1] : 44, e, p)]]));
  const nk = chain(Ns.map((n, k) => [ts[k][0], ts[k][1], p => n1(lerp(k ? nx(Ns[k - 1]) : 30, nx(n), p) - 30) + " 0"]));
  return <Act>
    <BoxAnim kf={[[0, [24, L - 44, 272, 88]], ...band]} cls="t1" r={4} style={{ strokeOpacity: .5 }} />
    <path d={`M24,${L}H296`} className="s2 dash" />
    <Slide kf={nk} l><path d={`M30,6V104`} className="s5 dash" /></Slide>
    {xs.map((x, i) => {
      if (i < Ns[0]) return <Show key={i} t0={.01 + i * .007}><Pt x={x} y={ys[i]} r={3.2} /></Show>;
      const kEnd = Ns.findIndex(n => i < n);
      return <g key={i}>
        <Show t0={.01 + i * .007}><Pt x={x} y={ys[i]} r={3.2} /></Show>
        <Over t0={ts[0][1]} t1={kEnd < 0 ? null : ts[kEnd][0] + .03}><Pt x={x} y={ys[i]} r={3.6} c={3} /></Over>
      </g>;
    })}
    <Hit x={nx(Ns[2])} y={L} c={2} at={.68} r={14} />
  </Act>;
};

/* Convergent sequences are bounded, and shifting the start changes nothing */
S.props = () => {
  const L = 56, xs = Array.from({ length: 14 }, (_, i) => 52 + i * 17), ys = xs.map((_, i) => L + (i % 2 ? 1 : -1) * (30 * Math.pow(.8, i) + 2) * (i === 2 ? 1.25 : 1));
  const top = Math.min(...ys) - 6, bot = Math.max(...ys) + 6;
  return <Act>
    <path d={`M24,${L}H296`} className="s2 dash" opacity=".6" />
    <Slide kf={[[0, "0 0"], [.48, "0 0"], [.7, "-34 0"]]}>
      {xs.map((x, i) => <g key={i}>
        {i < 2 ? <Show t0={.01 + i * .01} t1={.58}><Pt x={x} y={ys[i]} r={3.2} /></Show> : <Show t0={.01 + i * .01}><Pt x={x} y={ys[i]} r={3.2} /></Show>}
      </g>)}
      <Show t0={.62}><Pt x={52 + 14 * 17} y={L + 2.3} r={3.2} /><Pt x={52 + 15 * 17} y={L - 2.2} r={3.2} /></Show>
    </Slide>
    <Slide kf={[[0, `0 ${n1(4 - top)}`], [.14, `0 ${n1(4 - top)}`], [.4, "0 0"]]}><path d={`M24,${n1(top)}H296`} className="s3 dash" /></Slide>
    <Slide kf={[[0, `0 ${n1(106 - bot)}`], [.14, `0 ${n1(106 - bot)}`], [.4, "0 0"]]}><path d={`M24,${n1(bot)}H296`} className="s3 dash" /></Slide>
    <Over t0={.42}><rect x="24" y={n1(top)} width="272" height={n1(bot - top)} className="t3" opacity=".5" style={{ strokeOpacity: 0 }} /></Over>
    <Hit x={xs[0]} y={top} c={3} at={.41} r={12} />
    <Hit x={xs[1]} y={bot} c={3} at={.42} r={12} />
  </Act>;
};

/* Algebra of limits: two convergent sequences combine, and their limits combine the same way */
S.algebra = () => {
  const xs = Array.from({ length: 9 }, (_, i) => 36 + i * 19), a = 30, b = 82, M = [272, 56];
  const ya = xs.map((_, i) => a + (i % 2 ? 1 : -1) * 18 * Math.pow(.7, i)), yb = xs.map((_, i) => b + (i % 2 ? -1 : 1) * 16 * Math.pow(.72, i));
  return <Act>
    <path d={`M24,${a}H${xs[8] + 20}`} className="s1 dash" opacity=".4" /><path d={`M24,${b}H${xs[8] + 20}`} className="s5 dash" opacity=".4" />
    {xs.map((x, i) => <g key={i}><Show t0={.02 + i * .022}><Pt x={x} y={ya[i]} r={3.1} /></Show><Show t0={.03 + i * .022}><Pt x={x} y={yb[i]} r={3.1} c={5} /></Show></g>)}
    <Show t0={.22}><Dot x={210} y={a} c={1} r={4} /></Show><Show t0={.24}><Dot x={210} y={b} c={5} r={4} /></Show>
    <Draw d={`M210,${a}Q250,${a} ${M[0]},${M[1]}`} c={1} t0={.34} t1={.56} dash />
    <Draw d={`M210,${b}Q250,${b} ${M[0]},${M[1]}`} c={5} t0={.34} t1={.56} dash />
    <Comet path={`M210,${a}Q250,${a} ${M[0]},${M[1]}`} c={1} t0={.34} t1={.56} />
    <Comet path={`M210,${b}Q250,${b} ${M[0]},${M[1]}`} c={5} t0={.34} t1={.56} />
    <Show t0={.58}><Bump x={M[0]} y={M[1]} at={.58}><Dot x={M[0]} y={M[1]} c={2} r={5} /></Bump></Show>
    <Hit x={M[0]} y={M[1]} at={.58} r={18} />
  </Act>;
};

/* Sandwich rule: squeezed between two sequences with the same limit, the middle one has no choice */
S.sandwich = () => {
  const L = 56, xe = 268, k = .016, up = x => L - 46 * Math.exp(-k * (x - 30)), lo = x => L + 46 * Math.exp(-k * (x - 30)),
    mid = x => L + 40 * Math.exp(-k * (x - 30)) * Math.sin((x - 30) / 11);
  const U = samp(up, 30, xe, 40), D = samp(lo, 30, xe, 40), Mi = poly(samp(mid, 30, xe, 80));
  return <Act>
    <Show t0={.2}><path d={poly(U) + "L" + D.slice().reverse().map(p => n1(p[0]) + "," + n1(p[1])).join("L") + "Z"} className="t5" opacity=".45" style={{ strokeOpacity: 0 }} /></Show>
    <Draw d={poly(U)} c={5} t0={.04} t1={.26} w /><Draw d={poly(D)} c={5} t0={.04} t1={.26} w />
    <Draw d={Mi} c={1} t0={.2} t1={.58} />
    <Comet path={Mi} c={1} t0={.2} t1={.58} />
    <path d={`M${xe},${L}H296`} className="s2 dash" />
    <Show t0={.58}><Dot x={xe} y={L} c={2} r={4.5} /></Show>
    <Hit x={xe} y={L} at={.58} r={18} />
  </Act>;
};

/* Growth rates: powers, exponentials and factorials race; the factorial leaves first */
S.growth = () => {
  const X = n => 34 + n * 25, Y = v => 100 - v * .78, ns = Array.from({ length: 11 }, (_, i) => i + 1);
  const fact = n => { let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; };
  const curve = f => { const pts = []; for (const n of ns) { const y = Y(f(n)); pts.push([X(n), Math.max(-30, y)]); if (y < -30) break; } return pts; };
  const P = curve(n => n * n), E = curve(n => Math.pow(2, n)), F = curve(fact);
  const exitX = pts => { for (let i = 1; i < pts.length; i++) if (pts[i][1] < 0) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return x0 + (x1 - x0) * (y0 - 0) / (y0 - y1); } return pts[pts.length - 1][0]; };
  return <Act>
    <Axes x0={32} y0={4} x1={298} y1={100} />
    <Draw d={poly(P)} c={1} t0={.12} t1={.62} w />
    <Draw d={poly(E)} c={5} t0={.12} t1={.52} w />
    <Draw d={poly(F)} c={4} t0={.12} t1={.42} w />
    <Comet path={poly(F)} c={4} t0={.12} t1={.42} />
    <Comet path={poly(E)} c={5} t0={.12} t1={.52} />
    <Comet path={poly(P)} c={1} t0={.12} t1={.62} at={P[P.length - 1]} />
    <Hit x={exitX(F)} y={6} c={4} at={.37} r={12} />
    <Hit x={exitX(E)} y={6} c={5} at={.5} r={12} />
  </Act>;
};

/* Monotone and recursive: the cobweb of a_{n+1} = f(a_n) climbs to the fixed point, and the terms rise to their sup */
S.monotone = () => {
  const ox = 148, oy = 104, u = 44, f = x => Math.sqrt(2 + x), P = (x, y) => [ox + x * u, oy - y * u];
  const its = [0]; for (let i = 0; i < 6; i++) its.push(f(its[i]));
  const web = []; let x = 0; web.push(P(0, 0));
  for (let i = 0; i < 6; i++) { const y = f(x); web.push(P(x, y)); web.push(P(y, y)); x = y; }
  const fp = P(2, 2), tt = i => .14 + i * .07;
  return <Act>
    <Axes x0={ox} y0={2} x1={ox + 2.4 * u} y1={oy} />
    <path d={`M${ox},${oy}L${n1(ox + 2.3 * u)},${n1(oy - 2.3 * u)}`} className="sn dash" />
    <Draw d={poly(samp(f, 0, 2.3, 30).map(([a, b]) => P(a, b)))} c={1} t0={.03} t1={.14} w />
    <Draw d={poly(web)} c={2} t0={.14} t1={.58} />
    <Comet path={poly(web)} c={2} t0={.14} t1={.58} at={fp} />
    <path d={`M30,${n1(fp[1])}H118`} className="s2 dash" />
    {its.map((v, i) => <Show key={i} t0={i ? tt(i) : .06}><Bump x={36 + i * 13} y={oy - v * u} at={i ? tt(i) : .06}><Pt x={36 + i * 13} y={oy - v * u} r={3.4} /></Bump></Show>)}
    <Hit x={fp[0]} y={fp[1]} at={.6} r={16} />
  </Act>;
};

/* Cauchy: no limit in sight, yet any two late terms are close; the window that holds them keeps shrinking */
S.cauchy = () => {
  const xs = Array.from({ length: 16 }, (_, i) => 36 + i * 16.5), ys = xs.map((_, i) => 54 + (i % 2 ? 1 : -1) * 40 * Math.pow(.78, i) + 6 * Math.pow(.8, i));
  const st = [[5, .12, .2], [9, .36, .44]];
  const boxOf = n => { const v = ys.slice(n); return [xs[n] - 7, Math.min(...v) - 6, 296 - xs[n] + 7, Math.max(...v) - Math.min(...v) + 12]; };
  const kf = [[0, boxOf(st[0][0])], ...chain([[st[1][1], st[1][2], e => boxOf(st[0][0]).map((v, j) => lerp(v, boxOf(st[1][0])[j], e))]])];
  const hops = [[5, 11, .2], [7, 13, .27], [9, 14, .48], [11, 15, .55]];
  return <Act>
    <Show t0={.1}><BoxAnim kf={kf} cls="t1" r={6} style={{ strokeOpacity: .5 }} /></Show>
    {xs.map((x, i) => <Show key={i} t0={.01 + i * .007}><Pt x={x} y={ys[i]} r={3.2} />{i >= 9 ? <Over t0={.6}><Pt x={x} y={ys[i]} r={3.6} c={3} /></Over> : null}</Show>)}
    {hops.map(([m, n, t], k) => { const d = `M${n1(xs[m])},${n1(ys[m])}Q${n1((xs[m] + xs[n]) / 2)},${n1(Math.min(ys[m], ys[n]) - 26)} ${n1(xs[n])},${n1(ys[n])}`;
      return <g key={k}><Show t0={t} t1={t + .14} pre><path d={d} className="s3 dash" /></Show><Comet path={d} c={3} t0={t} t1={t + .1} /></g>; })}
    <Hit x={(xs[13] + xs[15]) / 2} y={54} c={3} at={.62} r={20} />
  </Act>;
};

/* Bolzano-Weierstrass: halve the range, keep the half with infinitely many terms, and a convergent subsequence appears */
S.subseq = () => {
  const xs = Array.from({ length: 17 }, (_, i) => 50 + i * 14.5);
  const ys = xs.map((_, i) => i % 2 ? 82 + 10 * Math.sin(i * 2.1) : (i % 4 === 0 ? 24 + 6 * Math.pow(.7, i / 4) : 42 - 4 * Math.pow(.8, i / 4)));
  const sub = xs.map((_, i) => i).filter(i => i % 4 === 0), lim = 24;
  const bk = [[0, [24, 10, 10, 92]], ...chain([[.16, .26, e => [24, 10, 10, lerp(92, 46, e)]], [.34, .44, e => [24, lerp(10, 16, e), 10, lerp(46, 18, e)]]])];
  return <Act>
    <BoxAnim kf={bk} cls="t5" r={3} />
    {xs.map((x, i) => <g key={i}>
      <Show t0={.01 + i * .006}><Pt x={x} y={ys[i]} r={3.1} /></Show>
      {i % 2 === 0 ? <Over t0={.27} t1={sub.includes(i) ? null : .44}><Pt x={x} y={ys[i]} r={3.5} c={5} /></Over> : null}
      {sub.includes(i) ? <Over t0={.46}><Bump x={x} y={ys[i]} at={.46}><Pt x={x} y={ys[i]} r={3.8} c={2} /></Bump></Over> : null}
    </g>)}
    <Draw d={poly(sub.map(i => [xs[i], ys[i]]).concat([[296, lim]]))} c={2} t0={.48} t1={.62} />
    <Hit x={xs[16]} y={ys[16]} at={.63} r={16} />
  </Act>;
};

/* Series: each term is a block; stacked, the partial sums climb towards the sum */
S.series = () => {
  const hs = [40, 20, 10, 5, 2.5, 1.25, .62], base = 98, cx = 250, w = 20, tt = k => .14 + k * .065;
  let acc = 0;
  return <Act>
    <path d={`M24,${base}H296`} className="ax" />
    <path d={`M${cx - 18},${base - 80}H${cx + w + 18}`} className="s2 dash" />
    {hs.map((h, k) => { const x = 40 + k * 26, dy = -acc; acc += h;
      return <Slide key={k} kf={[[0, "0 0"], [tt(k), "0 0"], [tt(k) + .07, `${cx - x} ${n1(dy)}`]]}><rect x={x} y={n1(base - h)} width={w} height={h} rx={h > 4 ? 3 : .5} className={k % 2 ? "t5" : "t1"} /></Slide>; })}
    <Hit x={cx + w / 2} y={base - 80} at={.62} r={16} />
  </Act>;
};

/* Comparison test: termwise below a convergent series, so its own pile stays below the cap too */
S.compare = () => {
  const n = 6, base = 98, b = k => 30 / Math.pow(k + 1, 1.25), a = k => b(k) * (.55 + .1 * Math.sin(k * 2));
  let sb = 0, sa = 0; const SB = [], SA = [];
  for (let k = 0; k < n; k++) { sb += b(k); sa += a(k); SB.push(sb); SA.push(sa); }
  const tt = k => .14 + k * .075, cap = base - SB[n - 1] * 1.05 - 6;
  const col = (S2, x, cls) => <BoxAnim cls={cls} r={3} kf={[[0, [x, base, 20, 0]], ...chain(S2.map((v, k) => [tt(k), tt(k) + .06, e => { const h = lerp(k ? S2[k - 1] : 0, v, e) * 1.05; return [x, base - h, 20, h]; }, 6]))]} />;
  return <Act>
    <path d={`M24,${base}H296`} className="ax" />
    {Array.from({ length: n }, (_, k) => <Show key={k} t0={.02 + k * .02}>
      <rect x={36 + k * 26} y={n1(base - b(k) * 1.6)} width="18" height={n1(b(k) * 1.6)} rx="3" className="t5" />
      <rect x={40 + k * 26} y={n1(base - a(k) * 1.6)} width="10" height={n1(a(k) * 1.6)} rx="2" className="f1" /></Show>)}
    <path d={`M${206},${n1(cap)}H290`} className="s2 dash" />
    {col(SB, 222, "t5")}
    {col(SA, 256, "t1")}
    <Over t0={.6}><rect x="256" y={n1(base - SA[n - 1] * 1.05)} width="20" height={n1(SA[n - 1] * 1.05)} rx="3" className="t3" /></Over>
    <Hit x={266} y={base - SA[n - 1] * 1.05} c={3} at={.6} r={14} />
  </Act>;
};

/* Ratio test: a steady ratio below 1 shrinks the terms away; above 1 they blow up */
S.ratio = () => {
  const row = (y, r0, q, n) => { const out = []; let r = r0, x = 36 + r0; for (let i = 0; i < n; i++) { out.push([x, y, r]); const nr = r * q; x += r + nr + 9; r = nr; } return out; };
  const top = row(30, 15, .62, 7), bot = row(82, 4.5, 1.42, 6), tt = i => .12 + i * .075;
  return <Act>
    {top.map(([x, y, r], i) => <Show key={i} t0={tt(i)}><Bump x={x} y={y} at={tt(i)} k={1.15}><circle cx={n1(x)} cy={y} r={n1(r)} className="t1" /></Bump></Show>)}
    {bot.map(([x, y, r], i) => <Show key={i} t0={tt(i) + .02}><Bump x={x} y={y} at={tt(i) + .02} k={1.15}><circle cx={n1(x)} cy={y} r={n1(r)} className={i === bot.length - 1 ? "t4" : "t5"} /></Bump></Show>)}
    <Over t0={.62}>{top.map(([x, y, r], i) => <circle key={i} cx={n1(x)} cy={y} r={n1(r)} className="t3" />)}</Over>
    <Hit x={top[top.length - 1][0] + 8} y={30} c={3} at={.62} r={12} />
    <Hit x={bot[bot.length - 1][0]} y={82} c={4} at={.56} r={22} />
  </Act>;
};

/* Integral test: the area under a decreasing curve and the sum of the rectangles over it rise together */
S.integral = () => {
  const X = x => 26 + x * 38, Y = v => 98 - v * 78, f = x => 1 / x, cl = UID + "ig";
  const rects = [1, 2, 3, 4, 5, 6].map(n => [X(n), Y(f(n)), 38, 98 - Y(f(n))]);
  const area = poly(samp(x => Y(f(x)), 1, 7.2, 40).map(([x, y]) => [X(x), y])) + `L${n1(X(7.2))},98L${X(1)},98Z`;
  return <Act>
    <defs><clipPath id={cl}>{Att("rect", { x: X(1), y: 0, width: still() ? X(7.2) - X(1) : 0, height: 110 }, "width", [[0, 0], ...chain([[.36, .6, e => n1(lerp(0, X(7.2) - X(1), e))]])])}</clipPath></defs>
    <Axes x0={X(1) - 4} y0={6} x1={298} y1={98} />
    {rects.map(([x, y, w, h], i) => <Show key={i} t0={.14 + i * .035}><rect x={n1(x)} y={n1(y)} width={w} height={n1(h)} rx="2" className="t5" /></Show>)}
    <path d={area} className="f2" opacity=".3" clipPath={`url(#${cl})`} />
    <Draw d={poly(samp(x => Y(f(x)), 1, 7.2, 40).map(([x, y]) => [X(x), y]))} c={1} t0={.04} t1={.2} w />
    <Comet path={poly(samp(x => Y(f(x)), 1, 7.2, 40).map(([x, y]) => [X(x), y]))} c={2} t0={.36} t1={.6} />
    <Hit x={X(7.2)} y={Y(f(7.2))} at={.62} r={14} />
  </Act>;
};

/* Alternating series: partial sums hop back and forth with shrinking steps and close in on the sum */
S.alternating = () => {
  const y = 58, X = v => 40 + v * 240, sums = [0]; for (let n = 1; n <= 9; n++) sums.push(sums[n - 1] + (n % 2 ? 1 : -1) / n);
  const lim = Math.LN2, tt = k => .1 + k * .056;
  return <Act>
    <path d={`M24,${y}H296`} className="ax" />
    <path d={`M${n1(X(lim))},${y - 44}V${y + 44}`} className="s2 dash" />
    <Pt x={X(0)} y={y} r={3.4} />
    {sums.slice(1).map((s, k) => { const a = X(sums[k]), b = X(s), up = s > sums[k], h = Math.min(40, Math.abs(b - a) * .45) * (up ? 1 : -1), d = arc(a, b, y, h);
      return <g key={k}><Draw d={d} c={up ? 1 : 5} t0={tt(k)} t1={tt(k + 1)} dash /><Comet path={d} c={up ? 1 : 5} t0={tt(k)} t1={tt(k + 1)} r={3.2} />
        <Show t0={tt(k + 1) - .01}><Pt x={b} y={y} r={2.8} c={up ? 1 : 5} /></Show></g>; })}
    <Show t0={.62}><Dot x={X(lim)} y={y} c={2} r={4.5} /></Show>
    <Hit x={X(lim)} y={y} at={.62} r={16} />
  </Act>;
};

/* e: two roads, (1 + 1/n)^n and the sum of 1/k!, both climb to the same ceiling */
S.e = () => {
  const base = 100, H2 = v => (v - 1.75) * 84, n = 7, tt = k => .1 + k * .065;
  const A = Array.from({ length: n }, (_, k) => Math.pow(1 + 1 / (k + 1), k + 1));
  const B = []; let s = 1, f = 1; for (let k = 1; k <= n; k++) { f *= k; s += 1 / f; B.push(s); }
  const top = base - H2(Math.E);
  const bar = (x, v, t, cls) => <BoxAnim cls={cls} r={3} kf={[[0, [x, base, 13, 0]], ...chain([[t, t + .08, e => [x, base - H2(v) * e, 13, H2(v) * e], 6]])]} />;
  return <Act>
    <path d={`M24,${base}H296`} className="ax" />
    <path d={`M24,${n1(top)}H284`} className="s2 dash" />
    <Txt x={292} y={top + 4} s={13} c={2} b>e</Txt>
    {A.map((v, k) => <g key={k}>{bar(36 + k * 34, v, tt(k), "t1")}{bar(51 + k * 34, B[k], tt(k) + .02, "t5")}</g>)}
    <Hit x={57 + 6 * 34} y={top} at={.62} r={14} />
  </Act>;
};

/* Rearrangements: reorder the plus and minus terms and the partial sums can be steered to any target */
S.rearrange = () => {
  const y = 58, pos = [], neg = []; for (let k = 1; k < 40; k++) { if (k % 2) pos.push(1 / Math.sqrt(k)); else neg.push(-1 / Math.sqrt(k)); }
  const T1 = .35, T2 = 1.55, hops = []; let s = 0, ip = 0, ineg = 0;
  const go = (T, m) => { for (let i = 0; i < m; i++) { const v = s <= T ? pos[ip++] : neg[ineg++]; hops.push([s, s + v]); s += v; } };
  go(T1, 6); go(T2, 7);
  const TT = (hops[hops.length - 1][0] + hops[hops.length - 1][1]) / 2;
  const vals = [0, ...hops.map(h => h[1]), T1, T2], lo = Math.min(...vals), hi = Math.max(...vals);
  const X = v => 40 + (v - lo) / (hi - lo) * 240, tt = k => .1 + k * (.5 / hops.length), mid = .1 + 6 * (.5 / hops.length);
  return <Act>
    <path d={`M24,${y}H296`} className="ax" />
    <Slide kf={[[0, "0 0"], [mid - .04, "0 0"], [mid + .02, `${n1(X(TT) - X(T1))} 0`]]}><path d={`M${n1(X(T1))},${y - 44}V${y + 44}`} className="s2 dash" /></Slide>
    <Pt x={X(0)} y={y} r={3.4} />
    {hops.map(([a, b], k) => { const up = b > a, d = arc(X(a), X(b), y, Math.min(36, Math.abs(X(b) - X(a)) * .5) * (up ? 1 : -1));
      return <g key={k}><Show t0={tt(k)}><path d={d} className={(up ? "s3" : "s4") + " dash"} opacity={k < 6 ? .35 : .8} /></Show><Comet path={d} c={up ? 3 : 4} t0={tt(k)} t1={tt(k + 1)} r={3} /></g>; })}
    <Show t0={.6}><Dot x={X(TT)} y={y} c={2} r={4.5} /></Show>
    <Hit x={X(TT)} y={y} at={.62} r={16} />
  </Act>;
};

/* epsilon-delta: shrink the window around c until the graph over it stays inside the band around f(c) */
S.cont = () => {
  const f = x => 56 - 34 * Math.tanh((x - 160) / 52) + 6 * Math.sin((x - 160) / 18), c = 160, fc = f(c), eps = 13, cl = UID + "ed";
  const ds = [64, 36, 16], ts = [[.12, .2], [.3, .38], [.46, .54]];
  const kf = [[0, [c - ds[0], 4, 2 * ds[0], 102]], ...chain(ds.map((d, k) => [ts[k][0], ts[k][1], e => { const w = lerp(k ? ds[k - 1] : ds[0], d, e); return [c - w, 4, 2 * w, 102]; }]))];
  const cur = poly(samp(f, 30, 292, 60));
  return <Act>
    <defs><clipPath id={cl}><BoxAnim kf={kf} cls="" /></clipPath></defs>
    <rect x="24" y={n1(fc - eps)} width="272" height={2 * eps} className="t2" opacity=".7" style={{ strokeOpacity: .5 }} />
    <BoxAnim kf={kf} cls="t1" r={4} style={{ strokeOpacity: .5 }} />
    <path d={`M${c},4V106`} className="sn dash" />
    <Draw d={cur} c={1} t0={.02} t1={.14} />
    <g clipPath={`url(#${cl})`}><path d={cur} className="s4 w3" /><Over t0={.55}><path d={cur} className="s3 w3" /></Over></g>
    <Pt x={c} y={fc} r={3.8} c={2} />
    <Over t0={.56}><rect x={c - 16} y={n1(fc - eps)} width="32" height={2 * eps} rx="3" className="s3 w3" /></Over>
    <Hit x={c} y={fc} c={3} at={.56} r={22} />
  </Act>;
};

/* Building continuous functions: add g on top of f point by point and the sum is continuous too */
S.algcont = () => {
  const base = 100, hf = x => 26 + 9 * Math.sin(x / 26), hg = x => 15 + 9 * Math.cos(x / 21), xs = [60, 100, 140, 180, 220, 260];
  const F = poly(samp(x => base - hf(x), 30, 290, 50)), G = poly(samp(x => base - hg(x), 30, 290, 50)), SUM = poly(samp(x => base - hf(x) - hg(x), 30, 290, 50));
  return <Act>
    <path d={`M24,${base}H296`} className="ax" />
    <Draw d={G} c={5} t0={.03} t1={.16} />
    <Draw d={F} c={1} t0={.06} t1={.2} w />
    {xs.map((x, i) => { const t = .22 + i * .04;
      return <g key={i}><Slide kf={[[0, "0 0"], [t, "0 0"], [t + .1, `0 ${n1(-hf(x))}`]]}><Show t0={.18}><path d={`M${x},${base}V${n1(base - hg(x))}`} className="s5 w3" /></Show></Slide>
        <Show t0={t + .1}><Bump x={x} y={base - hf(x) - hg(x)} at={t + .1}><Pt x={x} y={base - hf(x) - hg(x)} r={3.6} c={2} /></Bump></Show></g>; })}
    <Draw d={SUM} c={2} t0={.48} t1={.62} w />
    <Hit x={290} y={base - hf(290) - hg(290)} at={.63} r={14} />
  </Act>;
};

/* Sequential continuity: inputs close in on c; on a continuous graph the outputs close in on f(c), across a jump they do not */
S.seqcont = () => {
  const ax = 75, by = 100, xa = [32, 118, 50, 100, 64, 86, 70, 80], f1 = x => 64 - 30 * Math.sin((x - 30) / 40);
  const cR = 236, low = 74, high = 32, f2 = x => x < cR ? low - (x - 190) * .25 : high - (x - cR) * .25;
  const xb = [186, 200, 212, 222, 229, 233];
  const tt = (i, s) => s + i * .055;
  return <Act>
    <path d={`M24,${by}H146`} className="ax" /><path d={`M174,${by}H296`} className="ax" />
    <Draw d={poly(samp(f1, 30, 146, 40))} c={1} t0={.02} t1={.14} w />
    <path d={`M${ax},${by}V${n1(f1(ax))}`} className="sn dash" />
    {xa.map((x, i) => <Show key={i} t0={.12 + i * .045}><path d={`M${x},${by}V${n1(f1(x))}`} className="s1 thin" /><Pt x={x} y={by} r={2.8} /><Pt x={x} y={f1(x)} r={3} c={3} /></Show>)}
    <Hit x={ax} y={f1(ax)} c={3} at={.5} r={14} />
    <Show t0={.5}><Dot x={ax} y={f1(ax)} c={3} r={4} /></Show>
    <Draw d={poly(samp(f2, 174, cR - .5, 20))} c={5} t0={.04} t1={.14} w />
    <Draw d={poly(samp(f2, cR, 296, 20))} c={5} t0={.08} t1={.16} w />
    <circle cx={cR} cy={n1(f2(cR - .01))} r="3.6" className="s5" style={{ fill: "var(--surface)" }} /><Pt x={cR} y={f2(cR)} r={3.6} c={5} />
    {xb.map((x, i) => <Show key={i} t0={tt(i, .26)}><path d={`M${x},${by}V${n1(f2(x))}`} className="s5 thin" /><Pt x={x} y={by} r={2.8} c={5} /><Pt x={x} y={f2(x)} r={3} c={4} /></Show>)}
    <Hit x={cR} y={f2(cR - .01)} c={4} at={.62} r={14} />
  </Act>;
};

/* Intermediate Value Theorem: a continuous path from below the level to above it must cross it */
S.ivt = () => {
  const a = 46, b = 286, lv = 56, f = x => 90 - 74 * ((x - a) / (b - a)) + 15 * Math.sin((x - a) / 30);
  let c = a; for (let x = a; x <= b; x += .25) if (f(x) <= lv) { c = x; break; }
  const pts = samp(f, a, b, 60), toC = poly(samp(f, a, c, 30));
  return <Act>
    <path d={`M24,${lv}H296`} className="s2 dash" />
    <path d={`M24,104H296`} className="ax" />
    <Draw d={poly(pts)} c={1} t0={.04} t1={.3} w />
    <Pt x={a} y={f(a)} r={4} c={4} /><Pt x={b} y={f(b)} r={4} c={3} />
    <Comet path={toC} c={2} t0={.34} t1={.58} at={[c, lv]} />
    <Show t0={.6}><path d={`M${n1(c)},${lv}V104`} className="s2 w3" /><Pt x={c} y={104} r={3.4} c={2} /></Show>
    <Hit x={c} y={lv} at={.6} r={18} />
  </Act>;
};

/* Extreme Value Theorem: on a closed interval a level line sinks onto the maximum and another rises onto the minimum */
S.evt = () => {
  const a = 50, b = 270, f = x => 56 - 30 * Math.sin((x - a) / 38) + 4 * Math.cos((x - a) / 13);
  let mx = a, mn = a; for (let x = a; x <= b; x += .5) { if (f(x) < f(mx)) mx = x; if (f(x) > f(mn)) mn = x; }
  return <Act>
    <path d={`M24,104H296`} className="ax" />
    <path d={`M${a},98V106M${b},98V106`} className="s1 w3" />
    <Draw d={poly(samp(f, a, b, 60))} c={1} t0={.04} t1={.22} w />
    <Pt x={a} y={f(a)} r={3.6} /><Pt x={b} y={f(b)} r={3.6} />
    <Slide kf={[[0, `0 ${n1(4 - f(mx))}`], [.22, `0 ${n1(4 - f(mx))}`], [.48, "0 0"]]}><path d={`M24,${n1(f(mx))}H296`} className="s3 dash" /></Slide>
    <Slide kf={[[0, `0 ${n1(106 - f(mn))}`], [.32, `0 ${n1(106 - f(mn))}`], [.6, "0 0"]]}><path d={`M24,${n1(f(mn))}H296`} className="s4 dash" /></Slide>
    <Show t0={.48}><Dot x={mx} y={f(mx)} c={3} r={4} /></Show>
    <Show t0={.6}><Dot x={mn} y={f(mn)} c={4} r={4} /></Show>
    <Hit x={mx} y={f(mx)} c={3} at={.48} r={14} />
    <Hit x={mn} y={f(mn)} c={4} at={.6} r={14} />
  </Act>;
};

/* Intervals, polynomials and inverses: an odd-degree polynomial must cross zero; a strictly increasing function mirrors into its inverse */
S.inverse = () => {
  const p = x => 56 - .00012 * Math.pow(x - 84, 3) - .25 * (x - 84);
  let r = 30; for (let x = 30; x < 140; x += .25) if (p(x) >= 56 !== p(30) >= 56) { r = x; break; }
  const ox = 178, oy = 102, s = 94, g = t => Math.pow(t, 2.2) * .9 + .05 * t, P = (u, v) => [ox + u * s, oy - v * s];
  const F = samp(g, 0, 1, 30).map(([u, v]) => P(u, v)), G = samp(g, 0, 1, 30).map(([u, v]) => P(v, u));
  const pick = [.45, .7, .88];
  return <Act>
    <path d={`M24,56H146`} className="ax" />
    <Draw d={poly(samp(p, 30, 140, 50))} c={1} t0={.03} t1={.22} w />
    <Show t0={.24}><Dot x={r} y={56} c={2} r={4} /></Show><Hit x={r} y={56} at={.24} r={13} />
    <Axes x0={ox} y0={6} x1={ox + s + 4} y1={oy} />
    <path d={`M${ox},${oy}L${ox + s},${oy - s}`} className="sn dash" />
    <Draw d={poly(F)} c={1} t0={.06} t1={.24} w />
    {pick.map((u, i) => { const A = P(u, g(u)), B = P(g(u), u), d = `M${n1(A[0])},${n1(A[1])}L${n1(B[0])},${n1(B[1])}`;
      return <g key={i}><Show t0={.3 + i * .04} t1={.7} pre><path d={d} className="s5 thin" /></Show><Comet path={d} c={5} t0={.3 + i * .04} t1={.44 + i * .04} r={3} /></g>; })}
    <Draw d={poly(G)} c={5} t0={.42} t1={.6} w />
    <Hit x={P(g(1), 1)[0]} y={P(g(1), 1)[1]} c={5} at={.62} r={12} />
  </Act>;
};

/* Constructing R from Q: rationals close in from both sides on a gap, and the cut fills it with a new real */
S.construct = () => {
  const y = 58, c = 186, L = [70, 120, 150, 166, 175, 180, 183], R = [292, 240, 214, 200, 193, 189.5];
  const all = [36, 52, 70, 88, 104, 120, 136, 150, 160, 166, 175, 180, 183, 189.5, 193, 200, 214, 228, 240, 262, 278, 292];
  const tt = (i, s) => s + i * .055;
  return <Act>
    <path d={`M24,${y}H296`} className="ax" />
    {all.map((x, i) => <Show key={i} t0={.01 + i * .006}><Pt x={x} y={y} r={2.6} c={3} /></Show>)}
    <Show t1={.6} pre><circle cx={c} cy={y} r="4.2" className="s2 dash" style={{ fill: "var(--surface)" }} /></Show>
    {L.slice(1).map((x, i) => <Comet key={"l" + i} path={arc(L[i], x, y, 16)} c={1} t0={tt(i, .14)} t1={tt(i + 1, .14)} r={3} />)}
    {R.slice(1).map((x, i) => <Comet key={"r" + i} path={arc(R[i], x, y, -16)} c={5} t0={tt(i, .16)} t1={tt(i + 1, .16)} r={3} />)}
    <Show t0={.6}><Bump x={c} y={y} at={.6}><Dot x={c} y={y} c={2} r={4.6} /></Bump></Show>
    <Hit x={c} y={y} at={.6} r={18} />
  </Act>;
};

/* ---------- MA138 Sets and Numbers scenes (25 Nov 2026): one per lesson, same stage, loop, colours and moves ---------- */
const circ = (cx, cy, r) => `M${n1(cx - r)},${n1(cy)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;
const ring = (cx, cy, r, n, a0) => Array.from({ length: n }, (_, k) => { const a = (a0 == null ? -90 : a0) * Math.PI / 180 + 2 * Math.PI * k / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const seg = (p, q) => `M${n1(p[0])},${n1(p[1])}L${n1(q[0])},${n1(q[1])}`;
const bend = (p, q, h) => `M${n1(p[0])},${n1(p[1])}Q${n1((p[0] + q[0]) / 2)},${n1((p[1] + q[1]) / 2 - h)} ${n1(q[0])},${n1(q[1])}`;

/* Sets and subsets: every element of one set is found in the other, then the other way round; double inclusion gives equality */
S.subsets = () => {
  const A = [[60, 36], [96, 30], [74, 64], [104, 78]], B = [[230, 72], [266, 36], [248, 56], [276, 80]];
  const t1 = i => .12 + i * .05, t2 = i => .36 + i * .05;
  return <Act>
    <rect x="38" y="14" width="88" height="82" rx="22" className="t1" />
    <rect x="194" y="14" width="98" height="82" rx="22" className="t5" />
    {A.map((p, i) => <g key={"a" + i}>
      <Pt x={p[0]} y={p[1]} r={3.6} />
      <Comet path={bend(p, B[i], 26)} c={1} t0={t1(i)} t1={t1(i) + .1} r={3} />
      <Over t0={t1(i) + .1}><Pt x={B[i][0]} y={B[i][1]} r={4} c={3} /></Over>
    </g>)}
    {B.map((p, i) => <g key={"b" + i}>
      <Show t1={t1(i) + .1} pre><Pt x={p[0]} y={p[1]} r={3.6} c={5} /></Show>
      <Comet path={bend(p, A[i], -26)} c={5} t0={t2(i)} t1={t2(i) + .1} r={3} />
      <Over t0={t2(i) + .1}><Pt x={A[i][0]} y={A[i][1]} r={4} c={3} /></Over>
    </g>)}
    <Over t0={.58}><rect x="38" y="14" width="88" height="82" rx="22" className="t3" /><rect x="194" y="14" width="98" height="82" rx="22" className="t3" /></Over>
    <Hit x={160} y={55} at={.6} r={18} />
  </Act>;
};

/* Power sets: the subsets of a three-element set, each shown as in/out slots, build up the Hasse diagram level by level */
S.powerset = () => {
  const L = [[[0, 0, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 1, 0], [1, 0, 1], [0, 1, 1]], [[1, 1, 1]]];
  const ys = [97, 70, 43, 15], xs = n => n === 1 ? [160] : [96, 160, 224], tl = [.04, .16, .28, .4];
  const pos = L.map((lv, i) => lv.map((_, j) => [xs(lv.length)[j], ys[i]]));
  const edges = [];
  L.forEach((lv, i) => { if (i === 3) return; lv.forEach((s, j) => L[i + 1].forEach((t, k) => { if (s.every((v, m) => !v || t[m])) edges.push([i, j, k]); })); });
  const path = `M${pos[0][0][0]},${ys[0] - 6}L${pos[1][0][0]},${ys[1] + 6}L${pos[1][0][0]},${ys[1] - 6}L${pos[2][0][0]},${ys[2] + 6}L${pos[2][0][0]},${ys[2] - 6}L${pos[3][0][0]},${ys[3] + 6}`;
  return <Act>
    {edges.map(([i, j, k], e) => <Draw key={e} d={seg([pos[i][j][0], ys[i] - 6], [pos[i + 1][k][0], ys[i + 1] + 6])} c={1} t0={tl[i] + .04} t1={tl[i] + .12} />)}
    {L.map((lv, i) => lv.map((s, j) => { const [x, y] = pos[i][j];
      return <Show key={i + "-" + j} t0={tl[i]}><Bump x={x} y={y} at={tl[i]} k={1.15}>
        <rect x={x - 17} y={y - 6} width="34" height="12" rx="6" className={i === 3 ? "tile" : "tile"} />
        {s.map((v, m) => <circle key={m} cx={x - 9 + m * 9} cy={y} r="2.6" className={v ? "f1" : "sn"} />)}
      </Bump></Show>; }))}
    <Comet path={path} c={2} t0={.44} t1={.6} r={3.4} />
    <Over t0={.6}><rect x={143} y={9} width="34" height="12" rx="6" className="t2" /></Over>
    <Hit x={160} y={15} at={.6} r={16} />
  </Act>;
};

/* Cantor: read the diagonal, flip every entry, and the new row differs from every listed row */
S.cantor = () => {
  const M = [[1, 0, 1, 1], [0, 0, 1, 0], [1, 1, 1, 0], [0, 1, 0, 0]], x0 = 128, st = 20, y0 = 10, yc = 92;
  const cx = j => x0 + j * st, cy = i => y0 + i * 18, tt = i => .16 + i * .1;
  const cell = (x, y, on, cls) => <rect x={x - 7} y={y - 6} width="14" height="12" rx="3" className={on ? cls : "tile"} />;
  return <Act>
    {M.map((row, i) => <Show key={i} t0={.02 + i * .02}>
      <Pt x={96} y={cy(i)} r={3.2} /><path d={`M102,${cy(i)}H114`} className="s1 thin" />
      {row.map((v, j) => <g key={j}>{cell(cx(j), cy(i), v, "t1")}</g>)}
    </Show>)}
    <path d={`M114,${yc - 13}H210`} className="ax" />
    <Show t0={.12}><Pt x={96} y={yc} r={3.6} c={2} /><path d={`M102,${yc}H114`} className="s2 thin" /></Show>
    {M.map((row, i) => <g key={"d" + i}>
      <Show t0={tt(i)}><Bump x={cx(i)} y={cy(i)} at={tt(i)} k={1.25}><rect x={cx(i) - 8} y={cy(i) - 7} width="16" height="14" rx="3.5" className="s2 w3" /></Bump></Show>
      <Comet path={`M${cx(i)},${cy(i)}L${cx(i)},${yc}`} c={2} t0={tt(i)} t1={tt(i) + .07} r={2.6} />
      <Show t0={tt(i) + .07}>{cell(cx(i), yc, !row[i], "t2")}{row[i] ? <rect x={cx(i) - 7} y={yc - 6} width="14" height="12" rx="3" className="s2" /> : null}</Show>
    </g>)}
    {M.map((_, i) => <Hit key={"h" + i} x={cx(i)} y={cy(i)} c={4} at={.6} r={9} />)}
    <Hit x={cx(1.5)} y={yc} at={.6} r={16} />
  </Act>;
};

/* Graphical relations: a vertical line meets a graph exactly once, but meets a circle twice */
S.graphical = () => {
  const f = x => 92 - 66 * Math.pow((x - 87) / 63, 2), cx = 232, cy = 56, R = 34;
  const xa = e => lerp(32, 142, e), xb = e => lerp(206, 258, e), dy = x => Math.sqrt(Math.max(0, R * R - (x - cx) * (x - cx)));
  const A0 = .12, A1 = .34, B0 = .38, B1 = .58;
  const kx = (t0, t1, fx) => [[0, n1(fx(0))], ...smp(t0, t1, e => n1(fx(e)), 18)];
  return <Act>
    <path d="M24,98H152" className="ax" />
    <Draw d={poly(samp(f, 26, 148, 40))} c={1} t0={.02} t1={.12} w />
    <Draw d={circ(cx, cy, R)} c={5} t0={.04} t1={.16} w />
    <Show t0={A0 - .03} t1={A1 + .04} pre><Slide kf={[[0, "0 0"], ...smp(A0, A1, e => n1(xa(e) - 32) + " 0", 18)]} l><path d="M32,6V104" className="s2 dash" /></Slide></Show>
    <Show t0={A0 - .03}>{Att("circle", { cx: n1(xa(still() ? 1 : 0)), cy: n1(f(xa(still() ? 1 : 0))), r: 4, className: "f3" }, "cx", kx(A0, A1, xa), <K a="cy" kf={kx(A0, A1, e => f(xa(e)))} l />)}</Show>
    <Show t0={B0 - .03} t1={B1 + .04} pre><Slide kf={[[0, "0 0"], ...smp(B0, B1, e => n1(xb(e) - 206) + " 0", 18)]} l><path d="M206,6V104" className="s2 dash" /></Slide></Show>
    {[-1, 1].map(sg => <Show key={sg} t0={B0 - .03}>{Att("circle", { cx: n1(xb(still() ? 1 : 0)), cy: n1(cy + sg * dy(xb(still() ? 1 : 0))), r: 4, className: "f4" }, "cx", kx(B0, B1, xb), <K a="cy" kf={kx(B0, B1, e => cy + sg * dy(xb(e)))} l />)}</Show>)}
    <Hit x={xb(1)} y={cy - dy(xb(1))} c={4} at={.6} r={12} />
    <Hit x={xb(1)} y={cy + dy(xb(1))} c={4} at={.6} r={12} />
  </Act>;
};

/* New sets from old: two sets, their union, and an element landing in the intersection */
S.venn = () => {
  const a = [136, 56], b = [184, 56], r = 40, cl = UID + "vn";
  return <Act>
    <defs><clipPath id={cl}><circle cx={a[0]} cy={a[1]} r={r} /></clipPath></defs>
    <Over t0={.24}><circle cx={a[0]} cy={a[1]} r={r} className="t3" style={{ strokeOpacity: 0 }} /><circle cx={b[0]} cy={b[1]} r={r} className="t3" style={{ strokeOpacity: 0 }} /></Over>
    <Over t0={.44}><circle cx={b[0]} cy={b[1]} r={r} className="t2" clipPath={`url(#${cl})`} style={{ strokeOpacity: 0 }} /></Over>
    <Draw d={circ(a[0], a[1], r)} c={1} t0={.03} t1={.18} w />
    <Draw d={circ(b[0], b[1], r)} c={5} t0={.06} t1={.21} w />
    <Comet path={`M28,30Q90,4 160,56`} c={2} t0={.3} t1={.56} at={[160, 56]} />
    <Hit x={160} y={56} at={.58} r={16} />
  </Act>;
};

/* Composition: f carries X to Y, g carries Y to Z, and g∘f goes straight across */
S.composition = () => {
  const X = [[48, 28], [48, 56], [48, 84]], Y = [[160, 20], [160, 44], [160, 68], [160, 92]], Z = [[272, 36], [272, 76]];
  const f = [0, 2, 3], g = [0, 0, 1, 1];
  return <Act>
    <rect x="34" y="12" width="28" height="88" rx="14" className="t1" /><rect x="146" y="8" width="28" height="96" rx="14" className="t5" /><rect x="258" y="20" width="28" height="72" rx="14" className="tile" />
    {X.map((p, i) => <g key={"x" + i}><Pt x={p[0]} y={p[1]} r={3.4} /><Draw d={seg([p[0] + 6, p[1]], [Y[f[i]][0] - 6, Y[f[i]][1]])} c={1} t0={.06 + i * .03} t1={.18 + i * .03} /></g>)}
    {Y.map((p, i) => <g key={"y" + i}><Pt x={p[0]} y={p[1]} r={3.4} c={5} /><Draw d={seg([p[0] + 6, p[1]], [Z[g[i]][0] - 6, Z[g[i]][1]])} c={5} t0={.2 + i * .025} t1={.32 + i * .025} /></g>)}
    {Z.map((p, i) => <Pt key={"z" + i} x={p[0]} y={p[1]} r={3.4} cls="fn" />)}
    <Comet path={`M54,56L154,68L266,76`} c={2} t0={.34} t1={.52} at={Z[1]} />
    {X.map((p, i) => <Draw key={"c" + i} d={bend([p[0] + 4, p[1] - 4], [Z[g[f[i]]][0] - 4, Z[g[f[i]]][1] - 4], 30 - i * 6)} c={2} t0={.48 + i * .03} t1={.58 + i * .03} dash />)}
    <Over t0={.56}><Pt x={Z[1][0]} y={Z[1][1]} r={4.2} c={2} /></Over>
    <Hit x={Z[1][0]} y={Z[1][1]} at={.56} r={14} />
  </Act>;
};

/* Relations on a set: the diagonal makes it reflexive; reflecting in y = x lands every pair on its partner, so it is symmetric */
S.relprops = () => {
  const P = (i, j) => [104 + i * 28, 98 - j * 21], off = [[0, 2], [1, 3], [3, 4]];
  const all = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) all.push([i, j]);
  return <Act>
    {all.map(([i, j], k) => <Pt key={k} x={P(i, j)[0]} y={P(i, j)[1]} r={1.6} cls="fn" />)}
    {[0, 1, 2, 3, 4].map(i => <Show key={"d" + i} t0={.1 + i * .045}><Bump x={P(i, i)[0]} y={P(i, i)[1]} at={.1 + i * .045}><Pt x={P(i, i)[0]} y={P(i, i)[1]} r={3.8} c={3} /></Bump></Show>)}
    <Draw d={seg(P(-.6, -.6), P(4.6, 4.6))} c={2} t0={.32} t1={.42} dash />
    {off.map(([i, j], k) => <g key={k}>
      <Show t0={.02 + k * .02}><Pt x={P(j, i)[0]} y={P(j, i)[1]} r={3.4} /></Show>
      <Show t0={.02 + k * .02}><Slide kf={[[0, "0 0"], [.42 + k * .04, "0 0"], [.52 + k * .04, `${P(j, i)[0] - P(i, j)[0]} ${P(j, i)[1] - P(i, j)[1]}`]]} fin="0 0"><Pt x={P(i, j)[0]} y={P(i, j)[1]} r={3.4} c={5} /></Slide></Show>
      <Over t0={.56}><Pt x={P(i, j)[0]} y={P(i, j)[1]} r={3.8} c={3} /><Pt x={P(j, i)[0]} y={P(j, i)[1]} r={3.8} c={3} /></Over>
    </g>)}
    <Hit x={P(2, 2)[0]} y={P(2, 2)[1]} at={.6} r={18} />
  </Act>;
};

/* Partitions and quotients: the classes are drawn round, then each class collapses to one point of the quotient */
S.partition = () => {
  const C = [{ c: 1, e: [62, 30, 30, 20], p: [[46, 28], [68, 22], [76, 38]] }, { c: 5, e: [70, 84, 34, 18], p: [[46, 84], [72, 92], [96, 80]] }, { c: 3, e: [144, 56, 24, 30], p: [[138, 36], [150, 56], [140, 76]] }];
  const Q = [[268, 24], [268, 56], [268, 88]];
  return <Act>
    {C.map((g, k) => <g key={k}>
      <Draw d={`M${g.e[0] - g.e[2]},${g.e[1]}a${g.e[2]},${g.e[3]} 0 1,0 ${2 * g.e[2]},0a${g.e[2]},${g.e[3]} 0 1,0 ${-2 * g.e[2]},0`} c={g.c} t0={.1 + k * .05} t1={.24 + k * .05} />
      {g.p.map((p, i) => <g key={i}><Pt x={p[0]} y={p[1]} r={3.3} cls="fn" /><Over t0={.26 + k * .05}><Pt x={p[0]} y={p[1]} r={3.5} c={g.c} /></Over></g>)}
      <Comet path={bend([g.e[0] + g.e[2] - 4, g.e[1]], Q[k], 14)} c={g.c} t0={.38 + k * .05} t1={.5 + k * .05} r={3.2} />
      <Show t0={.5 + k * .05}><Bump x={Q[k][0]} y={Q[k][1]} at={.5 + k * .05}><Dot x={Q[k][0]} y={Q[k][1]} c={2} r={4.2} /></Bump></Show>
    </g>)}
    <path d="M268,10V102" className="ax" />
    <Hit x={268} y={56} at={.62} r={16} />
  </Act>;
};

/* Well-defined: every representative of one class lands on the same output, so the class itself has one output */
S.welldef = () => {
  const R = [[50, 32], [76, 58], [48, 82]], out = [[268, 28], [268, 56], [268, 84]];
  return <Act>
    <Show t1={.52} pre><ellipse cx="60" cy="57" rx="34" ry="42" className="t1" /></Show>
    {out.map((p, i) => <rect key={i} x={p[0] - 9} y={p[1] - 9} width="18" height="18" rx="5" className="tile" />)}
    {R.map((p, i) => <g key={i}>
      <Show t1={.52} pre><Pt x={p[0]} y={p[1]} r={3.6} /></Show>
      <Show t0={.12 + i * .08} t1={.52} pre><path d={bend(p, out[1], 18 - i * 18)} className="s3 dash" /></Show>
      <Comet path={bend(p, out[1], 18 - i * 18)} c={3} t0={.12 + i * .08} t1={.24 + i * .08} r={3} />
    </g>)}
    <Over t0={.36}><rect x={259} y={47} width="18" height="18" rx="5" className="t3" /></Over>
    <Hit x={268} y={56} c={3} at={.36} r={12} />
    <Show t0={.5}><Bump x={60} y={57} at={.5}><Dot x={60} y={57} c={2} r={5} /></Bump></Show>
    <Draw d="M68,57L256,56" c={2} t0={.52} t1={.6} w />
    <Hit x={268} y={56} at={.6} r={16} />
  </Act>;
};

/* Modular arithmetic: adding 3 again and again on a clock of 7 visits every class and returns home */
S.clock = () => {
  const P = ring(160, 56, 44, 7), order = [0, 3, 6, 2, 5, 1, 4, 0], tt = k => .12 + k * .068;
  return <Act>
    <path d={circ(160, 56, 44)} className="sn" opacity=".35" />
    {P.map((p, i) => <Pt key={i} x={p[0]} y={p[1]} r={3.4} cls={i ? "fn" : "f1"} />)}
    {order.slice(1).map((q, k) => { const a = P[order[k]], b = P[q];
      return <g key={k}><Draw d={seg(a, b)} c={1} t0={tt(k)} t1={tt(k + 1)} />
        <Comet path={seg(a, b)} c={1} t0={tt(k)} t1={tt(k + 1)} r={3} />
        {q ? <Show t0={tt(k + 1)}><Bump x={b[0]} y={b[1]} at={tt(k + 1)}><Pt x={b[0]} y={b[1]} r={3.8} c={3} /></Bump></Show> : null}</g>; })}
    <Over t0={.6}><Dot x={P[0][0]} y={P[0][1]} c={2} r={4.4} /></Over>
    <Hit x={P[0][0]} y={P[0][1]} at={.6} r={16} />
  </Act>;
};

/* Boolean operators: two inputs run through TT, TF, FT, FF; the gate's output fills in the lookup column */
S.gates = () => {
  const ph = [[1, 1], [1, 0], [0, 1], [0, 0]], tk = k => .14 + k * .11, out = ph.map(([p, q]) => p || q), col = k => 18 + k * 22;
  const lamp = (x, y, c, on) => <g>{[0, 1, 2, 3].map(k => on(k) ? <Over key={k} t0={tk(k)} t1={k < 3 ? tk(k + 1) : .9}><circle cx={x} cy={y} r="6.5" className={"f" + c} /></Over> : null)}</g>;
  return <Act>
    <path d="M47,38H128M47,76H128M171,57H200" className="ax" />
    <path d="M118,34Q150,34 172,57Q150,80 118,80Q132,57 118,34Z" className="t5" />
    {[38, 76].map(y => <circle key={y} cx="40" cy={y} r="6.5" className="tile" />)}
    <circle cx="208" cy="57" r="7" className="tile" />
    {lamp(40, 38, 1, k => ph[k][0])}{lamp(40, 76, 1, k => ph[k][1])}{lamp(208, 57, 2, k => out[k])}
    <path d="M246,8V104" className="ax" />
    {ph.map((_, k) => <g key={k}><rect x={262} y={col(k) - 8} width="34" height="16" rx="5" className="tile" />
      <Show t0={tk(k) + .05}><Bump x={279} y={col(k)} at={tk(k) + .05}><circle cx="279" cy={col(k)} r="4.5" className={out[k] ? "f2" : "s4 w3"} style={out[k] ? undefined : { fill: "var(--surface)" }} /></Bump></Show></g>)}
    <Hit x={279} y={col(3)} c={4} at={tk(3) + .05} r={12} />
    <Hit x={279} y={56} at={.62} r={18} />
  </Act>;
};

/* Truth tables: the input columns in lexicographic order, then each clause column, until the last column is all true */
S.truthtable = () => {
  const P = [1, 1, 0, 0], Q = [1, 0, 1, 0], I = [1, 0, 1, 1], R = [1, 1, 1, 1], X = [96, 126, 182, 240], Y = [20, 42, 64, 86];
  const mark = (x, y, v, c) => <circle cx={x} cy={y} r="4.2" className={v ? "f" + c : "s" + c} style={v ? undefined : { fill: "var(--surface)" }} />;
  return <Act>
    {Y.map((y, r) => X.map((x, c) => <rect key={r + "-" + c} x={x - 13} y={y - 9} width="26" height="18" rx="5" className="tile" />))}
    <path d="M152,8V98" className="ax" />
    {Y.map((y, r) => <g key={r}>
      <Show t0={.03 + r * .02}>{mark(X[0], y, P[r], 1)}{mark(X[1], y, Q[r], 1)}</Show>
      <Show t0={.18 + r * .045}><Bump x={X[2]} y={y} at={.18 + r * .045}>{mark(X[2], y, I[r], 5)}</Bump></Show>
      <Show t0={.38 + r * .045}><Bump x={X[3]} y={y} at={.38 + r * .045}>{mark(X[3], y, R[r], 2)}</Bump></Show>
    </g>)}
    <Over t0={.6}><rect x={X[3] - 16} y={8} width="32" height="90" rx="8" className="t3" /></Over>
    <Hit x={X[3]} y={53} c={3} at={.6} r={20} />
  </Act>;
};

/* Quantifiers: every x finds its own y; but one fixed y cannot serve every x */
S.quantifier = () => {
  const T = [0, 1, 2, 3, 4].map(i => [64 + i * 48, 20]), B = [0, 1, 2, 3, 4].map(i => [64 + i * 48, 92]), s = [2, 0, 4, 1, 3], b = 2, fail = 3;
  return <Act>
    {T.map((p, i) => <Pt key={"t" + i} x={p[0]} y={p[1]} r={3.6} />)}
    {B.map((p, i) => <Pt key={"b" + i} x={p[0]} y={p[1]} r={3.6} c={5} />)}
    {T.map((p, i) => <g key={i}>
      <Show t0={.1 + i * .05} t1={.44} pre><path d={seg([p[0], p[1] + 5], [B[s[i]][0], B[s[i]][1] - 5])} className="s3 dash" /></Show>
      <Comet path={seg([p[0], p[1] + 5], [B[s[i]][0], B[s[i]][1] - 5])} c={3} t0={.1 + i * .05} t1={.18 + i * .05} r={2.8} />
    </g>)}
    {T.map((p, i) => i === fail ? null : <Draw key={"u" + i} d={seg([B[b][0], B[b][1] - 5], [p[0], p[1] + 6])} c={i === b ? 3 : 2} t0={.44 + i * .025} t1={.5 + i * .025} />)}
    <Show t0={.56}><Bump x={T[fail][0]} y={T[fail][1] + 14} at={.56}><path d={`M${T[fail][0] - 5},${T[fail][1] + 9}l10,10M${T[fail][0] + 5},${T[fail][1] + 9}l-10,10`} className="s4 w3" /></Bump></Show>
    <Hit x={T[fail][0]} y={T[fail][1] + 14} c={4} at={.58} r={14} />
  </Act>;
};

/* Euclid: multiples of each listed prime stop one short of N, so N's prime factor is new */
S.euclidprimes = () => {
  const X = u => 28 + u * 8.2, ps = [2, 3, 5], ry = [18, 36, 54], base = 88, tt = u => .12 + u / 30 * .32;
  return <Act>
    <path d={`M24,${base}H296`} className="ax" />
    {ps.map((p, k) => <g key={k}>
      <path d={`M${X(0)},${ry[k]}H${X(30)}`} className="sn" opacity=".3" />
      {Array.from({ length: 30 / p + 1 }, (_, m) => <Show key={m} t0={tt(m * p) + k * .02}><path d={`M${n1(X(m * p))},${ry[k] - 5}V${ry[k] + 5}`} className={"s" + [1, 5, 3][k]} /></Show>)}
      <Show t0={.02 + k * .02}><Pt x={X(p)} y={base} r={3.6} c={[1, 5, 3][k]} /></Show>
      <Hit x={X(30)} y={ry[k]} c={4} at={.48 + k * .02} r={8} />
    </g>)}
    <path d={`M${n1(X(30))},8V${base + 6}`} className="sn dash" />
    <path d={`M${n1(X(6))},${base - 14}V${base + 10}`} className="s2 dash" />
    <Comet path={`M${n1(X(30))},${base - 22}Q${n1(X(30.5))},${base - 30} ${n1(X(31))},${base}`} c={2} t0={.5} t1={.58} at={[X(31), base]} />
    <Show t0={.58}><Bump x={X(31)} y={base} at={.58}><Dot x={X(31)} y={base} c={2} r={4.5} /></Bump></Show>
    <Hit x={X(31)} y={base} at={.6} r={16} />
  </Act>;
};

/* Contraposition: P implies Q is the same statement as not-Q implies not-P */
S.contrapos = () => {
  const P = [86, 30], Q = [234, 30], nQ = [234, 82], nP = [86, 82];
  return <Act>
    <Dot x={P[0]} y={P[1]} c={1} r={6} /><Dot x={Q[0]} y={Q[1]} c={1} r={6} />
    <Show t0={.3}><Dot x={nQ[0]} y={nQ[1]} c={4} r={6} hollow /><Dot x={nP[0]} y={nP[1]} c={4} r={6} hollow /></Show>
    <Draw d={`M${P[0] + 12},${P[1]}H${Q[0] - 14}`} c={1} t0={.08} t1={.26} w />
    <path d={`M${Q[0] - 20},${P[1] - 5}l6,5l-6,5`} className="s1 w3" />
    <Comet path={`M${P[0] + 12},${P[1]}H${Q[0] - 14}`} c={1} t0={.08} t1={.26} />
    <Draw d={`M${nQ[0] - 12},${nQ[1]}H${nP[0] + 14}`} c={5} t0={.34} t1={.52} w />
    <Show t0={.5}><path d={`M${nP[0] + 20},${nP[1] - 5}l-6,5l6,5`} className="s5 w3" /></Show>
    <Comet path={`M${nQ[0] - 12},${nQ[1]}H${nP[0] + 14}`} c={5} t0={.34} t1={.52} />
    <Draw d="M160,40V72" c={2} t0={.54} t1={.6} dash />
    <Hit x={160} y={56} at={.6} r={16} />
  </Act>;
};

/* Induction: push the first domino and each one knocks over the next */
S.dominoes = () => {
  const n = 8, x = i => 46 + i * 29, w = 9, h = 46, by = 96, tt = i => .16 + i * .055;
  return <Act>
    <path d={`M24,${by}H296`} className="ax" />
    <Comet path={`M8,${by - 30}L${x(0) - 2},${by - 30}`} c={2} t0={.06} t1={.16} />
    {Array.from({ length: n }, (_, i) => <Rot key={i} cx={x(i) + w} cy={by} kf={i < n - 1 ? [[0, 0], [tt(i), 0], [tt(i) + .05, 31]] : [[0, 0], [tt(i), 0], [tt(i) + .07, 84]]}>
      <rect x={x(i)} y={by - h} width={w} height={h} rx="2" className={i === n - 1 ? "t2" : "t1"} /></Rot>)}
    <Hit x={x(n - 1) + w + h - 4} y={by - 6} at={tt(n - 1) + .07} r={14} />
  </Act>;
};

/* Pigeonhole: six pigeons, five holes, so some hole gets two */
S.pigeonhole = () => {
  const hx = i => 62 + i * 49, hy = 82, to = [0, 1, 2, 3, 4, 2], sx = [40, 92, 140, 188, 236, 282], tt = i => .1 + i * .075;
  const rest = i => [hx(to[i]) + (i === 5 ? 8 : 0) - (i === 2 ? 8 : 0), hy];
  return <Act>
    {[0, 1, 2, 3, 4].map(i => <g key={i}><rect x={hx(i) - 20} y={hy - 16} width="40" height="30" rx="7" className="tile" />
      <Over t0={tt(i) + .07} t1={i === 2 ? tt(5) + .07 : null}><rect x={hx(i) - 20} y={hy - 16} width="40" height="30" rx="7" className="t3" /></Over></g>)}
    <Over t0={tt(5) + .07}><rect x={hx(2) - 20} y={hy - 16} width="40" height="30" rx="7" className="t4" /></Over>
    {to.map((h, i) => { const r = rest(i), d = `M${sx[i]},12Q${n1((sx[i] + r[0]) / 2)},${n1(20)} ${n1(r[0])},${n1(r[1])}`;
      return <g key={i}><Show t1={tt(i)} pre><Pt x={sx[i]} y={12} r={3.6} c={i === 5 ? 5 : 1} /></Show>
        <Comet path={d} c={i === 5 ? 5 : 1} t0={tt(i)} t1={tt(i) + .07} at={r} r={3.6} />
        {still() ? null : <Show t0={tt(i) + .07}><Pt x={r[0]} y={r[1]} r={3.6} c={i === 5 ? 5 : 1} /></Show>}</g>; })}
    <Hit x={hx(2)} y={hy} c={4} at={tt(5) + .08} r={20} />
  </Act>;
};

/* Euclidean algorithm: cut the largest squares off a rectangle; the last square's side is the gcd */
S.euclidrect = () => {
  const u = 12, x0 = 34, y0 = 19, sq = [[x0, y0, 6, .12], [x0 + 6 * u, y0, 6, .2], [x0 + 12 * u, y0, 6, .28], [x0 + 18 * u, y0, 3, .44], [x0 + 18 * u, y0 + 3 * u, 3, .52]];
  return <Act>
    <Draw d={`M${x0},${y0}h${21 * u}v${6 * u}h${-21 * u}Z`} c={1} t0={.02} t1={.12} />
    <Over t0={.34} t1={.44}><rect x={x0 + 18 * u} y={y0} width={3 * u} height={6 * u} rx="2" className="t5" /></Over>
    {sq.map(([x, y, s, t], i) => <Show key={i} t0={t}><Bump x={x + s * u / 2} y={y + s * u / 2} at={t} k={1.08}>
      <rect x={x + 1.5} y={y + 1.5} width={s * u - 3} height={s * u - 3} rx="3" className={i > 2 ? "t2" : "t1"} /></Bump></Show>)}
    <Hit x={x0 + 19.5 * u} y={y0 + 4.5 * u} at={.6} r={16} />
  </Act>;
};

/* Bézout: jumps of +5 and -3 along the integers land exactly on the gcd, 1 */
S.bezout = () => {
  const X = v => 40 + v * 22, y = 60, hops = [[0, 5], [5, 10], [10, 7], [7, 4], [4, 1]], tt = k => .12 + k * .09;
  return <Act>
    <path d={`M24,${y}H296`} className="ax" />
    {Array.from({ length: 11 }, (_, v) => <path key={v} d={`M${X(v)},${y - 4}V${y + 4}`} className="sn" opacity=".5" />)}
    <Pt x={X(0)} y={y} r={3.8} />
    <path d={`M${X(1)},${y - 30}V${y + 30}`} className="s2 dash" />
    {hops.map(([a, b], k) => { const up = b > a, d = arc(X(a), X(b), y, (up ? 1 : -1) * Math.min(40, Math.abs(X(b) - X(a)) * .45));
      return <g key={k}><Draw d={d} c={up ? 1 : 5} t0={tt(k)} t1={tt(k + 1)} dash /><Comet path={d} c={up ? 1 : 5} t0={tt(k)} t1={tt(k + 1)} r={3.2} />
        <Show t0={tt(k + 1)}><Pt x={X(b)} y={y} r={3} c={up ? 1 : 5} /></Show></g>; })}
    <Show t0={.57}><Bump x={X(1)} y={y} at={.57}><Dot x={X(1)} y={y} c={2} r={4.6} /></Bump></Show>
    <Hit x={X(1)} y={y} at={.58} r={16} />
  </Act>;
};

/* Groups: a rotation and a reflection each carry the triangle onto itself, and composing them stays inside the group */
S.groupax = () => {
  const c = [160, 60], V = ring(c[0], c[1], 40, 3), tri = poly(V) + "Z";
  return <Act>
    <path d={tri} className="sn dash" />
    <Rot cx={c[0]} cy={c[1]} kf={[[0, 0], [.14, 0], [.34, 120]]}>
      <g transform={`translate(${c[0]} ${c[1]})`}><g transform={still() ? "scale(-1 1)" : undefined}><KT type="scale" kf={[[0, "1 1"], [.4, "1 1"], [.56, "-1 1"]]} />
        <g transform={`translate(${-c[0]} ${-c[1]})`}>
          <path d={tri} className="t1" />
          <circle cx={n1(V[0][0])} cy={n1(V[0][1])} r="4.5" className="f2" /><circle cx={n1(V[1][0])} cy={n1(V[1][1])} r="4" className="f5" />
        </g></g></g>
    </Rot>
    <Hit x={c[0]} y={c[1]} c={3} at={.35} r={12} />
    <Hit x={c[0]} y={c[1]} at={.58} r={18} />
  </Act>;
};

/* Subgroups and generators: in a cyclic group of order 12, stepping by 3 closes a square and stepping by 4 a triangle */
S.cyclic = () => {
  const P = ring(160, 56, 44, 12), A = [0, 3, 6, 9, 0], B = [0, 4, 8, 0], ta = k => .1 + k * .06, tb = k => .38 + k * .065;
  return <Act>
    {P.map((p, i) => <Pt key={i} x={p[0]} y={p[1]} r={2.8} cls="fn" />)}
    {A.slice(1).map((q, k) => <g key={"a" + k}><Draw d={seg(P[A[k]], P[q])} c={3} t0={ta(k)} t1={ta(k + 1)} /><Comet path={seg(P[A[k]], P[q])} c={3} t0={ta(k)} t1={ta(k + 1)} r={3} />
      {q ? <Show t0={ta(k + 1)}><Pt x={P[q][0]} y={P[q][1]} r={3.6} c={3} /></Show> : null}</g>)}
    {B.slice(1).map((q, k) => <g key={"b" + k}><Draw d={seg(P[B[k]], P[q])} c={5} t0={tb(k)} t1={tb(k + 1)} /><Comet path={seg(P[B[k]], P[q])} c={5} t0={tb(k)} t1={tb(k + 1)} r={3} />
      {q ? <Show t0={tb(k + 1)}><Pt x={P[q][0]} y={P[q][1]} r={3.6} c={5} /></Show> : null}</g>)}
    <Dot x={P[0][0]} y={P[0][1]} c={2} r={4.2} />
    <Hit x={P[0][0]} y={P[0][1]} c={3} at={.34} r={10} />
    <Hit x={P[0][0]} y={P[0][1]} at={.6} r={16} />
  </Act>;
};

/* The symmetric group: τ first, then σ; following one strand through both gives στ */
S.symmetric = () => {
  const X = i => 88 + i * 48, ys = [14, 56, 98], tau = [1, 0, 2, 3], sig = [1, 2, 3, 0];
  return <Act>
    {ys.map((y, r) => [0, 1, 2, 3].map(i => <Pt key={r + "-" + i} x={X(i)} y={y} r={3.4} cls={r === 1 ? "f5" : r ? "fn" : "f1"} />))}
    {tau.map((j, i) => <Draw key={"t" + i} d={seg([X(i), ys[0] + 5], [X(j), ys[1] - 5])} c={1} t0={.06 + i * .03} t1={.18 + i * .03} />)}
    {sig.map((k, j) => <Draw key={"s" + j} d={seg([X(j), ys[1] + 5], [X(k), ys[2] - 5])} c={5} t0={.2 + j * .03} t1={.32 + j * .03} />)}
    <Comet path={`M${X(0)},${ys[0] + 5}L${X(1)},${ys[1]}L${X(2)},${ys[2] - 5}`} c={2} t0={.38} t1={.56} at={[X(2), ys[2]]} />
    <Draw d={bend([X(0) - 6, ys[0] + 4], [X(2) - 6, ys[2] - 4], 0)} c={2} t0={.52} t1={.6} dash />
    <Hit x={X(2)} y={ys[2]} at={.58} r={14} />
  </Act>;
};

/* Cycle notation: the orbits of a permutation are loops; each token goes round its own loop and comes home */
S.cycles = () => {
  const A = ring(104, 56, 38, 5), B = [[234, 32], [234, 80]];
  const pa = poly([...A, A[0]]), pb = `M234,32A24,24 0 0 1 234,80A24,24 0 0 1 234,32`;
  return <Act>
    {A.map((p, i) => <Pt key={i} x={p[0]} y={p[1]} r={3.6} />)}
    {B.map((p, i) => <Pt key={"b" + i} x={p[0]} y={p[1]} r={3.6} c={5} />)}
    <Draw d={pa} c={1} t0={.06} t1={.26} />
    <Draw d={pb} c={5} t0={.1} t1={.26} />
    <Comet path={pa} c={1} t0={.3} t1={.6} at={A[0]} />
    <Comet path={pb} c={5} t0={.3} t1={.6} at={B[0]} />
    <Over t0={.6}><Dot x={A[0][0]} y={A[0][1]} c={2} r={4.4} /><Dot x={B[0][0]} y={B[0][1]} c={2} r={4.4} /></Over>
    <Hit x={A[0][0]} y={A[0][1]} at={.6} r={13} />
    <Hit x={B[0][0]} y={B[0][1]} at={.6} r={13} />
  </Act>;
};

/* Homomorphisms: a step in G is matched by the step between the images in H */
S.hom = () => {
  const G = ring(92, 56, 38, 6), H = ring(242, 56, 30, 3), col = k => [1, 5, 3][k % 3];
  const g = `M${n1(G[1][0])},${n1(G[1][1])}L${n1(G[2][0])},${n1(G[2][1])}L${n1(G[3][0])},${n1(G[3][1])}`;
  const h = `M${n1(H[1][0])},${n1(H[1][1])}L${n1(H[2][0])},${n1(H[2][1])}L${n1(H[0][0])},${n1(H[0][1])}`;
  return <Act>
    <path d={poly([...G, G[0]])} className="sn" opacity=".35" /><path d={poly([...H, H[0]])} className="sn" opacity=".35" />
    {G.map((p, k) => <g key={k}><Show t0={.06 + k * .025} t1={.32} pre><path d={bend(p, H[k % 3], 18)} className={"s" + col(k) + " thin"} /></Show><Pt x={p[0]} y={p[1]} r={3.6} c={col(k)} /></g>)}
    {H.map((p, k) => <Pt key={"h" + k} x={p[0]} y={p[1]} r={4} c={col(k)} />)}
    <Comet path={g} c={1} t0={.34} t1={.54} at={G[3]} />
    <Comet path={h} c={2} t0={.34} t1={.54} at={H[0]} />
    <Hit x={G[3][0]} y={G[3][1]} c={3} at={.56} r={12} />
    <Hit x={H[0][0]} y={H[0][1]} at={.56} r={14} />
  </Act>;
};

/* Parity: each crossing of the strands is an inversion; the lamp flips at every one and ends on even */
S.inversions = () => {
  const s = [2, 0, 4, 1, 3], X = i => 70 + i * 40, y0 = 16, y1 = 96, cr = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (s[i] > s[j]) { const t = (X(j) - X(i)) / ((X(s[i]) - X(i)) - (X(s[j]) - X(j))); cr.push([X(i) + (X(s[i]) - X(i)) * t, y0 + (y1 - y0) * t]); }
  cr.sort((a, b) => a[1] - b[1]);
  const tc = k => .28 + k * .08;
  return <Act>
    {s.map((j, i) => <g key={i}><Pt x={X(i)} y={y0} r={3.4} /><Pt x={X(j)} y={y1} r={3.4} cls="fn" /><Draw d={seg([X(i), y0 + 4], [X(j), y1 - 4])} c={1} t0={.04 + i * .025} t1={.18 + i * .025} /></g>)}
    {cr.map((p, k) => <g key={k}><Show t0={tc(k)}><Bump x={p[0]} y={p[1]} at={tc(k)} k={1.5}><circle cx={n1(p[0])} cy={n1(p[1])} r="4" className="f4" /></Bump></Show></g>)}
    <circle cx="282" cy="56" r="9" className="tile" />
    {cr.map((_, k) => k % 2 ? null : <Over key={"l" + k} t0={tc(k)} t1={tc(k + 1)}><circle cx="282" cy="56" r="9" className="f2" /></Over>)}
    <Over t0={tc(cr.length)}><circle cx="282" cy="56" r="9" className="t3" /></Over>
    <Hit x={282} y={56} c={3} at={tc(cr.length)} r={16} />
  </Act>;
};

/* Cosets and Lagrange: the subgroup's row is shifted into equal-sized copies that tile the whole group */
S.cosets = () => {
  const X = c => 100 + c * 40, Y = r => 22 + r * 33, sh = [[.2, .32], [.38, .5]];
  return <Act>
    {[0, 1, 2].map(r => [0, 1, 2, 3].map(c => <Pt key={r + "-" + c} x={X(c)} y={Y(r)} r={3.4} cls={r ? "fn" : "f1"} />))}
    <rect x={X(0) - 16} y={Y(0) - 12} width={X(3) - X(0) + 32} height="24" rx="12" className="t1" />
    {sh.map(([a, b], k) => <g key={k}>
      <Show t0={a}><Slide kf={[[0, "0 0"], [a, "0 0"], [b, `0 ${Y(k + 1) - Y(0)}`]]}><rect x={X(0) - 16} y={Y(0) - 12} width={X(3) - X(0) + 32} height="24" rx="12" className={k ? "t3" : "t5"} /></Slide></Show>
      <Over t0={b}>{[0, 1, 2, 3].map(c => <Pt key={c} x={X(c)} y={Y(k + 1)} r={3.6} c={k ? 3 : 5} />)}</Over>
    </g>)}
    <Hit x={(X(0) + X(3)) / 2} y={Y(1)} at={.6} r={20} />
  </Act>;
};

let seq = 0;
/* the stage: a fixed 320 x 110 box, clipped to itself so nothing leaves the card */
export function Art({ kind }) {
  const uid = useMemo(() => "wa" + (++seq), []);
  const f = S[kind];
  UID = uid;
  return <svg className="tart-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs><clipPath id={uid + "c0"}><rect x="0" y="0" width={W} height={H} /></clipPath></defs>
    <g clipPath={`url(#${uid}c0)`}>{f ? f() : null}</g>
  </svg>;
}
export const SCENES = S;
