"""Build dist/modules/<id>/*.json from content/<id>/*.py and check everything.

Each module folder has base.py (META, CHAPTERS, SKILLS) and any number of
lessons_*.py (LESSONS), drills_*.py (DRILLS) and papers*.py (PAPERS).
To add a module (e.g. MA138), make content/ma138/ with the same files and list it in MODULES below.
"""
import importlib.util, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent
DIST = ROOT.parent / "dist" / "modules"
MODULES = ["ma140", "ma138"]


def load(path):
    spec = importlib.util.spec_from_file_location(path.stem + "_" + path.parent.name, path)
    m = importlib.util.module_from_spec(spec)
    sys.path.insert(0, str(path.parent))
    sys.modules.pop("base", None)  # each module folder has its own base.py
    spec.loader.exec_module(m)
    sys.path.pop(0)
    return m


def strings(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for v in x.values():
            yield from strings(v)
    elif isinstance(x, list):
        for v in x:
            yield from strings(v)


MATH = re.compile(r"\$\$([\s\S]+?)\$\$|\$((?:\\\$|[^$])+?)\$")

registry = []
problems = []
for mid in MODULES:
    d = ROOT / mid
    base = load(d / "base.py")
    lessons, drills, papers, cards, as_order, drop = [], [], [], [], {}, set()
    for f in sorted(d.glob("*.py")):
        if f.name in ("base.py", "boxes.py"):
            continue
        m = load(f)
        lessons += getattr(m, "LESSONS", [])
        drills += getattr(m, "DRILLS", [])
        papers += getattr(m, "PAPERS", [])
        cards += getattr(m, "CARDS", [])
        as_order.update(getattr(m, "AS_ORDER", {}))
        drop |= set(getattr(m, "DROP", set()))
    # boxes rewritten one claim per line, plus "Why it works" notes (content/<id>/boxes.py)
    bx = d / "boxes.py"
    if bx.exists():
        bm = load(bx)
        seen = set()
        for l in lessons:
            for sec in l["secs"]:
                for p in sec["p"]:
                    if isinstance(p, dict) and (l["id"], p["t"]) in bm.BOX:
                        p["x"] = bm.BOX[(l["id"], p["t"])]; seen.add((l["id"], p["t"]))
            for i, txt in getattr(bm, "WHY", {}).get(l["id"], []):
                l["secs"][i]["p"].append({"k": "why", "t": "Why it works", "x": txt})
        for k in set(bm.BOX) - seen: problems.append(f"boxes.py: no box {k}")
        for k in set(getattr(bm, "WHY", {})) - {l["id"] for l in lessons}: problems.append(f"boxes.py: no lesson {k}")
    # proof exercises become proof-ordering drills (steps = their solution, plus decoys)
    known = {x["id"] for x in drills}
    for k in list(as_order) + list(drop):
        if k not in known: problems.append(f"proofs_as_ordering: unknown drill {k}")
    drills = [x for x in drills if x["id"] not in drop]
    for x in drills:
        if x["id"] in as_order:
            dec, steps = as_order[x["id"]]
            steps = list(steps or x["sol"])
            x.update({"type": "order", "steps": steps, "decoys": list(dec), "sol": steps})
            x.pop("answer", None)
    for x in drills:
        if x["type"] not in ("ex", "order", "error", "gap"): problems.append(f"{x['id']}: unknown type {x['type']}")
        if x.get("diff") not in ("Easy", "Medium", "Hard"): problems.append(f"{x['id']}: difficulty must be Easy, Medium or Hard")
        if not x.get("hints"): problems.append(f"{x['id']}: no hints")
        if not x.get("sol"): problems.append(f"{x['id']}: no step-by-step solution")
        if x["type"] == "ex":
            if not x["answer"].get("display"): problems.append(f"{x['id']}: no answer line")
            v = x["answer"].get("value")
            if v is not None and not (isinstance(v, (int, float)) or v in ("inf", "-inf")): problems.append(f"{x['id']}: answer must be a number or inf")
        if x["type"] == "order" and len(x["decoys"]) < 3: problems.append(f"{x['id']}: proof ordering needs at least 3 decoys")
        if not re.fullmatch(r"[a-z0-9_]+", x["id"]): problems.append(f"{x['id']}: drill ids are lowercase letters, digits and _")
    cids = [c["id"] for c in cards]
    dupc = {i for i in cids if cids.count(i) > 1}
    if dupc: problems.append(f"{mid}: duplicate card ids {sorted(dupc)}")
    chs = {c["id"] for c in base.CHAPTERS}
    sk = set(base.SKILLS)
    lids = [l["id"] for l in lessons]
    dids = [x["id"] for x in drills]
    for name, ids in (("lesson", lids), ("drill", dids)):
        dup = {i for i in ids if ids.count(i) > 1}
        if dup: problems.append(f"{mid}: duplicate {name} ids {sorted(dup)}")
    for l in lessons:
        if l["ch"] not in chs: problems.append(f"{l['id']}: unknown topic {l['ch']}")
        for s in l["skills"]:
            if s not in sk: problems.append(f"{l['id']}: unknown skill {s}")
        for c in l["checks"]:
            if not (0 <= c["ans"] < len(c["opts"])): problems.append(f"{l['id']}: check answer out of range")
        if not re.fullmatch(r"[a-z0-9]+", l["id"]): problems.append(f"{l["id"]}: lesson ids must be lowercase letters and digits (they go in the URL hash)")
    for c in cards:
        if c["ch"] not in chs: problems.append(f"card {c['id']}: unknown topic {c['ch']}")
    for x in drills:
        if x["ch"] not in chs: problems.append(f"{x['id']}: unknown topic {x['ch']}")
        for s in x["skills"]:
            if s not in sk: problems.append(f"{x['id']}: unknown skill {s}")
        for li in x.get("lessons", []):
            if li not in lids: problems.append(f"{x['id']}: unknown lesson {li}")
        if x["type"] == "error" and not (0 <= x["bad"] < len(x["lines"])): problems.append(f"{x['id']}: bad line out of range")
        if x["type"] == "gap":
            n = len(re.findall(r"\{\{\s*\d*\s*\}\}", x["q"]))
            if n != len(x["blanks"]): problems.append(f"{x['id']}: {n} gaps but {len(x['blanks'])} blanks")
            for b in x["blanks"]:
                if not (0 <= b["ans"] < len(b["opts"])): problems.append(f"{x['id']}: blank answer out of range")
            for seg in MATH.finditer(x["q"]):
                if "{{" in (seg.group(1) or seg.group(2) or ""): problems.append(f"{x['id']}: a gap sits inside maths")
    for s, v in base.SKILLS.items():
        if v.get("lesson") and v["lesson"] not in lids: problems.append(f"skill {s}: unknown lesson {v['lesson']}")
    pids = [p["id"] for p in papers]
    for i in {i for i in pids if pids.count(i) > 1}: problems.append(f"duplicate paper id {i}")
    for p in papers:
        if p.get("kind") not in ("past", "practice", "topic"): problems.append(f"{p['id']}: kind must be past, practice or topic")
        if p.get("kind") == "topic" and p.get("ch") not in chs: problems.append(f"{p['id']}: topic exam needs a chapter")
        qm = {sum(x["marks"] for x in q["parts"]) for q in p["qs"]}
        if len(qm) != 1: problems.append(f"{p['id']}: questions carry different totals {sorted(qm)}")
        for q in p["qs"]:
            for x in q["parts"]:
                if x["ch"] not in chs: problems.append(f"{p['id']}/{x['id']}: unknown topic")
                for s in x["skills"]:
                    if s not in sk: problems.append(f"{p['id']}/{x['id']}: unknown skill {s}")

    # every formula must render in KaTeX
    maths = set()
    for s in strings([lessons, drills, papers, cards, base.CHAPTERS]):
        if s.count("$") % 2 and "\\$" not in s:
            problems.append("odd number of $ in: " + s[:80])
        # no $ may survive outside maths, paragraph by paragraph as the page splits them
        for para in re.split(r"\n\s*\n", s):
            if "$" in MATH.sub("", para).replace("\\$", ""):
                problems.append("stray $ in: " + para[:80])
            for line in para.split("\n"):
                if re.match(r"^\s*[-*•]\s+", line) and "$" in MATH.sub("", line).replace("\\$", ""):
                    problems.append("maths split across a list line: " + line[:80])
        if "§" in s:
            problems.append("§ in: " + s[:80])
        for m in MATH.finditer(s):
            maths.add(("D" if m.group(1) is not None else "I") + (m.group(1) if m.group(1) is not None else m.group(2)))
    # the page renders inline maths in display style and turns a/b into \dfrac (as the trading app does), so check the same
    core = (ROOT.parent / "src" / "core.jsx").read_text()
    fr = core[core.index("const FR_ATOM"):core.index("\n", core.index("const fracTex = "))]
    js = ("const k=require('katex');const xs=JSON.parse(require('fs').readFileSync(0,'utf8'));const bad=[];" + fr +
          "for(const x of xs){const d=x[0]==='D';let e=fracTex(x.slice(1));if(!d)e='\\displaystyle '+e;try{k.renderToString(e,{displayMode:d,throwOnError:true,strict:'ignore'})}catch(err){bad.push(x.slice(1)+'  =>  '+err.message.slice(0,120))}}"
          "console.log(JSON.stringify(bad))")
    r = subprocess.run(["node", "-e", js], input=json.dumps(sorted(maths)), capture_output=True, text=True, cwd=ROOT.parent)
    if r.returncode:
        problems.append("katex check failed: " + r.stderr[:400])
    else:
        for b in json.loads(r.stdout):
            problems.append("KaTeX: " + b)

    out = DIST / mid
    out.mkdir(parents=True, exist_ok=True)
    files = {
        "module.json": {**base.META, "chapters": base.CHAPTERS, "skills": base.SKILLS},
        "lessons.json": {"lessons": lessons},
        "drills.json": {"drills": drills},
        "cards.json": {"cards": cards},
        "exams.json": {"papers": papers},
    }
    for name, obj in files.items():
        def _trim(o):  # stray spaces at the ends of text (27 Nov audit)
            return o.strip() if isinstance(o, str) else [_trim(x) for x in o] if isinstance(o, list) else {k: _trim(v) for k, v in o.items()} if isinstance(o, dict) else o
        obj = _trim(obj)
        (out / name).write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    registry.append({"id": mid, **{k: base.META[k] for k in ("code", "title", "short", "term")}, "files": list(files)})
    types = {}
    for x in drills: types[x["type"]] = types.get(x["type"], 0) + 1
    diffs = {}
    for x in drills: diffs[x["diff"]] = diffs.get(x["diff"], 0) + 1
    nums = sum(1 for x in drills if x["type"] == "ex" and "value" in x["answer"])
    print(f"{mid}: {len(lessons)} lessons, {len(drills)} drills {types} {diffs}, {nums} with answer boxes, {len(cards)} cards, {len(papers)} papers, {sum(len(q['parts']) for p in papers for q in p['qs'])} exam parts, {len(maths)} formulas")

(DIST / "index.json").write_text(json.dumps({"modules": registry}, ensure_ascii=False, indent=1), encoding="utf8")
if problems:
    print("\n".join("PROBLEM: " + p for p in problems))
    sys.exit(1)
print("content OK")
