"""MA138 Sets and Numbers: module meta, topics and skills, plus small constructors used by the content files
(the same constructors as MA140, so the app treats both modules alike)."""

META = {
    "code": "MA138",
    "title": "Sets and Numbers",
    "short": "Sets and Numbers",
    "term": "Year 1 · Term 1",
}

# Topic names only (no chapter numbers), in the order of the notes.
CHAPTERS = [
    {"id": "sets", "name": "Sets and functions", "examinable": True},
    {"id": "rel", "name": "Relations and modular arithmetic", "examinable": True},
    {"id": "logic", "name": "Logic and proof", "examinable": True},
    {"id": "euclid", "name": "The euclidean algorithm", "examinable": True},
    {"id": "groups", "name": "Groups", "examinable": True},
]

SKILLS = {
    "setnot": {"name": "Sets, subsets and equality", "lesson": "sets"},
    "power": {"name": "Power sets and specification", "lesson": "power"},
    "inj": {"name": "Injective, surjective, bijective", "lesson": "card"},
    "cantor": {"name": "Cardinality and Cantor's theorem", "lesson": "card"},
    "product": {"name": "Products and graphical relations", "lesson": "pairs"},
    "setalg": {"name": "Unions, intersections, differences", "lesson": "setops"},
    "compose": {"name": "Composition and inverses", "lesson": "compose"},
    "image": {"name": "Images and preimages", "lesson": "compose"},
    "relprops": {"name": "Properties of relations", "lesson": "relations"},
    "orders": {"name": "Partial and total orders", "lesson": "relations"},
    "equiv": {"name": "Equivalence classes and partitions", "lesson": "quotient"},
    "welldef": {"name": "Well-defined functions on quotients", "lesson": "welldef"},
    "divis": {"name": "Divisibility and congruence", "lesson": "modular"},
    "modarith": {"name": "Modular arithmetic", "lesson": "modular"},
    "bool": {"name": "Boolean operators and laws", "lesson": "booleans"},
    "truth": {"name": "Truth tables and tautologies", "lesson": "truth"},
    "quant": {"name": "Quantifiers and negation", "lesson": "quant"},
    "primes": {"name": "Primes and Euclid's theorem", "lesson": "proof"},
    "direct": {"name": "Direct proof, contraposition, cases", "lesson": "patterns"},
    "contra": {"name": "Proof by contradiction", "lesson": "patterns"},
    "construct": {"name": "Proof by construction", "lesson": "patterns"},
    "induction": {"name": "Induction", "lesson": "induction"},
    "wellorder": {"name": "Well-ordering principle", "lesson": "induction"},
    "strong": {"name": "Strong induction and factorisation", "lesson": "strong"},
    "pigeon": {"name": "Pigeonhole principle and finite sets", "lesson": "strong"},
    "gcd": {"name": "Greatest common divisors", "lesson": "gcd"},
    "euclid": {"name": "The euclidean algorithm", "lesson": "bezout"},
    "bezout": {"name": "Bézout's lemma and back-substitution", "lesson": "bezout"},
    "groupax": {"name": "Checking the group axioms", "lesson": "groups"},
    "subgroup": {"name": "Subgroups, orders and generators", "lesson": "subgroups"},
    "perm": {"name": "Two-line and cycle notation", "lesson": "cycles"},
    "parity": {"name": "Transpositions and parity", "lesson": "parity"},
    "hom": {"name": "Homomorphisms and isomorphisms", "lesson": "homs"},
    "coset": {"name": "Kernels, cosets and Lagrange", "lesson": "cosets"},
    "state": {"name": "Stating definitions exactly", "lesson": None},
}


# ---------- lesson pieces ----------
def D(t, x):
    return {"k": "def", "t": t, "x": x}


def TH(t, x):
    return {"k": "thm", "t": t, "x": x}


def PF(t, x):
    return {"k": "pf", "t": t, "x": x}


def WHY(x):
    """A "Why it works" note (MA140 adds these from boxes.py; here they sit in the section directly)."""
    return {"k": "why", "t": "Why it works", "x": x}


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
