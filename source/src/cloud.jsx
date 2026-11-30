/* Accounts and cloud saving outside Claude (27 Nov): the Cloudflare and GitHub Pages copies and the Android app sign in
   with Firebase (email and password, or Google) and keep each user's progress in Firestore under users/{uid}/docs/{key}.
   Inside the Claude artifact none of this runs: window.claude provides storage there. */
import React, { useState, useEffect, useRef } from "react";
import { initializeApp } from "firebase/app";
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendEmailVerification, sendPasswordResetEmail,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithCredential, signOut, reload
} from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore/lite";

const CONFIG = {
  apiKey: "AIzaSyCM1YTnt5sM8Qq7DP1b2oGkgpdpQk-5gNo",
  authDomain: "maths-workbook-aps.firebaseapp.com",
  projectId: "maths-workbook-aps",
  storageBucket: "maths-workbook-aps.firebasestorage.app",
  messagingSenderId: "793636707399",
  appId: "1:793636707399:web:9271bbda531180ef51a562"
};

export const cloudOn = !(typeof window !== "undefined" && window.claude);
let app = null, auth = null, fs = null;
function init() {
  if (app) return;
  app = initializeApp(CONFIG);
  auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
  fs = getFirestore(app);
}

export let cloudUser = null;
export function useCloudUser() {
  const [u, setU] = useState(undefined);
  useEffect(() => {
    if (!cloudOn) { setU(null); return; }
    init();
    getRedirectResult(auth).catch(() => {});
    return onAuthStateChanged(auth, x => { cloudUser = x; setU(x || null); });
  }, []);
  return u;
}
export const needsVerify = u => !!u && !u.emailVerified && u.providerData.some(p => p.providerId === "password");

/* the same interface makeDoc already uses for Claude's storage */
export function cloudConn() {
  if (!cloudOn || !cloudUser || needsVerify(cloudUser)) return null;
  init();
  const uid = cloudUser.uid;
  return {
    uid, ns: "u:" + uid + ":",
    db: {
      doc(path) {
        const key = path.split("/").pop(), ref = doc(fs, "users", uid, "docs", key);
        return {
          async get() { const s = await getDoc(ref); return { exists: s.exists(), data: () => (s.exists() ? JSON.parse(s.data().json) : null) }; },
          async set(d) { await setDoc(ref, { json: JSON.stringify(d), updated: d && d.updated ? d.updated : Date.now() }); }
        };
      }
    }
  };
}

const MSG = {
  "auth/invalid-credential": "Wrong email or password.", "auth/wrong-password": "Wrong email or password.", "auth/user-not-found": "No account with that email.",
  "auth/invalid-email": "That email doesn't look right.", "auth/email-already-in-use": "There's already an account with that email. Sign in instead.",
  "auth/weak-password": "Use at least 8 characters, including a number.", "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/network-request-failed": "You're offline. Connect to the internet to sign in.", "auth/popup-closed-by-user": "", "auth/cancelled-popup-request": "",
  "auth/unauthorized-domain": "Google sign-in isn't set up for this address yet.", "auth/user-disabled": "This account has been turned off."
};
const msg = e => (e && e.code in MSG) ? MSG[e.code] : (e && e.message) || "Something went wrong. Try again.";

/* ---------- screens ---------- */
const G = <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.8-6.8C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>;
const MS = <span className="au-ms" aria-hidden="true"><i style={{ background: "#f25022" }}></i><i style={{ background: "#7fba00" }}></i><i style={{ background: "#00a4ef" }}></i><i style={{ background: "#ffb900" }}></i></span>;
const Logo = ({ cls }) => <img className={cls} src="icons/icon-192.png" alt="" width="64" height="64" />;

/* sign-in look (27 Nov, option 1): a light card on navy, faint maths scattered behind */
const SYM = ["∫ f(x) dx", "Σ aₙ", "ℙ(A|B)", "e^{iπ}+1=0", "lim n→∞", "∀ε>0 ∃δ", "N(μ, σ²)", "∂f/∂x", "det A", "x̄ ± zσ/√n", "{x ∈ ℝ}", "∑ 1/n² = π²/6", "𝔼[X]", "Var(X)", "n!", "√2 ∉ ℚ", "f′(x)", "A ∩ B", "A ∪ B", "ℤ", "ℕ", "∞", "log x", "sin²θ+cos²θ=1", "λ", "∇·F", "|z|", "∮", "Δy/Δx", "p ⇒ q", "φ(n)", "Γ(n)", "eˣ", "σ", "ρ", "∏", "⊂"];
const BG = (() => {
  let r = 4; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
  return Array.from({ length: 90 }, () => ({ x: rnd() * 100 - 3, y: rnd() * 100 - 3, s: pick([18, 22, 26, 32, 40, 52]), r: Math.round(rnd() * 28 - 14), o: pick([0.05, 0.07, 0.09, 0.12]), t: pick(SYM) }));
})();
/* LaTeX look for the backdrop (27 Nov): single letters in KaTeX math italic, words (log, Var, bid), digits, brackets
   and operators upright in KaTeX roman, as LaTeX sets them; x^{..} and x_{..} become raised and lowered text */
function texify(root) {
  const walk = n => {
    for (const c of [...n.childNodes]) {
      if (c.nodeType === 1) { if (!c.classList.contains("bb") && c.tagName !== "I") walk(c); continue; }
      if (c.nodeType !== 3 || !c.textContent) continue;
      let t = c.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      t = t.replace(/\^\{([^}]*)\}/g, "\u0001sup\u0002$1\u0001/sup\u0002").replace(/_\{([^}]*)\}/g, "\u0001sub\u0002$1\u0001/sub\u0002");
      t = t.replace(/ℙ/g, "\u0003").replace(/𝔼/g, "\u0004");
    t = t.replace(/[A-Za-z]{2,}|[A-Za-zα-ωϕϑϵ]/g, m => m.length > 1 ? m : "\u0001i\u0002" + m + "\u0001/i\u0002");
      const s = document.createElement("span"); s.innerHTML = t.replace(/\u0001/g, "<").replace(/\u0002/g, ">").replace(/\u0003/g, '<b class="bb">P</b>').replace(/\u0004/g, '<b class="bb">E</b>');
      c.replaceWith(...s.childNodes);
    }
  };
  walk(root);
}
function Backdrop() {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.querySelectorAll(":scope > span").forEach(texify); }, []);
  return (<div className="au-bg" aria-hidden="true" ref={ref}>
    {BG.map((b, i) => <span key={i} style={{ left: b.x + "%", top: b.y + "%", fontSize: b.s, transform: "rotate(" + b.r + "deg)", opacity: b.o }}>{b.t}</span>)}
    <svg style={{ left: "4%", bottom: "6%" }} width="300" height="150" viewBox="0 0 300 150"><path d="M0 140 C90 140 110 10 150 10 S210 140 300 140" fill="none" stroke="#fff" strokeWidth="3" /><line x1="150" y1="10" x2="150" y2="140" stroke="#fff" strokeDasharray="5 6" /></svg>
    <svg style={{ right: "5%", top: "8%" }} width="220" height="220" viewBox="0 0 220 220"><circle cx="110" cy="110" r="90" fill="none" stroke="#fff" strokeWidth="3" /><line x1="110" y1="110" x2="174" y2="46" stroke="#fff" strokeWidth="3" /><line x1="20" y1="110" x2="200" y2="110" stroke="#fff" /><line x1="110" y1="20" x2="110" y2="200" stroke="#fff" /></svg>
    <svg style={{ right: "8%", bottom: "10%" }} width="240" height="160" viewBox="0 0 240 160"><path d="M10 150 L10 10 M10 150 L230 150" stroke="#fff" strokeWidth="3" /><path d="M10 140 Q120 130 230 20" fill="none" stroke="#fff" strokeWidth="3" /><g fill="#fff"><circle cx="40" cy="128" r="5" /><circle cx="80" cy="120" r="5" /><circle cx="120" cy="100" r="5" /><circle cx="160" cy="80" r="5" /><circle cx="200" cy="48" r="5" /></g></svg>
  </div>);
}
function Shell({ children, compact }) {
  return (
    <div className="au"><Backdrop />
      <main className="au-main"><div className={"au-card" + (compact ? " au-compact" : "")}>
        <div className="au-top"><Logo cls="au-logo" /><b>Maths Workbook</b></div>
        {children}
      </div></main>
    </div>
  );
}

function Field({ label, type, value, set, auto, show, toggle }) {
  return (<label className="au-f"><span>{label}</span><span className="au-inp">
    <input type={type === "password" && show ? "text" : type} value={value} onChange={e => set(e.target.value)} autoComplete={auto} autoCapitalize="none" spellCheck="false" />
    {type === "password" ? <button type="button" className="au-eye" onClick={toggle}>{show ? "Hide" : "Show"}</button> : null}
  </span></label>);
}

function googleSignIn(setErr, setBusy) {
  init(); setErr(""); setBusy(true);
  // Android app: Android's own Google account picker; the app hands the ID token back to the page
  if (window.WBAndroid && window.WBAndroid.googleSignIn) {
    window.wbGoogleIdToken = tok => signInWithCredential(auth, GoogleAuthProvider.credential(tok)).catch(e => setErr(msg(e))).finally(() => setBusy(false));
    window.wbGoogleError = m => { setBusy(false); if (m) setErr(m); };
    try { window.WBAndroid.googleSignIn(); } catch (e) { setBusy(false); setErr("Google sign-in isn't available in this version of the app."); }
    return;
  }
  const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
  signInWithPopup(auth, p).catch(e => {
    if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) return signInWithRedirect(auth, p);
    setErr(msg(e));
  }).finally(() => setBusy(false));
}

export function AuthScreens({ verifyUser }) {
  const [mode, setMode] = useState(verifyUser ? "verify" : "login");
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [show, setShow] = useState(false);
  const [err, setErr] = useState(""), [info, setInfo] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { if (verifyUser) setMode("verify"); }, [verifyUser]);
  const go = m => { setMode(m); setErr(""); setInfo(""); };
  const run = async f => { setErr(""); setInfo(""); setBusy(true); try { await f(); } catch (e) { setErr(msg(e)); } setBusy(false); };
  const okPw = pw.length >= 8, hasNum = /\d/.test(pw);
  const sso = verb => (<>
    <button type="button" className="au-sso" disabled={busy} onClick={() => googleSignIn(setErr, setBusy)}>{G}{verb} with Google</button>
    <button type="button" className="au-sso" onClick={() => setInfo("Microsoft sign-in is coming soon. Use Google or email for now.")}>{MS}{verb} with Microsoft</button>
    <div className="au-or">or with email</div>
  </>);
  const note = <>{err ? <div className="au-err" role="alert">{err}</div> : null}{info ? <div className="au-note">{info}</div> : null}</>;
  let body;
  if (mode === "login") body = (<form onSubmit={e => { e.preventDefault(); if (!email || !pw) return setErr("Enter your email and password."); init(); run(() => signInWithEmailAndPassword(auth, email.trim(), pw)); }}>
    <h2>Sign in</h2><p className="au-sub">Welcome back. Pick up where you left off.</p>
    {sso("Continue")}
    <Field label="Email" type="email" value={email} set={setEmail} auto="email" />
    <Field label="Password" type="password" value={pw} set={setPw} auto="current-password" show={show} toggle={() => setShow(!show)} />
    {note}<button className="au-pri" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    <div className="au-links"><button type="button" onClick={() => go("forgot")}>Forgot password?</button><button type="button" onClick={() => go("create")}>Create account</button></div>
  </form>);
  else if (mode === "create") body = (<form onSubmit={e => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return setErr("Enter your name and email.");
    if (!okPw || !hasNum) return setErr("Use at least 8 characters, including a number.");
    init();
    run(async () => { const c = await createUserWithEmailAndPassword(auth, email.trim(), pw); await updateProfile(c.user, { displayName: name.trim() }); await sendEmailVerification(c.user); });
  }}>
    <h2>Create your account</h2><p className="au-sub">Save your progress and use it on any device.</p>
    {sso("Sign up")}
    <Field label="Name" type="text" value={name} set={setName} auto="name" />
    <Field label="Email" type="email" value={email} set={setEmail} auto="email" />
    <Field label="Password" type="password" value={pw} set={setPw} auto="new-password" show={show} toggle={() => setShow(!show)} />
    <div className={"au-rule" + (okPw ? " ok" : "")}>{okPw ? "✓" : "○"} At least 8 characters</div>
    <div className={"au-rule" + (hasNum ? " ok" : "")} style={{ marginBottom: 14 }}>{hasNum ? "✓" : "○"} Includes a number</div>
    {note}<button className="au-pri" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
    <p className="au-center">Already have an account? <button type="button" onClick={() => go("login")}>Sign in</button></p>
  </form>);
  else if (mode === "forgot") body = (<form onSubmit={e => { e.preventDefault(); if (!email.trim()) return setErr("Enter your account email."); init(); run(async () => { await sendPasswordResetEmail(auth, email.trim()); setInfo("If there's an account for that email, a reset link is on its way. Check spam too."); }); }}>
    <h2>Reset your password</h2><p className="au-sub">Enter your account email and we'll send you a link to choose a new password.</p>
    <Field label="Email" type="email" value={email} set={setEmail} auto="email" />
    {note}<button className="au-pri" disabled={busy}>Send reset link</button>
    <div className="au-note">Signed up with Google or Microsoft? You don't have a password here. Use those buttons on the sign-in screen instead.</div>
    <p className="au-center"><button type="button" onClick={() => go("login")}>Back to sign in</button></p>
  </form>);
  else body = (<div>
    <h2>Check your email</h2><p className="au-sub">We sent a verification link to <b>{(verifyUser && verifyUser.email) || email}</b>. Open it on any device, then come back here.</p>
    {note}
    <button className="au-pri" disabled={busy} onClick={() => run(async () => { await reload(auth.currentUser); if (!auth.currentUser.emailVerified) setErr("Not verified yet. Open the link in the email first."); else { cloudUser = auth.currentUser; location.reload(); } })}>I've verified, continue</button>
    <button className="au-sec" disabled={busy} onClick={() => run(async () => { await sendEmailVerification(auth.currentUser); setInfo("Sent again. Check spam too."); })}>Resend email</button>
    <p className="au-center">Can't find it? Check spam, or <button type="button" onClick={() => { signOut(auth); go("create"); }}>use a different email</button>.</p>
  </div>);
  return <Shell compact={mode === "create"}>{body}</Shell>;
}

export function Splash() { return <div className="au-splash"><Logo cls="au-logo-s" /></div>; }

/* ---------- account menu (the initial in the header) ---------- */
export function AccountBtn({ onSignOut }) {
  const [open, setOpen] = useState(false), [info, setInfo] = useState("");
  /* closes on any tap outside it or Escape, like the theme menu; uses the theme menu's look so it follows light/dark */
  useEffect(() => {
    if (!open) return;
    const c = e => { if (!(e.target.closest && e.target.closest(".au-acc"))) setOpen(false); };
    const k = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", c); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", c); document.removeEventListener("keydown", k); };
  }, [open]);
  const u = cloudUser; if (!u) return null;
  const initial = ((u.displayName || u.email || "?").trim()[0] || "?").toUpperCase();
  const pw = u.providerData.some(p => p.providerId === "password");
  return (<div className="theme-dd au-acc">
    <button className="au-av" aria-label="Account" aria-haspopup="menu" aria-expanded={open} onClick={() => { setInfo(""); setOpen(x => !x); }}>{initial}</button>
    {open ? <div className="theme-menu au-menu" role="menu">
      <div className="au-who"><b>{u.displayName || "Your account"}</b><span>{u.email}</span></div>
      {pw ? <button type="button" className="theme-opt" onClick={() => { init(); sendPasswordResetEmail(auth, u.email).then(() => setInfo("Password reset link sent to your email.")).catch(e => setInfo(msg(e))); }}><span>Change password</span></button> : null}
      {info ? <div className="au-minfo">{info}</div> : null}
      <button type="button" className="theme-opt" onClick={() => { setOpen(false); onSignOut(); }}><span>Sign out</span></button>
    </div> : null}
  </div>);
}

export async function cloudSignOut() {
  init();
  const u = cloudUser;
  // this device's copy of the account's progress is removed on sign out
  try { if (u) Object.keys(localStorage).filter(k => k.indexOf("u:" + u.uid + ":") >= 0).forEach(k => localStorage.removeItem(k)); } catch (e) {}
  await signOut(auth);
  location.reload();
}
