"""MA140 Mathematical Analysis I: module meta, topics and skills, plus small constructors used by the content files."""

META = {
    "code": "MA140",
    "title": "Mathematical Analysis I",
    "short": "Analysis I",
    "term": "Year 1 · Term 1",
}

# Topic names only (no chapter numbers), in the order of the notes.
CHAPTERS = [
    {"id": "prelim", "name": "Preliminaries", "examinable": True},
    {"id": "reals", "name": "The real numbers", "examinable": True},
    {"id": "seq", "name": "Sequences", "examinable": True},
    {"id": "series", "name": "Series", "examinable": True},
    {"id": "cont", "name": "Continuity", "examinable": True},
    {"id": "construct", "name": "Constructing the reals", "examinable": False},
]

SKILLS = {
    "quant": {"name": "Quantifiers and negation", "lesson": "logic"},
    "induction": {"name": "Induction and Bernoulli", "lesson": "bern"},
    "contra": {"name": "Proof by contradiction", "lesson": "sqrt2"},
    "bounds": {"name": "Bounds, sup and inf", "lesson": "sup"},
    "lub": {"name": "Using the LUB axiom", "lesson": "root2"},
    "arch": {"name": "Archimedean principle", "lesson": "arch"},
    "density": {"name": "Floor and density", "lesson": "dense"},
    "triangle": {"name": "Triangle inequality", "lesson": "abs"},
    "epsn": {"name": "ε–N proofs", "lesson": "epsn"},
    "limprops": {"name": "Properties of limits", "lesson": "limprops"},
    "aol": {"name": "Algebra of limits", "lesson": "aol"},
    "sandwich": {"name": "Sandwich rule", "lesson": "sandwich"},
    "growth": {"name": "Divergence and growth rates", "lesson": "growth"},
    "monotone": {"name": "Monotone and recursive sequences", "lesson": "mono"},
    "cauchy": {"name": "Cauchy sequences", "lesson": "cauchy"},
    "bw": {"name": "Subsequences and Bolzano–Weierstrass", "lesson": "bw"},
    "partial": {"name": "Partial sums and the term test", "lesson": "series"},
    "comparison": {"name": "Comparison test", "lesson": "compare"},
    "ratioroot": {"name": "Ratio and root tests", "lesson": "ratio"},
    "integral": {"name": "Integral test and p-series", "lesson": "integral"},
    "alternating": {"name": "Alternating and absolute convergence", "lesson": "alt"},
    "epsdelta": {"name": "ε–δ continuity", "lesson": "epsdelta"},
    "seqcont": {"name": "Sequential continuity", "lesson": "seqcont"},
    "algcont": {"name": "Building continuous functions", "lesson": "algcont"},
    "ivt": {"name": "Intermediate Value Theorem", "lesson": "ivt"},
    "evt": {"name": "Extreme Value Theorem", "lesson": "evt"},
    "inverse": {"name": "Intervals and inverses", "lesson": "inverse"},
    "state": {"name": "Stating definitions exactly", "lesson": None},
}


# ---------- lesson pieces ----------
def D(t, x):
    return {"k": "def", "t": t, "x": x}


def TH(t, x):
    return {"k": "thm", "t": t, "x": x}


def PF(t, x):
    return {"k": "pf", "t": t, "x": x}


def sec(h, *p):
    return {"h": h, "p": list(p)}


def ex(t, q, *a):
    return {"t": t, "q": q, "a": list(a)}


def chk(q, opts, ans, why):
    return {"q": q, "opts": list(opts), "ans": ans, "why": why}


def lesson(id, ch, n, ref, title, desc, art, skills, intro, secs, examples, traps, exam, checks, optional=False):
    return {"id": id, "ch": ch, "n": n, "ref": ref, "title": title, "desc": desc, "art": art, "skills": skills,
            "intro": intro, "secs": secs, "examples": examples, "traps": traps, "exam": exam, "checks": checks,
            "optional": optional}


# ---------- drills ----------
# ---------- drills ----------
# Every drill has hints (shown one at a time) and a step-by-step solution (shown on reveal), like the trading app.
def EX(id, ch, diff, skills, title, q, hints, sol, display, ans=None, tol=None, lessons=None):
    """An exercise. `display` is the short answer shown on the solution's Answer line.
    `ans` (a number, or "inf"/"-inf") turns on the answer box with Check; leave it out for proofs and yes/no answers,
    which are self-rated after the solution is revealed."""
    d = {"id": id, "type": "ex", "ch": ch, "diff": diff, "skills": skills, "title": title, "q": q,
         "hints": list(hints), "sol": list(sol), "answer": {"display": display}}
    if ans is not None:
        d["answer"]["value"] = ans
        if tol is not None: d["answer"]["tolerance"] = tol
    if lessons: d["lessons"] = lessons
    return d


def ORD(id, ch, diff, skills, title, q, steps, decoys, hints, why=None, lessons=None):
    """Proof ordering: the steps in the right order, plus decoys (at least 3) that look plausible but are wrong."""
    d = {"id": id, "type": "order", "ch": ch, "diff": diff, "skills": skills, "title": title, "q": q,
         "steps": list(steps), "decoys": list(decoys), "hints": list(hints), "sol": list(steps)}
    if why: d["why"] = why
    if lessons: d["lessons"] = lessons
    return d


def ERR(id, ch, diff, skills, title, q, lines, bad, why, hints, sol, lessons=None):
    """Spot the error: `bad` is the 0-based index of the first wrong line."""
    d = {"id": id, "type": "error", "ch": ch, "diff": diff, "skills": skills, "title": title, "q": q,
         "lines": list(lines), "bad": bad, "why": why, "hints": list(hints), "sol": list(sol)}
    if lessons: d["lessons"] = lessons
    return d


def GAP(id, ch, diff, skills, title, q, blanks, why, hints, sol, lessons=None):
    """Fill the gaps: q contains {{}} markers (outside maths); blanks is a list of (options, index of the right one)."""
    d = {"id": id, "type": "gap", "ch": ch, "diff": diff, "skills": skills, "title": title, "q": q,
         "blanks": [{"opts": list(o), "ans": a} for o, a in blanks], "why": why, "hints": list(hints), "sol": list(sol)}
    if lessons: d["lessons"] = lessons
    return d


# ---------- flashcards ----------
def CARD(id, ch, kind, ref, name, back, front=None, note=None):
    """kind: Definition, Theorem, Lemma, Proposition, Corollary, Axiom, Principle or Test; ref: its number in the notes."""
    d = {"id": id, "ch": ch, "kind": kind, "ref": ref, "name": name, "back": back}
    if front: d["front"] = front
    if note: d["note"] = note
    return d


# ---------- exam parts ----------
def part(id, label, marks, ch, skills, q, model, scheme):
    assert sum(m for _, m in scheme) == marks, (id, sum(m for _, m in scheme), marks)
    return {"id": id, "label": label, "marks": marks, "ch": ch, "skills": skills, "q": q, "model": model,
            "scheme": [{"d": d, "m": m} for d, m in scheme]}
