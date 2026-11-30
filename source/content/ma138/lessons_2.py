"""Lessons: Relations, quotients and modular arithmetic (Chapter 2 of the MA138 notes)."""
from base import *

LESSONS = [
lesson("relations", "rel", 1, "Section 2.1", "Reflexive, symmetric and transitive relations",
  r"""The three properties behind equivalence relations, plus antisymmetric and total for partial and total orders; deciding each property with a proof or a counterexample.""",
  "relprops", ["relprops", "orders"],
  r"""A relation on $X$ is any subset of $X\times X$. Five properties sort them: **reflexive**, **symmetric**, **transitive** (together: an equivalence relation) and **antisymmetric**, **total** (with reflexive and transitive: partial and total orders). Each property is a "for all" statement, so it is **proved** in general and **disproved** with one counterexample.""",
  [
    sec("Reflexive, symmetric, transitive",
      D("Definition 2.1", r"""Let $R$ be a relation on $X$.
- **reflexive**: $x\,R\,x$ for all $x\in X$
- **symmetric**: for all $x,y\in X$, $x\,R\,y\Rightarrow y\,R\,x$
- **transitive**: for all $x,y,z\in X$, $x\,R\,y$ and $y\,R\,z\Rightarrow x\,R\,z$"""),
      r"""Example 2.2, on $\mathbb N$: $x=y$ has all three; the empty relation is symmetric and transitive but not reflexive; $x\le y$ is reflexive and transitive, not symmetric; $|x-y|\le1$ is reflexive and symmetric, not transitive ($0,1,2$); $x\ne y$ is only symmetric; $x<y$ is only transitive; $x+1=y$ has none of them.""",
      WHY(r"""- Picture $R$ as a set of points in $X\times X$. Reflexive: the whole diagonal $\{(x,x)\}$ is in $R$.
- Symmetric: $R$ is unchanged by reflecting in the diagonal $y=x$.
- Transitive has no single picture, which is why it is the property that usually needs a real argument.""")),
    sec("Equivalence relations",
      D("Definition 2.3", r"""$E$ is an **equivalence relation** on $X$ if it is reflexive, symmetric and transitive."""),
      r"""Equivalence relations are modelled on equality ("same parity", "same birth month", "congruent mod $n$"). Remark 2.4: equality of all sets is not an equivalence relation in the strict sense, because the collection of all sets is not a set. $\llbracket 4\rrbracket$ already carries $15$ equivalence relations (Practice Exercise 2.2), which is why Section 2.2 describes them by partitions instead."""),
    sec("Partial and total orders",
      D("Definition 2.5", r"""$R$ is **antisymmetric** if for all $x,y\in X$: $x\,R\,y$ and $y\,R\,x\Rightarrow x=y$."""),
      D("Definition 2.6", r"""$R$ is a **partial order** if it is reflexive, antisymmetric and transitive."""),
      D("Definitions 2.8, 2.9", r"""$R$ is **total** if for all $x,y\in X$: $x\,R\,y$ or $y\,R\,x$.
A **total order** is a partial order that is total."""),
      r"""Examples: $\le$ on $\mathbb N$, $\mathbb Z$, $\mathbb Q$, $\mathbb R$ is a total order. Divisibility on the positive naturals is a partial order but not total ($2\nmid3$ and $3\nmid2$). Example 2.7: $\subset$ on $\mathcal P(X)$ is a partial order (reflexive and transitive from Definition 1.7, antisymmetric by Lemma 1.10): the **boolean poset**.""",
      WHY(r"""- Symmetric and antisymmetric are **not** opposites. The identity relation is both; a relation can also be neither.
- Antisymmetric forbids two **different** elements from being related both ways; it says nothing about how often pairs are related one way.""")),
  ],
  [
    ex("Decide each property", r"""Practice Exercise 2.1: on $\mathbb N$, decide reflexive, symmetric, transitive for $x\,P\,y$ if $x+y=2$, and $x\,R\,y$ if $|x-y|\le2$.""",
       r"""$P$: not reflexive ($0+0\ne2$). Symmetric ($x+y=y+x$). Not transitive: $0\,P\,2$ and $2\,P\,0$ but not $0\,P\,0$.""",
       r"""$R$: reflexive ($|x-x|=0\le2$) and symmetric ($|x-y|=|y-x|$).""",
       r"""$R$ is not transitive: $0\,R\,2$ and $2\,R\,4$, but $|0-4|=4>2$."""),
    ex("Symmetric and transitive but not reflexive", r"""Give a relation on $X=\{0,1,2\}$ that is symmetric and transitive but not reflexive.""",
       r"""Take $R=\{(0,0),(0,1),(1,0),(1,1)\}$.""",
       r"""Symmetric: the only off-diagonal pairs are $(0,1)$ and $(1,0)$. Transitive: every chain $x\,R\,y\,R\,z$ stays inside $\{0,1\}$, where everything is related.""",
       r"""Not reflexive: $(2,2)\notin R$. The element $2$ is related to nothing, so symmetry and transitivity never force $2\,R\,2$."""),
    ex("Divisibility is a partial order", r"""Show that "$a$ divides $b$" is a partial order on $\mathbb N_{>0}$ and that it is not total.""",
       r"""Reflexive: $a=1\cdot a$. Transitive: $b=ka$, $c=lb$ gives $c=(lk)a$.""",
       r"""Antisymmetric: $b=ka$ and $a=lb$ give $a=lka$, so $lk=1$, so $k=l=1$ (positive integers) and $a=b$.""",
       r"""Not total: neither $2$ divides $3$ nor $3$ divides $2$."""),
  ],
  [r""""Symmetric and transitive implies reflexive": from $x\,R\,y$ and $y\,R\,x$ you get $x\,R\,x$, but only for $x$ that are related to **something**.""",
   r"""Disproving a property with a general argument, or proving it with one example. "For all" properties are proved in general and disproved by **one** explicit counterexample.""",
   r"""Treating symmetric and antisymmetric as opposites: equality is both, and the relation $\{(0,1),(1,0),(0,2)\}$ on $\llbracket 3\rrbracket$ is neither."""],
  [r"""Definitions of reflexive, symmetric, transitive and antisymmetric are 2 marks each (April 2025 Q3(b)); write the quantifier "for all $x,y\in A$" explicitly.""",
   r""""Give an example of a relation which is reflexive and symmetric but not transitive" and its variants (April 2025 Q3(c), 3 marks each): the examples above, $|x-y|\le1$ and $\le$, cover them.""",
   r"""April 2026 Q3: decide each property for a new relation such as $a-b=k^2$ on $\mathbb Z$, with a proof or a counterexample each time; and prove a relation on pairs is a partial order (8 marks)."""],
  [
    chk(r"""The relation $x<y$ on $\mathbb N$ is:""",
        [r"""reflexive and transitive""", r"""transitive only""", r"""symmetric and transitive""", r"""an equivalence relation"""],
        1, r"""Example 2.2(7): never $x<x$, and $x<y$ rules out $y<x$."""),
    chk(r"""On a non-empty set, the empty relation is:""",
        [r"""reflexive""", r"""symmetric and transitive, not reflexive""", r"""none of the three""", r"""an equivalence relation"""],
        1, r"""The conditions of symmetry and transitivity have no cases to check; reflexivity needs $(x,x)$ for each $x$."""),
    chk(r"""A total order must be:""",
        [r"""reflexive, symmetric, transitive""", r"""reflexive, antisymmetric, transitive, total""", r"""antisymmetric and total only""", r"""symmetric and total"""],
        1, r"""Definition 2.9: a partial order that is also total."""),
    chk(r"""Which relation on $\mathbb Z$ is **not** transitive?""",
        [r"""$x\le y$""", r"""$x=y$""", r"""$|x-y|\le1$""", r"""$x-y$ is even"""],
        2, r"""$0,1,2$: $|0-1|\le1$, $|1-2|\le1$ but $|0-2|=2$."""),
  ]),

lesson("quotient", "rel", 2, "Section 2.2", "Partitions, equivalence classes and quotients",
  r"""Partitions and equivalence classes, why they are the same thing (Corollary 2.14), the quotient $X{/}E$, and the integers built as a quotient of $\mathbb N^2$.""",
  "partition", ["equiv"],
  r"""An equivalence relation cuts a set into non-overlapping pieces, its **equivalence classes**, and every way of cutting a set into pieces comes from exactly one equivalence relation. The set of pieces is the **quotient** $X{/}E$. The first big use: the integers are a quotient of $\mathbb N^2$.""",
  [
    sec("Partitions",
      D("Definition 2.10", r"""$\mathcal P\subset\mathcal P(X)$ is a **partition** of $X$ if:
- every $P\in\mathcal P$ is non-empty
- every $x\in X$ lies in some $P\in\mathcal P$
- every $x\in X$ lies in at most one $P\in\mathcal P$
The elements of $\mathcal P$ are its **parts**."""),
      r"""Equivalently: no part is empty, $X=\bigcup_{P\in\mathcal P}P$, and two parts are either equal or disjoint. The five partitions of $\llbracket 3\rrbracket$, written with bars between parts, are $0|1|2$, $01|2$, $02|1$, $0|12$, $012$. $\llbracket 4\rrbracket$ has $15$ partitions (Practice Exercise 2.3)."""),
    sec("Equivalence classes and quotients",
      D("Definition 2.11", r"""For an equivalence relation $E$ on $X$ and $x\in X$: the **equivalence class** of $x$ is $[x]_E=\{y\in X\mid x\,E\,y\}$."""),
      D("Notation 2.12", r"""$X{/}E=\{[x]_E\mid x\in X\}$ is the **quotient** of $X$ by $E$.
$q_E:X\to X{/}E$, $q_E(x)=[x]_E$, is the **quotient map**."""),
      TH("Lemma 2.13", r"""$E$ an equivalence relation on $X$ $\Rightarrow$ $X{/}E$ is a partition of $X$."""),
      PF("Proof", r"""- Reflexive: $x\in[x]_E$, so every class is non-empty and every $x$ lies in some class.
- Suppose $z\in[x]_E\cap[y]_E$: then $x\,E\,z$ and $y\,E\,z$, so $z\,E\,y$ (symmetric) and $x\,E\,y$ (transitive).
- For $w\in[y]_E$: $y\,E\,w$ and $x\,E\,y$ give $x\,E\,w$, so $[y]_E\subset[x]_E$. Swapping $x$ and $y$ gives $[x]_E\subset[y]_E$.
- So two classes that meet are equal (Lemma 1.10). $\square$"""),
      TH("Corollary 2.14", r"""Taking $E\mapsto X{/}E$ is a **bijection** from equivalence relations on $X$ to partitions of $X$.
Its inverse sends a partition to "$x$ and $y$ lie in the same part"."""),
      WHY(r"""- Reflexive makes classes non-empty and cover $X$; symmetric and transitive make overlapping classes identical.
- So the three axioms of an equivalence relation are exactly the three conditions of a partition.
- In practice: $[x]_E=[y]_E\iff x\,E\,y$.""")),
    sec("The integers as a quotient",
      r"""Example 2.15: on $\mathbb N^2$ define $(p,q)\,E\,(r,s)\iff p+s=r+q$. It is an equivalence relation; transitivity adds the two equations and **cancels** in $\mathbb N$ (Practice Exercise 2.6).""",
      D("Definition 2.16", r"""$\mathbb Z=\mathbb N^2{/}E$; its elements are **integers**.
For $k\in\mathbb N$: $k_{\mathbb Z}=[(k,0)]_E$, with zero $0_{\mathbb Z}$ and one $1_{\mathbb Z}$."""),
      r"""The class of $(p,q)$ is the diagonal line of slope one through $(p,q)$ in the quarter plane: $[(p,0)]_E=\{(p+k,k)\mid k\in\mathbb N\}$ and $[(0,p)]_E=\{(k,p+k)\mid k\in\mathbb N\}$. Informally $(p,q)$ "is" $p-q$, which is why $(p,q)\,E\,(r,s)$ exactly when $p-q=r-s$."""),
  ],
  [
    ex("Partition to relation", r"""Write the equivalence relation on $\llbracket 3\rrbracket$ that corresponds to the partition $01|2$.""",
       r"""Relate two elements exactly when they lie in the same part.""",
       r"""Part $\{0,1\}$ gives $(0,0),(0,1),(1,0),(1,1)$; part $\{2\}$ gives $(2,2)$.""",
       r"""So $E=\{(0,0),(0,1),(1,0),(1,1),(2,2)\}$, with classes $[0]_E=[1]_E=\{0,1\}$ and $[2]_E=\{2\}$."""),
    ex("Classes of the integer relation", r"""In $\mathbb N^2$ with $(p,q)\,E\,(r,s)\iff p+s=r+q$, list three elements of $[(3,5)]_E$ and say which integer it is.""",
       r"""$(r,s)\in[(3,5)]_E\iff 3+s=r+5\iff s=r+2$.""",
       r"""So $(0,2),(1,3),(2,4),(3,5),\dots$: the class is $[(0,2)]_E=-2_{\mathbb Z}$."""),
    ex("Intersection of equivalence relations", r"""Let $E$ and $F$ be equivalence relations on $X$ and $G=E\cap F$. Show $G$ is reflexive and describe $[x]_G$.""",
       r"""Reflexive: $(x,x)\in E$ and $(x,x)\in F$, so $(x,x)\in E\cap F$.""",
       r"""$y\in[x]_G\iff (x,y)\in E$ and $(x,y)\in F\iff y\in[x]_E$ and $y\in[x]_F$.""",
       r"""So $[x]_G=[x]_E\cap[x]_F$ (the same element chase in both directions)."""),
  ],
  [r"""Thinking two classes can "partly overlap". Classes are equal or disjoint (Lemma 2.13).""",
   r"""Forgetting the non-empty condition: $\{\emptyset,\{0,1,2\}\}$ is **not** a partition of $\llbracket 3\rrbracket$.""",
   r"""Writing $[x]_E$ as a single element instead of a set: $[x]_E$ is a subset of $X$, and an element of $X{/}E$."""],
  [r"""April 2023 Q2: define an equivalence relation (1 mark), prove $E\cap F$ is one (6 marks: one paragraph per property), describe $[x]_{E\cap F}$ (3 marks), and show $E\cup F$ need not be transitive using partitions like $01|2$ and $0|12$.""",
   r"""When a question gives a partition, translate it into "same part" before checking anything.""",
   r"""Use bar notation ($01|2$) for partitions of small sets: it is quick and unambiguous."""],
  [
    chk(r"""How many partitions does $\llbracket 3\rrbracket$ have?""",
        [r"""$3$""", r"""$5$""", r"""$6$""", r"""$8$"""],
        1, r"""$0|1|2$, $01|2$, $02|1$, $0|12$, $012$."""),
    chk(r"""For an equivalence relation $E$, $[x]_E=[y]_E$ exactly when:""",
        [r"""$x=y$""", r"""$x\,E\,y$""", r"""$[x]_E\cap[y]_E=\emptyset$""", r"""$x\notin[y]_E$"""],
        1, r"""Classes that share an element are equal; $x\in[y]_E$ means $y\,E\,x$."""),
    chk(r"""Which is a partition of $\{1,2,3,4\}$?""",
        [r"""$\{\{1,2\},\{2,3\},\{4\}\}$""", r"""$\{\{1\},\{3,4\}\}$""", r"""$\{\{1,4\},\{2,3\}\}$""", r"""$\{\emptyset,\{1,2,3,4\}\}$"""],
        2, r"""The first overlaps, the second misses $2$, the last has an empty part."""),
    chk(r"""In $\mathbb Z=\mathbb N^2{/}E$, the pair $(2,7)$ represents:""",
        [r"""$5_{\mathbb Z}$""", r"""$-5_{\mathbb Z}$""", r"""$9_{\mathbb Z}$""", r"""$-9_{\mathbb Z}$"""],
        1, r"""$(2,7)\,E\,(0,5)$ since $2+5=0+7$, and $[(0,5)]_E=-[(5,0)]_E$."""),
  ]),

lesson("welldef", "rel", 3, "Section 2.3", "Well-defined functions and integer arithmetic",
  r"""Defining a function on a quotient by picking representatives, the (invar) check that makes it well-defined (Theorem 2.18), and arithmetic in $\mathbb Z$.""",
  "welldef", ["welldef"],
  r"""To add two integers $[(p,q)]_E$ and $[(r,s)]_E$ we look **inside** the classes, pick pairs, compute, and take a class again. That only makes sense if the answer does not depend on which pairs we picked. Checking that is called showing the function is **well-defined**, and it comes up every time a function is defined on a quotient, including $\mathbb Z{/}n\mathbb Z$.""",
  [
    sec("Operations on integers",
      D("Definition 2.17", r"""For $p,q,r,s\in\mathbb N$:
- $[(p,q)]_E+_{\mathbb Z}[(r,s)]_E=[(p+r,q+s)]_E$
- $[(p,q)]_E\times_{\mathbb Z}[(r,s)]_E=[(pr+qs,ps+qr)]_E$
- $-[(p,q)]_E=[(q,p)]_E$"""),
      r"""These are really functions of pairs. For $3_{\mathbb Z}+4_{\mathbb Z}$: representatives $(6,3),(6,2)$ give $[(12,5)]_E=7_{\mathbb Z}$; representatives $(10,7),(10,6)$ give $[(20,13)]_E=7_{\mathbb Z}$ again. Agreeing twice is luck, not proof."""),
    sec("Well-defined functions",
      TH("Theorem 2.18", r"""$E$ an equivalence relation on $X$, $f:X\to Y$ a function with
(invar) for all $x,x'\in X$: $x\,E\,x'\Rightarrow f(x)=f(x')$.
Then there is exactly one $f_E:X{/}E\to Y$ with $f=f_E\circ q_E$, namely $f_E([x]_E)=f(x)$."""),
      r"""In practice: (1) define $f$ on representatives, while pretending to define $f_E$; (2) check (invar); (3) declare $f_E$ **well-defined**. Functions of several classes, like $+_{\mathbb Z}$ on $(\mathbb N^2{/}E)^2$, are handled the same way, changing one or both representatives.""",
      WHY(r"""- A class $[x]_E$ has many names $x,x',x'',\dots$. A rule written in terms of the name must give the same output for every name.
- (invar) says exactly that: equivalent inputs give equal outputs.
- If (invar) fails, the "function" would give two answers for one class, which is not a function at all.""")),
    sec("Integer arithmetic is well-defined",
      TH("Lemma 2.19", r"""Addition, multiplication and negation on $\mathbb Z$ are well-defined."""),
      PF("Proof for addition", r"""- Let $(p,q)\,E\,(p',q')$ and $(r,s)\,E\,(r',s')$. Swapping as needed, $(p',q')=(p+P,q+P)$ and $(r',s')=(r+R,s+R)$ for some $P,R\in\mathbb N$.
- Then $(p'+r',q'+s')=(p+r+P+R,\ q+s+P+R)$.
- This lies in $[(p+r,q+s)]_E$, so the sum does not depend on the representatives. $\square$"""),
      TH("Corollary 2.21", r"""- $-0_{\mathbb Z}=0_{\mathbb Z}$
- $(-1_{\mathbb Z})\times_{\mathbb Z}(-1_{\mathbb Z})=1_{\mathbb Z}$"""),
      r"""Proof of the second: $-1_{\mathbb Z}=[(0,1)]_E$, and $[(0,1)]_E\times_{\mathbb Z}[(0,1)]_E=[(0\cdot0+1\cdot1,\ 0\cdot1+1\cdot0)]_E=[(1,0)]_E=1_{\mathbb Z}$. Corollary 2.22: $k\mapsto k_{\mathbb Z}$ is an injection $\mathbb N\to\mathbb Z$ that respects $+$ and $\times$, so we can now drop the subscripts."""),
  ],
  [
    ex("A rule that is not well-defined", r"""Does $f([(p,q)]_E)=p$ define a function $\mathbb Z\to\mathbb N$?""",
       r"""Check (invar): $(1,0)\,E\,(2,1)$ since $1+1=2+0$.""",
       r"""But $f$ would give $1$ from $(1,0)$ and $2$ from $(2,1)$: one class, two answers.""",
       r"""So the rule is **not** well-defined. The rule $[(p,q)]_E\mapsto p+q$ fails in the same way. A rule that only uses $p-q$, such as "is $p\ge q$?", passes (invar), because equivalent pairs have the same $p-q$."""),
    ex("Negation is well-defined", r"""Show $-[(p,q)]_E=[(q,p)]_E$ does not depend on the representative.""",
       r"""Let $(p,q)\,E\,(p',q')$, i.e. $p+q'=p'+q$.""",
       r"""We need $(q,p)\,E\,(q',p')$, i.e. $q+p'=q'+p$.""",
       r"""That is the same equation rearranged, so (invar) holds."""),
    ex("Well-defined mod $n$", r"""Is $[a]_6\mapsto[a]_3$ a well-defined function $\mathbb Z{/}6\mathbb Z\to\mathbb Z{/}3\mathbb Z$? Is $[a]_3\mapsto[a]_6$?""",
       r"""First: if $a\equiv a'\pmod 6$ then $6\mid a-a'$, so $3\mid a-a'$ and $[a]_3=[a']_3$. Well-defined.""",
       r"""Second: $0\equiv3\pmod3$ but $[0]_6\ne[3]_6$. Not well-defined."""),
  ],
  [r"""Checking (invar) on one or two numerical examples. It must be proved for **all** equivalent pairs.""",
   r"""Confusing well-defined with injective: (invar) is "equivalent inputs $\Rightarrow$ equal outputs", injectivity is the converse direction.""",
   r"""Forgetting that both arguments can change in a two-variable operation: change one, then the other (or both at once, as in Lemma 2.19)."""],
  [r"""Model solutions cite well-definedness when computing mod $n$: in April 2026 Q2(d), replacing $(3^4)^k$ by $1^k$ mod $5$ "uses the fact that multiplication mod 5 is a well defined operation". Say so in one line.""",
   r"""If asked whether a rule on classes defines a function, either prove (invar) or exhibit two equivalent representatives with different outputs."""],
  [
    chk(r"""A rule $f_E([x]_E)=f(x)$ is well-defined when:""",
        [r"""$f$ is injective""", r"""$x\,E\,x'\Rightarrow f(x)=f(x')$""", r"""$f(x)=f(x')\Rightarrow x\,E\,x'$""", r"""$f$ is surjective"""],
        1, r"""Condition (invar) of Theorem 2.18."""),
    chk(r"""In $\mathbb Z=\mathbb N^2{/}E$, $[(2,5)]_E+_{\mathbb Z}[(4,1)]_E$ equals:""",
        [r"""$[(6,6)]_E=0_{\mathbb Z}$""", r"""$[(3,0)]_E$""", r"""$[(6,1)]_E$""", r"""$[(8,5)]_E$"""],
        0, r"""$(2+4,5+1)=(6,6)$: $-3+3=0$."""),
    chk(r"""Which rule is a well-defined function $\mathbb Z{/}4\mathbb Z\to\mathbb Z{/}2\mathbb Z$?""",
        [r"""$[a]_4\mapsto[a]_2$""", r"""$[a]_4\mapsto[a]_3$""", r"""$[a]_4\mapsto a$""", r"""$[a]_4\mapsto[a/2]_2$"""],
        0, r"""$4\mid a-a'\Rightarrow 2\mid a-a'$."""),
  ]),

lesson("modular", "rel", 4, "Section 2.4", "Modular arithmetic",
  r"""Divisibility, congruence mod $n$, the classes $[a]_n$ and $\mathbb Z{/}n\mathbb Z$, computing powers mod $n$, and solving linear congruences by checking residues.""",
  "clock", ["divis", "modarith"],
  r"""Congruence mod $n$ is an equivalence relation on $\mathbb Z$ with exactly $n$ classes when $n>0$. Because $+$ and $\times$ are well-defined on the classes, you can reduce **at every step** of a calculation: this is what makes $2^{111}\bmod 7$ a two-line computation.""",
  [
    sec("Divisibility and congruence",
      D("Definition 2.23", r"""For $m,n\in\mathbb Z$: $m$ is a **multiple** of $n$ (and $n$ **divides** $m$, $n\mid m$) if $m=kn$ for some $k\in\mathbb Z$."""),
      r"""Practice Exercise 2.9: divisibility on $\mathbb Z$ is reflexive and transitive but not symmetric; $\pm1$ divide every integer; every integer divides $0$; and $0$ divides only $0$.""",
      D("Definition 2.24", r"""$a$ and $b$ are **congruent modulo $n$** if $a=b+kn$ for some $k\in\mathbb Z$, i.e. $n\mid a-b$.
We write $a\equiv b\pmod n$; $n$ is the **modulus** (Notation 2.25)."""),
      r"""$a$ is **even** if $a\equiv0\pmod2$ and **odd** if $a\equiv1\pmod2$. For example $11\equiv5\pmod2$ and $113\equiv26\pmod{29}$, since $113-26=87=3\times29$. Congruence mod $n$ is an equivalence relation on $\mathbb Z$ (Practice Exercise 2.11)."""),
    sec("Congruence classes",
      D("Notation 2.26", r"""$[a]_n=\{a+kn\mid k\in\mathbb Z\}$ is the **congruence class** of $a$.
$\mathbb Z{/}n\mathbb Z=\{[a]_n\mid a\in\mathbb Z\}$, with quotient map $q_n:\mathbb Z\to\mathbb Z{/}n\mathbb Z$."""),
      r"""Practice Exercises 2.12–2.13: the classes of $\mathbb Z{/}0\mathbb Z$ are singletons, $\mathbb Z{/}1\mathbb Z$ has one class, $\mathbb Z{/}n\mathbb Z=\mathbb Z{/}(-n)\mathbb Z$, and for $n>0$ the classes $[0]_n,[1]_n,\dots,[n-1]_n$ are distinct and are all of them, so $\mathbb Z{/}n\mathbb Z$ has exactly $n$ elements."""),
    sec("Arithmetic mod $n$",
      D("Definition 2.27", r"""On $\mathbb Z{/}n\mathbb Z$, with zero $[0]_n$ and one $[1]_n$:
- $[a]_n+_n[b]_n=[a+b]_n$
- $[a]_n\times_n[b]_n=[ab]_n$
- $-_n[a]_n=[-a]_n$"""),
      TH("Lemma 2.28", r"""These operations are well-defined, and they are commutative, associative and distributive."""),
      r"""Corollary 2.29: $q_n$ carries $+$, $\times$, $-$ in $\mathbb Z$ to the operations in $\mathbb Z{/}n\mathbb Z$. So you may replace any number by anything congruent to it, at any stage: $320=315+5$ gives $320\equiv5\pmod7$; $2^3=8\equiv1\pmod7$ gives $2^{111}=(2^3)^{37}\equiv1^{37}=1\pmod 7$.""",
      WHY(r"""- If $a\equiv a'$ and $b\equiv b'$ then $ab-a'b'=a(b-b')+b'(a-a')$, a multiple of $n$.
- So products (and sums) of congruent numbers are congruent: you can reduce before, during or after multiplying.
- Exponents are different: reduce the **base** mod $n$, but reduce an exponent only by using a power that is $\equiv1$.""")),
    sec("Linear congruences",
      D("Definition 2.30", r"""A **linear congruence** is $ax\equiv b\pmod n$ for fixed $a,b,n\in\mathbb Z$; its solutions are the integers $x$ that satisfy it."""),
      r"""Example 2.31: for $2x\equiv3\pmod5$ write $x=y+5k$ with $y\in\llbracket 5\rrbracket$; then $2x\equiv 2y$, and checking $y=0,\dots,4$ gives only $y=4$. The solution set is $[4]_5=\{4+5k\mid k\in\mathbb Z\}$. Some congruences have no solution: $2x\equiv1\pmod8$ fails because $2x-1$ is odd (Practice Exercise 2.15)."""),
  ],
  [
    ex("Powers mod 7", r"""Find the remainder of $2^{100}$ on division by $7$.""",
       r"""$2^1=2$, $2^2=4$, $2^3=8\equiv1\pmod7$: the powers cycle with period $3$.""",
       r"""$100=3\times33+1$, so $2^{100}=(2^3)^{33}\cdot2\equiv1^{33}\cdot2=2\pmod7$.""",
       r"""The remainder is $2$."""),
    ex("Solve by checking residues", r"""Find all $x\in\mathbb Z$ with $3x\equiv2\pmod7$.""",
       r"""Try $x=0,1,\dots,6$: $3x\equiv0,3,6,2,5,1,4$.""",
       r"""Only $x=3$ works ($9=7+2$).""",
       r"""Solution set $[3]_7=\{3+7k\mid k\in\mathbb Z\}$."""),
    ex("A congruence with several classes", r"""Solve $6x\equiv4\pmod{26}$.""",
       r"""$26\mid6x-4\iff13\mid3x-2$, so solve $3x\equiv2\pmod{13}$.""",
       r"""$3\times5=15\equiv2\pmod{13}$, so $x\equiv5\pmod{13}$.""",
       r"""Mod $26$ that is two classes: $x\in[5]_{26}\cup[18]_{26}$. Check: $6\times18=108=4\times26+4$."""),
  ],
  [r"""Reducing an exponent mod $n$: $2^{8}\not\equiv2^{8-7}\pmod 7$ ($2^8=256\equiv4$, but $2^1=2$). Reduce exponents by the cycle length of the powers instead.""",
   r"""Dividing a congruence by a common factor without changing the modulus: $2x\equiv2\pmod4$ has solutions $x=1$ **and** $x=3$, not just $x\equiv1$.""",
   r"""Forgetting that $a\equiv b\pmod n$ allows negative multiples: $-3\equiv4\pmod7$."""],
  [r"""April 2026 Q2(c) asks what it means for $a,b$ to be congruent mod $n$ (2 marks): "$a-b$ is divisible by $n$", or "$a=b+kn$ for some $k\in\mathbb Z$".""",
   r"""April 2026 Q2(d): all possible values of $3^m\bmod5$ (4 marks). The model answer lists the cycle $1,3,4,2$, writes $m=4k+r$ by division with remainder, and cites well-definedness of multiplication mod 5.""",
   r"""Last-digit questions are congruences mod $10$ (Exercise sheet 4)."""],
  [
    chk(r"""$-17\bmod 5$, as a number in $\llbracket 5\rrbracket$, is:""",
        [r"""$2$""", r"""$3$""", r"""$-2$""", r"""$17$"""],
        1, r"""$-17=-4\times5+3$."""),
    chk(r"""$\mathbb Z{/}6\mathbb Z$ has how many elements?""",
        [r"""$5$""", r"""$6$""", r"""$7$""", r"""infinitely many"""],
        1, r"""$[0]_6,\dots,[5]_6$ (Practice Exercise 2.13)."""),
    chk(r"""Which congruence has **no** integer solution?""",
        [r"""$2x\equiv3\pmod5$""", r"""$3x\equiv1\pmod7$""", r"""$2x\equiv1\pmod8$""", r"""$8x\equiv1\pmod7$"""],
        2, r"""$2x-1$ is odd, so never a multiple of $8$."""),
    chk(r"""The last digit of $7^{2022}$ is:""",
        [r"""$1$""", r"""$3$""", r"""$7$""", r"""$9$"""],
        3, r"""Powers of $7$ mod $10$ cycle $7,9,3,1$; $2022=4\times505+2$, so $7^{2022}\equiv7^2\equiv9$."""),
  ]),
]
