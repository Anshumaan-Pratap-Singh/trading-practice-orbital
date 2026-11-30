/* Sign-in screens and account menu (27 Nov), the same as the Maths Workbook's. Outside Claude (GitHub Pages, the
   Home Screen app, the Android app) an account is required; window.tipCloud (cloud.js) does the signing in and sync.
   Inside the Claude artifact this file does nothing. Backdrop: option C (order books, trade tape, candles, formulas
   in the KaTeX fonts the app already ships). */
(function () {
  if (window.claude || window.__tipNoGate) return;   /* __tipNoGate: the automated tests */
  const doc = document, H = (t, a, ...k) => { const e = doc.createElement(t); for (const n in a || {}) n === "class" ? e.className = a[n] : n.startsWith("on") ? e.addEventListener(n.slice(2), a[n]) : e.setAttribute(n, a[n]); k.flat().forEach(c => c != null && e.append(c.nodeType ? c : doc.createTextNode(c))); return e; };
  const html = s => { const t = doc.createElement("template"); t.innerHTML = s; return t.content; };
  doc.documentElement.classList.add("au-gate");   /* app hidden until signed in */

  const MSG = {
    "auth/invalid-credential": "Wrong email or password.", "auth/wrong-password": "Wrong email or password.", "auth/user-not-found": "No account with that email.",
    "auth/invalid-email": "That email doesn't look right.", "auth/email-already-in-use": "There's already an account with that email. Sign in instead.",
    "auth/weak-password": "Use at least 8 characters, including a number.", "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
    "auth/network-request-failed": "You're offline. Connect to the internet to sign in.", "auth/popup-closed-by-user": "", "auth/cancelled-popup-request": "",
    "auth/unauthorized-domain": "Google sign-in isn't set up for this address yet.", "auth/user-disabled": "This account has been turned off."
  };
  const msg = e => (e && e.code in MSG) ? MSG[e.code] : (e && e.message) || "Something went wrong. Try again.";
  const G = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.8-6.8C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
  const MS = '<span class="au-ms" aria-hidden="true"><i style="background:#f25022"></i><i style="background:#7fba00"></i><i style="background:#00a4ef"></i><i style="background:#ffb900"></i></span>';


  /* ---------- Quant Terminal: decorative, deterministic market illustration ---------- */
  function backdrop() {
    const prices=[392,374,386,352,362,322,330,293,314,277,284,247,253,210,230,196,205,157,165,129,142,100,115,78];
    const candles=prices.map((close,i)=>{
      const open=i?prices[i-1]:close+17,x=40+i*22,y=Math.min(open,close),h=Math.max(5,Math.abs(close-open)),up=close<open;
      return '<g opacity="'+(up?.93:.59)+'"><path d="M'+x+' '+(y-13-i%4*4)+'V'+(y+h+12+i%3*4)+'" stroke="#c0aafc" stroke-width="1.2"/><rect x="'+(x-6.5)+'" y="'+y+'" width="13" height="'+h+'" rx="1" fill="url(#au-candle)" stroke="#c3aefc" stroke-width=".65"/></g>';
    }).join('');
    let dots='',ridges='';
    for(let row=0;row<30;row++){
      const pts=[];
      for(let col=0;col<62;col++){
        const depth=row/29, u=col/61,x=-48+u*790+(u-.5)*depth*96;
        const wave=Math.sin(u*8.2+depth*2.1)*36+Math.sin(u*15-depth*3)*15;
        const y=565+depth*315+wave*(.55+depth*.75)-46*Math.exp(-Math.pow((u-.72)*5.2,2));
        pts.push(x.toFixed(1)+' '+y.toFixed(1));
        const op=(.20+.59*(1-depth))*(.55+.45*Math.sin(u*Math.PI));
        dots+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(.75+depth*.9).toFixed(2)+'" fill="#c4afff" opacity="'+op.toFixed(2)+'"/>';
      }
      if(row===3||row===11)ridges+='<path d="M'+pts.join('L')+'" fill="none" stroke="#c8b0ff" stroke-width="1" opacity=".31"/>';
    }
    const edge='M700 -10C681 254 605 587 478 910';
    return '<svg class="au-terminal-art" viewBox="0 0 720 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
      '<defs><pattern id="au-grid" width="45" height="50" patternUnits="userSpaceOnUse"><path d="M45 0H0V50" fill="none" stroke="#a99ce1" stroke-opacity=".085" stroke-width=".75"/></pattern>'+
      '<clipPath id="au-terminal-clip"><path d="'+edge+'H0V-10Z"/></clipPath>'+
      '<linearGradient id="au-terminal-wash" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#222035"/><stop offset=".48" stop-color="#171820"/><stop offset="1" stop-color="#25203b"/></linearGradient>'+
      '<radialGradient id="au-mesh-wash" cx=".46" cy=".68" r=".6"><stop stop-color="#8e6ade" stop-opacity=".2"/><stop offset="1" stop-color="#8e6ade" stop-opacity="0"/></radialGradient>'+
      '<linearGradient id="au-candle"><stop stop-color="#7661b5" stop-opacity=".56"/><stop offset=".55" stop-color="#bca1f6" stop-opacity=".8"/><stop offset="1" stop-color="#e2d2ff" stop-opacity=".85"/></linearGradient>'+
      '<linearGradient id="au-rim" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9a85dd" stop-opacity=".48"/><stop offset=".45" stop-color="#e5d5ff"/><stop offset=".75" stop-color="#bda5ff"/><stop offset="1" stop-color="#9275e1" stop-opacity=".65"/></linearGradient></defs>'+
      '<g clip-path="url(#au-terminal-clip)"><rect width="720" height="900" fill="url(#au-terminal-wash)"/>'+
      '<path d="M0 0H280C170 71 106 176 0 238Z" fill="#b29aea" opacity=".06"/>'+
      '<rect y="77" width="720" height="446" fill="url(#au-grid)"/>'+
      '<g transform="translate(6 82)">'+candles+'<path d="M26 426C104 405 129 371 180 348S260 329 308 290 377 234 418 210 486 170 565 135" fill="none" stroke="#c3adff" stroke-width="1.6" opacity=".85"/></g>'+
      '<rect y="480" width="720" height="420" fill="url(#au-mesh-wash)"/><g class="au-terminal-mesh">'+ridges+dots+'</g></g>'+
      '<path class="au-terminal-rim-halo" d="'+edge+'" fill="none" stroke="#ae91ff" stroke-width="16" opacity=".22"/><path class="au-terminal-rim" d="'+edge+'" fill="none" stroke="url(#au-rim)" stroke-width="1.8" vector-effect="non-scaling-stroke"/>'+
      '</svg>';
  }
  function brand() {
    const mark=H("span",{class:"au-brand-mark","aria-hidden":"true"},H("i"),H("i"),H("i"));
    return H("div",{class:"au-top"},mark,H("div",{class:"au-brand-copy"},H("b",null,"Trading",H("br"),"Interview",H("br"),"Practice"),H("span",{class:"au-brand-sub"},"ORBITAL · 21")));
  }

  /* ---------- screens ---------- */
  let root = null, mode = "login", busy = false, err = "", info = "", form = { name: "", email: "", pw: "" }, show = false;
  const C = () => window.tipCloud;
  function field(label, type, key, auto) {
    const inp = H("input", { type: type === "password" && show ? "text" : type, autocomplete: auto, autocapitalize: "none", spellcheck: "false", oninput: e => { form[key] = e.target.value; if (mode === "create" && key === "pw") rules(); } });
    inp.value = form[key];
    return H("label", { class: "au-f" }, H("span", null, label), H("span", { class: "au-inp" }, html(key === "email" ? '<svg class="au-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>' : key === "pw" ? '<svg class="au-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg>' : '<svg class="au-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>'), inp,
      type === "password" ? H("button", { type: "button", class: "au-eye", onclick: () => { show = !show; draw(); } }, show ? "Hide" : "Show") : null));
  }
  function rules() {
    const r = root.querySelectorAll(".au-rule"); if (!r.length) return;
    const ok = form.pw.length >= 8, num = /\d/.test(form.pw);
    r[0].className = "au-rule" + (ok ? " ok" : ""); r[0].textContent = (ok ? "✓" : "○") + " At least 8 characters";
    r[1].className = "au-rule" + (num ? " ok" : ""); r[1].textContent = (num ? "✓" : "○") + " Includes a number";
  }
  const go = m => { mode = m; err = ""; info = ""; draw(); };
  async function run(f) { err = ""; info = ""; busy = true; draw(); try { await f(); } catch (e) { err = msg(e); } busy = false; draw(); }
  function sso(verb) {
    const g = H("button", { type: "button", class: "au-sso", onclick: () => run(() => C().google()) }); g.append(html(G), verb + " with Google"); if (busy) g.disabled = true;
    const m = H("button", { type: "button", class: "au-sso", onclick: () => { info = "Microsoft sign-in is coming soon. Use Google or email for now."; err = ""; draw(); } }); m.append(html(MS), verb + " with Microsoft", H("span", { class: "au-coming" }, "Coming soon"));
    return [g, m, H("div", { class: "au-or" }, "or with email")];
  }
  const note = () => [err ? H("div", { class: "au-err", role: "alert" }, err) : null, info ? H("div", { class: "au-note" }, info) : null];
  const pri = (t, bt) => { const b = H("button", { class: "au-pri" }, busy ? bt : t); if (busy) b.disabled = true; return b; };
  function body() {
    const u = C().user;
    if (mode === "login") return H("form", { onsubmit: e => { e.preventDefault(); if (!form.email || !form.pw) { err = "Enter your email and password."; return draw(); } run(() => C().signIn(form.email, form.pw)); } },
      H("h2", null, "Sign in"), sso("Continue"),
      field("Email", "email", "email", "email"), field("Password", "password", "pw", "current-password"), note(), pri("Sign in", "Signing in…"),
      H("div", { class: "au-links" }, H("button", { type: "button", onclick: () => go("forgot") }, "Forgot password?"), H("button", { type: "button", onclick: () => go("create") }, "Create account")));
    if (mode === "create") {
      const f = H("form", { onsubmit: e => { e.preventDefault();
          if (!form.name.trim() || !form.email.trim()) { err = "Enter your name and email."; return draw(); }
          if (form.pw.length < 8 || !/\d/.test(form.pw)) { err = "Use at least 8 characters, including a number."; return draw(); }
          run(() => C().signUp(form.name, form.email, form.pw)); } },
        H("h2", null, "Create your account"), H("p", { class: "au-sub" }, "Save your progress and use it on any device."), sso("Sign up"),
        field("Name", "text", "name", "name"), field("Email", "email", "email", "email"), field("Password", "password", "pw", "new-password"),
        H("div", { class: "au-rule" }), H("div", { class: "au-rule", style: "margin-bottom:14px" }), note(), pri("Create account", "Creating…"),
        H("p", { class: "au-center" }, "Already have an account? ", H("button", { type: "button", onclick: () => go("login") }, "Sign in")));
      return f;
    }
    if (mode === "forgot") return H("form", { onsubmit: e => { e.preventDefault(); if (!form.email.trim()) { err = "Enter your account email."; return draw(); } run(async () => { await C().resetPassword(form.email); info = "If there's an account for that email, a reset link is on its way. Check spam too."; }); } },
      H("h2", null, "Reset your password"), H("p", { class: "au-sub" }, "Enter your account email and we'll send you a link to choose a new password."),
      field("Email", "email", "email", "email"), note(), pri("Send reset link", "Sending…"),
      H("div", { class: "au-note" }, "Signed up with Google or Microsoft? You don't have a password here. Use those buttons on the sign-in screen instead."),
      H("p", { class: "au-center" }, H("button", { type: "button", onclick: () => go("login") }, "Back to sign in")));
    const em = (u && u.email) || form.email, cont = pri("I've verified, continue", "Checking…"), again = H("button", { class: "au-sec" }, "Resend email");
    cont.onclick = () => run(async () => { if (await C().checkVerified()) location.reload(); else err = "Not verified yet. Open the link in the email first."; });
    again.onclick = () => run(async () => { await C().resendVerification(); info = "Sent again. Check spam too."; }); if (busy) again.disabled = true;
    return H("div", null, H("h2", null, "Check your email"), H("p", { class: "au-sub" }, "We sent a verification link to ", H("b", null, em), ". Open it on any device, then come back here."),
      note(), cont, again, H("p", { class: "au-center" }, "Can't find it? Check spam, or ", H("button", { type: "button", onclick: () => C().signOut().then(() => go("create")) }, "use a different email"), "."));
  }
  function draw() {
    if (!root) { root = H("div", { class: "au" }); root.append(H("div", { class: "au-bg", "aria-hidden": "true" })); root.firstChild.innerHTML = backdrop(); root.append(H("main", { class: "au-main" })); doc.body.append(root); }
    const focus = doc.activeElement && root.contains(doc.activeElement) ? [...root.querySelectorAll("input")].indexOf(doc.activeElement) : -1;
    const card = H("div", { class: "au-card" + (mode === "create" ? " au-compact" : "") },
      brand(), body());
    root.lastChild.replaceChildren(card); rules();
    if (focus >= 0) { const i = root.querySelectorAll("input")[focus]; if (i) { i.focus(); i.setSelectionRange && i.type !== "email" && i.setSelectionRange(i.value.length, i.value.length); } }
  }
  function splash() { root = H("div", { class: "au-splash" }, H("img", { class: "au-logo-s", src: "icons/icon-192.png", alt: "" })); doc.body.append(root); }
  function open() { doc.documentElement.classList.remove("au-gate"); if (root) { root.remove(); root = null; } accountBtn(); }

  /* ---------- account menu, the initial in the header ---------- */
  function accountBtn() {
    const put = () => {
      const top = doc.querySelector(".top .theme-dd:not(.au-acc)"); if (!top || doc.querySelector(".au-acc")) return;
      const u = C().user; if (!u) return;
      const ini = ((u.displayName || u.email || "?").trim()[0] || "?").toUpperCase(), pw = u.providerData.some(p => p.providerId === "password");
      const wrap = H("div", { class: "theme-dd au-acc" }), btn = H("button", { class: "au-av", "aria-label": "Account", "aria-haspopup": "menu", "aria-expanded": "false" }, ini);
      let menu = null;
      const close = () => { if (menu) { menu.remove(); menu = null; btn.setAttribute("aria-expanded", "false"); } };
      btn.onclick = () => {
        if (menu) return close();
        const inf = H("div", { class: "au-minfo" });
        menu = H("div", { class: "theme-menu au-menu", role: "menu" }, H("div", { class: "au-who" }, H("b", null, u.displayName || "Your account"), H("span", null, u.email)),
          pw ? H("button", { type: "button", class: "theme-opt", onclick: () => C().resetPassword(u.email).then(() => inf.textContent = "Password reset link sent to your email.").catch(e => inf.textContent = msg(e)) }, H("span", null, "Change password")) : null,
          inf, H("button", { type: "button", class: "theme-opt", onclick: () => { close(); C().signOut(); } }, H("span", null, "Sign out")));
        wrap.append(menu); btn.setAttribute("aria-expanded", "true");
      };
      doc.addEventListener("pointerdown", e => { if (!(e.target.closest && e.target.closest(".au-acc"))) close(); });
      doc.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
      wrap.append(btn); top.after(wrap);
    };
    put(); new MutationObserver(put).observe(doc.getElementById("root") || doc.body, { childList: true, subtree: true });
  }

  /* ---------- gate ---------- */
  function start() {
    if (!C()) { open(); return; }               /* cloud.js failed to load (offline first visit): keep the device-only app */
    splash();
    C().ready().then(() => {
      if (root) { root.remove(); root = null; }
      if (C().on) return open();
      if (C().needsVerify()) mode = "verify";
      draw();
      C().onChange(() => { if (C().on) location.reload(); else if (C().needsVerify()) { if (mode !== "verify") go("verify"); } });
    });
  }
  doc.readyState === "loading" ? doc.addEventListener("DOMContentLoaded", start) : start();
})();
