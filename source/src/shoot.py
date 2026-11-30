"""Render the workbook from dist/ (served via request routing) and screenshot views. Usage: shoot.py OUTDIR step [step...]
step: name=hash[;click:selector][;wait:ms][;fill:selector=text]   Sizes: laptop and phone. Set STUB=1 for a fake claude runtime."""
import pathlib, mimetypes, sys, os, json
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent / "dist"
OUT = pathlib.Path(sys.argv[1]).resolve(); OUT.mkdir(parents=True, exist_ok=True)
steps = sys.argv[2:]
sizes = [s for s in [("laptop", 1280, 860), ("phone", 390, 844), ("phone412", 412, 915), ("ipad", 820, 1100)] if os.environ.get("ONLY", s[0]) == s[0]]
BASE = "http://app.local/"
STUB = r"""
(() => {
  const store = {};
  const doc = p => ({ get: async () => ({ exists: p in store, data: () => JSON.parse(JSON.stringify(store[p])) }), set: async d => { store[p] = JSON.parse(JSON.stringify(d)); } });
  const db = { doc };
  const user = { id: async () => "u1" };
  const sample = async (input, o) => { const t = "The key is that $\\delta$ may depend on $c$ but not on $x$. Bound $|x+c|$ first."; o && o.onText && o.onText({ text: t, delta: t }); return { text: t, truncated: false }; };
  sample.json = async (input, o) => { await new Promise(r => setTimeout(r, 300)); const n = (input.match(/\[max \d+\]/g) || []).length; return { lines: Array.from({ length: n }, (_, i) => ({ i: i + 1, awarded: i % 2 ? 0 : 1, comment: i % 2 ? "Missing: the case $x=1$ is not addressed." : "Correct use of the algebra of limits." })), summary: "Good ratio computation. You must still treat the boundary case $x=1$ separately and state the final set $0<x\\le1$.", weak: ["ratioroot"] }; };
  sample.limits = async () => ({ maxPromptBytes: 262144, images: { maxCount: 4, maxInputBytes: 2e7, mediaTypes: ["image/png", "image/jpeg"] } });
  const caps = { db, user, sample, downloads: { save: async () => {} } };
  window.claude = { use: async n => caps[n] || null };
})();
"""

def handler(route):
    url = route.request.url
    if not url.startswith(BASE):
        route.fulfill(status=200, body=b"", headers={"content-type": "text/css"}); return
    rel = url[len(BASE):].split("#")[0].split("?")[0] or "index.html"
    f = ROOT / rel
    if f.is_file():
        route.fulfill(status=200, body=f.read_bytes(), headers={"content-type": mimetypes.guess_type(str(f))[0] or "application/octet-stream"})
    else:
        route.fulfill(status=404, body=b"")

errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for name, w, h in sizes:
        ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, is_mobile=name.startswith("phone"), has_touch=name.startswith("phone"))
        if os.environ.get("STUB"): ctx.add_init_script(STUB)
        if os.environ.get("THEME"): ctx.add_init_script("try{localStorage.setItem('wb-theme','%s')}catch(e){}" % os.environ["THEME"])
        ctx.route("**/*", handler)
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append("console." + m.type + ": " + m.text) if m.type in ("error",) else None)
        for st in steps:
            nm, rest = st.split("=", 1)
            parts = rest.split(";")
            pg.goto(BASE + "index.html#" + parts[0]); pg.reload(); pg.wait_for_timeout(900)
            for a in parts[1:]:
                kind, arg = a.split(":", 1)
                try:
                    if kind == "click": pg.locator(arg).first.click(timeout=5000); pg.wait_for_timeout(500)
                    elif kind == "clickn":
                        sel, n = arg.rsplit("@", 1); pg.locator(sel).nth(int(n)).click(timeout=5000); pg.wait_for_timeout(400)
                    elif kind == "wait": pg.wait_for_timeout(int(arg))
                    elif kind == "fill":
                        sel, txt = arg.split("=", 1); pg.locator(sel).first.fill(txt); pg.wait_for_timeout(300)
                    elif kind == "eval": r = pg.evaluate(arg); pg.wait_for_timeout(300); r is not None and errors.append(f"{nm}/{name}: eval -> {r}")
                except Exception as e:
                    errors.append(f"{nm}/{name}: step {a} failed: {str(e)[:160]}")
            modal = pg.locator(".scrim").count() > 0
            if modal:
                pg.screenshot(path=str(OUT / f"{nm}_{name}.png"), full_page=False)
                # also capture the whole modal content
                hh = pg.evaluate("(()=>{const m=document.querySelector('.modal');return m?m.scrollHeight+80:0})()")
                if hh > h:
                    pg.set_viewport_size({"width": w, "height": min(hh, 4000)}); pg.wait_for_timeout(300)
                    pg.screenshot(path=str(OUT / f"{nm}_{name}.png"))
                    pg.set_viewport_size({"width": w, "height": h})
            else:
                hh = pg.evaluate("document.documentElement.scrollHeight")
                pg.set_viewport_size({"width": w, "height": min(hh, 5000)}); pg.wait_for_timeout(300)
                pg.screenshot(path=str(OUT / f"{nm}_{name}.png"))
                pg.set_viewport_size({"width": w, "height": h})
        ctx.close()
    b.close()
print("\n".join(errors) if errors else "no errors")
