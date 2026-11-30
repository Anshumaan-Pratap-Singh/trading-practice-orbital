"""Lessons: Sets and functions (Chapter 1 of the MA138 notes). Boxes are written one claim per line, with
"Why it works" notes in place (the MA140 layout)."""
from base import *

LESSONS = [
lesson("sets", "sets", 1, "Section 1.1", "Sets and subsets",
  r"""A set is fixed by its elements alone; the empty set, subsets, $\llbracket n\rrbracket$, and proving $X=Y$ by double inclusion.""",
  "subsets", ["setnot"],
  r"""Everything in this module is built out of sets. A set is decided **only** by which elements it has: not their order, not how often they are written. The one technique to take away is **double inclusion**: to show $X=Y$, show $X\subset Y$ and $Y\subset X$.""",
  [
    sec("Sets and elements",
      r"""We write $x\in X$ for "$x$ is an element of $X$" and $y\notin X$ for "$y$ is not". A set can be listed between braces: $X=\{0,1,2\}$.""",
      D("Notation 1.2", r"""$\mathbb N=\{0,1,2,3,\dots\}$.
In this module $0$ **is** a natural number (in analysis it is often left out)."""),
      TH("Axiom 1.4 (Extension)", r"""Every $x\in X$ lies in $Y$, and every $y\in Y$ lies in $X$ $\Rightarrow$ $X=Y$."""),
      r"""So $\{0,1,2\}=\{0,2,1\}=\{1,2,0\}=\{0,0,0,1,2\}$: neither order nor repetition changes a set.""",
      WHY(r"""- A set has no "positions", only membership: the only question you can ask of $X$ is "is $x$ in it?".
- Extension says two sets that give the same answer to that question for every $x$ are the same set.
- So to count a set, count the **distinct** elements: $\{2,2,2\}=\{2\}$ has one element.""")),
    sec("The empty set",
      D("Definition 1.5", r"""A set with no elements is an **empty set**."""),
      r"""Any two empty sets $X$ and $Y$ are equal (Practice Exercise 1.1): "every $x\in X$ lies in $Y$" holds because there is no $x\in X$ to check, and likewise the other way, so extension gives $X=Y$.""",
      TH("Axiom 1.6 (Empty set)", r"""There is an empty set, written $\emptyset$."""),
      r"""Careful: $\emptyset$ has no elements, but $\{\emptyset\}$ has exactly one element (namely $\emptyset$)."""),
    sec("Subsets",
      D("Definition 1.7", r"""$X\subset Y$ ($X$ is a **subset** of $Y$) means: every $x\in X$ lies in $Y$.
In these notes $X\subset Y$ allows $X=Y$ (some books write $\subseteq$)."""),
      D("Notation 1.8", r"""For $n\in\mathbb N$: $\llbracket n\rrbracket=\{0,1,\dots,n-1\}=\{k\in\mathbb N\mid k<n\}$.
So $\llbracket 0\rrbracket=\emptyset$ and $\llbracket 3\rrbracket=\{0,1,2\}$."""),
      D("Definition 1.9", r"""A set with exactly one element is a **singleton**."""),
      r"""For every set $X$: $\emptyset\subset X$ and $X\subset X$ (Practice Exercise 1.2). The set $\llbracket 3\rrbracket$ has $8$ subsets: $\emptyset$, $\{0\}$, $\{1\}$, $\{2\}$, $\{0,1\}$, $\{0,2\}$, $\{1,2\}$, $\{0,1,2\}$. In general $\llbracket n\rrbracket$ has $2^n$ subsets: each element is either in or out (Practice Exercise 1.3)."""),
    sec("Equality by double inclusion",
      TH("Lemma 1.10", r"""For sets $X,Y$ the following are equivalent:
- $X=Y$
- $X\subset Y$ and $Y\subset X$"""),
      PF("Proof", r"""- ($\Rightarrow$) If $X=Y$ then $X\subset X$ (Practice Exercise 1.2) gives $X\subset Y$ and $Y\subset X$.
- ($\Leftarrow$) If $X\subset Y$ and $Y\subset X$, every element of $X$ is in $Y$ and every element of $Y$ is in $X$.
- So $X=Y$ by the axiom of extension. $\square$"""),
      WHY(r"""- "$X\subset Y$" is one half of extension, "$Y\subset X$" is the other half.
- That is why almost every set-equality proof in this module has two paragraphs: take $x\in X$, show $x\in Y$; take $y\in Y$, show $y\in X$.""")),
  ],
  [
    ex("Count the elements", r"""How many elements does each set have? (i) $\{1,2,1\}$ (ii) $\{\mathbb Z\}$ (iii) $\{\emptyset,\{\emptyset\}\}$ (iv) $\{\{1,2\},\{2,1\}\}$""",
       r"""(i) $\{1,2,1\}=\{1,2\}$: $2$ elements (repetition is ignored).""",
       r"""(ii) $\{\mathbb Z\}$ has **one** element, the set $\mathbb Z$ itself. What is inside $\mathbb Z$ does not matter.""",
       r"""(iii) $\emptyset\ne\{\emptyset\}$ (one has no elements, the other has one), so there are $2$ elements.""",
       r"""(iv) $\{1,2\}=\{2,1\}$ by extension, so the set is $\{\{1,2\}\}$: $1$ element."""),
    ex("The empty set is a subset of everything", r"""Prove that $\emptyset\subset X$ for every set $X$.""",
       r"""We must show: every $x\in\emptyset$ lies in $X$.""",
       r"""There is no $x\in\emptyset$, so there is nothing to check: the statement holds **vacuously**. Hence $\emptyset\subset X$."""),
    ex("Double inclusion", r"""Let $A=\{n\in\mathbb N\mid n<2\}$ and $B=\{n\in\mathbb N\mid n^2=n\}$. Show $A=B$.""",
       r"""$A\subset B$: $A=\{0,1\}$ and $0^2=0$, $1^2=1$.""",
       r"""$B\subset A$: if $n^2=n$ then $n(n-1)=0$, so $n=0$ or $n=1$, hence $n<2$.""",
       r"""Both inclusions hold, so $A=B$ by Lemma 1.10."""),
  ],
  [r"""Mixing up $\in$ and $\subset$: $1\in\{1,2\}$ and $\{1\}\subset\{1,2\}$, but $\{1\}\notin\{1,2\}$ and $1\not\subset\{1,2\}$ is meaningless (1 is not a set here).""",
   r"""Treating $\emptyset$ and $\{\emptyset\}$ as the same: the first has $0$ elements, the second has $1$.""",
   r"""Forgetting that $0\in\mathbb N$ in this module (the April 2025 and 2026 papers both state $\mathbb N=\{0,1,2,\dots\}$)."""],
  [r"""Quick-fire questions like "which of these sets are equal?" and "how many elements?" (April 2025 Q1(a),(b)) are 1 mark each: simplify each set (solve its defining equation, remove repeats) before comparing.""",
   r"""For any "show $X=Y$" write the two inclusions as two separate paragraphs and say "by double inclusion" (Lemma 1.10) at the end.""",
   r"""Elements of a set can be sets themselves: in $\{\{1\},\{2\}\}$ the elements are $\{1\}$ and $\{2\}$, not $1$ and $2$."""],
  [
    chk(r"""Which set is equal to $\{0,1,2\}$?""",
        [r"""$\{2,0,1,1\}$""", r"""$\{\{0\},\{1\},\{2\}\}$""", r"""$\{0,1\}$""", r"""$\{0,1,2,3\}$"""],
        0, r"""Order and repetition do not matter (Axiom 1.4); the second set has sets as elements."""),
    chk(r"""How many elements does $\{\emptyset,\{\emptyset\},\emptyset\}$ have?""",
        [r"""$0$""", r"""$1$""", r"""$2$""", r"""$3$"""],
        2, r"""The distinct elements are $\emptyset$ and $\{\emptyset\}$."""),
    chk(r"""Which statement is **false**?""",
        [r"""$\emptyset\subset\{1\}$""", r"""$\{1\}\subset\{1\}$""", r"""$1\in\{1,\{1\}\}$""", r"""$\{2\}\in\{1,2\}$"""],
        3, r"""The elements of $\{1,2\}$ are $1$ and $2$; the set $\{2\}$ is a subset, not an element."""),
    chk(r"""To prove $X=Y$ by double inclusion you show:""",
        [r"""$X\subset Y$ only""", r"""$X\subset Y$ and $Y\subset X$""", r"""$X\in Y$ and $Y\in X$""", r"""$X$ and $Y$ have the same number of elements"""],
        1, r"""Lemma 1.10. Equal size is not enough: $\{0\}$ and $\{1\}$ both have one element."""),
  ]),

lesson("power", "sets", 2, "Section 1.2", "Power sets, specification and functions",
  r"""The power set $\mathcal P(X)$, building subsets with $\{x\in X\mid S(x)\}$, and what a function is: domain, codomain and rule.""",
  "powerset", ["power"],
  r"""Two axioms let us make new sets: the **power set** collects all subsets of $X$, and **specification** carves out a subset by a property. Then comes the most important object in the module: a **function**, which is a domain, a codomain **and** a rule. Change any one of the three and you have a different function.""",
  [
    sec("Power sets",
      TH("Axiom 1.11 (Power set)", r"""For every set $X$ there is a set whose elements are exactly the subsets of $X$.
It is the **power set** $\mathcal P(X)$."""),
      r"""$\mathcal P(\{1,2\})=\{\emptyset,\{1\},\{2\},\{1,2\}\}$ and $\mathcal P(\emptyset)=\{\emptyset\}$. Since $\llbracket n\rrbracket$ has $2^n$ subsets, $\mathcal P(\llbracket n\rrbracket)$ has $2^n$ elements and $\mathcal P(\mathcal P(\llbracket n\rrbracket))$ has $2^{2^n}$.""",
      WHY(r"""- To build a subset of $\{x_1,\dots,x_n\}$ you make $n$ independent in/out choices.
- That gives $2\times2\times\dots\times2=2^n$ subsets, including $\emptyset$ (all out) and the whole set (all in).""")),
    sec("Specification",
      TH("Axiom 1.12 (Specification)", r"""$X$ a set, $S(x)$ a property $\Rightarrow$ there is a subset $Y\subset X$ whose elements are exactly the $x\in X$ for which $S(x)$ holds."""),
      D("Notation 1.13", r"""This subset is written $\{x\in X\mid S(x)\}$: "the set of $x$ in $X$ so that $S(x)$ holds"."""),
      r"""The containing set $X$ must be **specified**. For example $\llbracket 3\rrbracket=\{k\in\mathbb N\mid k<3\}$ uses $X=\mathbb N$ and $S(k)=(k<3)$. The same property over a different $X$ can give a different set: $\{x\in\mathbb Z\mid x^2=1\}=\{-1,1\}$ but $\{x\in\mathbb N\mid x^2=1\}=\{1\}$."""),
    sec("Functions",
      D("Definition 1.15", r"""A **function** $f:X\to Y$ consists of:
- a set $X$, the **domain**
- a set $Y$, the **codomain**
- a rule giving, for every $x\in X$, an element $f(x)\in Y$
Two functions are equal only if they have the same domain, the same codomain and the same rule."""),
      D("Definition 1.16", r"""If $y=f(x)$, then $y$ is the **image** of $x$ under $f$ and $x$ is a **preimage** of $y$."""),
      D("Definition 1.17", r"""The **identity function** $\mathrm{Id}_X:X\to X$ is $\mathrm{Id}_X(x)=x$."""),
      r"""Example 1.18: $x\mapsto x^2$ as $f:\mathbb R\to\mathbb R$, $g:\mathbb R_{\ge0}\to\mathbb R$, $h:\mathbb R\to\mathbb R_{\ge0}$, $k:\mathbb R_{\ge0}\to\mathbb R_{\ge0}$ gives **four different** functions: same rule, different domains or codomains."""),
    sec("Counting functions",
      TH("Lemma 1.19", r"""There are $27$ functions on $X=\{0,1,2\}$."""),
      PF("Proof", r"""- A function on $X$ has domain and codomain $X$, so it is fixed by listing $f(0),f(1),f(2)$.
- Each of the three images has $3$ possible values, with no other restriction.
- So there are $3\times3\times3=27$ rules, hence $27$ functions. $\square$"""),
      r"""The same argument shows there are $n^n$ functions on $\llbracket n\rrbracket$ (Practice Exercise 1.4), and $|Y|^{|X|}$ functions $X\to Y$ for finite $X,Y$."""),
  ],
  [
    ex("Power sets with sets inside", r"""Write down $\mathcal P(\{1,\{2\}\})$.""",
       r"""The set has two elements: $1$ and $\{2\}$.""",
       r"""Its subsets are $\emptyset$, $\{1\}$, $\{\{2\}\}$ and $\{1,\{2\}\}$.""",
       r"""So $\mathcal P(\{1,\{2\}\})=\{\emptyset,\{1\},\{\{2\}\},\{1,\{2\}\}\}$: $2^2=4$ elements. Note $\{\{2\}\}$, not $\{2\}$."""),
    ex("Empty, finite or infinite?", r"""Decide whether each set is empty, finite (non-empty) or infinite: (i) $\{x\in\mathbb Z\mid x^2-4=0\}$ (ii) $\{x\in\mathbb N\mid x+3=0\}$ (iii) $\{x\in\mathbb N\mid x^2\ge 0\}$""",
       r"""(i) $x^2=4$ gives $x=\pm2$, both in $\mathbb Z$: finite, $\{-2,2\}$.""",
       r"""(ii) $x=-3\notin\mathbb N$: empty.""",
       r"""(iii) every natural number satisfies $x^2\ge0$, so the set is $\mathbb N$: infinite."""),
    ex("Counting functions", r"""How many functions are there from $\llbracket 2\rrbracket$ to $\llbracket 3\rrbracket$, and from $\llbracket 3\rrbracket$ to $\llbracket 2\rrbracket$?""",
       r"""$\llbracket 2\rrbracket\to\llbracket 3\rrbracket$: choose $f(0)$ and $f(1)$, $3$ options each: $3^2=9$.""",
       r"""$\llbracket 3\rrbracket\to\llbracket 2\rrbracket$: choose $f(0),f(1),f(2)$, $2$ options each: $2^3=8$.""",
       r"""In general: (size of codomain)$^{\text{(size of domain)}}$, the argument of Lemma 1.19."""),
  ],
  [r"""$\mathcal P(\emptyset)=\{\emptyset\}$, not $\emptyset$: the empty set has one subset, itself.""",
   r"""Writing $\{2\}$ instead of $\{\{2\}\}$ for the subset containing the element $\{2\}$.""",
   r"""Calling $f:\mathbb R\to\mathbb R$ and $g:\mathbb R_{\ge0}\to\mathbb R$ "the same function" because the rule is the same. Domain and codomain are part of the function."""],
  [r""""Give the definition of the power set" (April 2025 Q1(c), 2 marks): $\mathcal P(A)$ is the set of all subsets of $A$, $\mathcal P(A)=\{B\mid B\subset A\}$.""",
   r""""Write down the power set of…" (April 2025 Q1(d), April 2026 Q1(i)): list $2^n$ subsets and count them as a check.""",
   r"""Sets given by specification (April 2026 Q1(j)): solve the condition **inside the stated set** ($\mathbb N$ versus $\mathbb Z$ changes the answer)."""],
  [
    chk(r"""How many elements does $\mathcal P(\{a,b,c\})$ have?""",
        [r"""$3$""", r"""$6$""", r"""$8$""", r"""$9$"""],
        2, r"""$2^3=8$ subsets."""),
    chk(r"""$\mathcal P(\emptyset)$ is:""",
        [r"""$\emptyset$""", r"""$\{\emptyset\}$""", r"""$\{\emptyset,\{\emptyset\}\}$""", r"""not defined"""],
        1, r"""The only subset of $\emptyset$ is $\emptyset$."""),
    chk(r"""$f:\mathbb Z\to\mathbb Z$ and $g:\mathbb Z\to\mathbb N$ are both given by $x\mapsto x^2$. Then:""",
        [r"""$f=g$, since the rules agree""", r"""$f\ne g$, since the codomains differ""", r"""$g$ is not a function""", r"""$f\ne g$, since the domains differ"""],
        1, r"""Definition 1.15: equal functions need the same domain, codomain and rule. $g$ is a function, since $x^2\in\mathbb N$."""),
    chk(r"""How many functions $\llbracket 4\rrbracket\to\llbracket 2\rrbracket$ are there?""",
        [r"""$8$""", r"""$16$""", r"""$6$""", r"""$2$"""],
        1, r"""Each of the $4$ inputs has $2$ possible images: $2^4=16$."""),
  ]),

lesson("card", "sets", 3, "Section 1.3", "Injections, surjections and Cantor's theorem",
  r"""Injective, surjective and bijective functions, cardinality and finite sets, and Cantor's theorem: no set surjects onto its power set.""",
  "cantor", ["inj", "cantor"],
  r"""Whether a function is injective ("no two inputs collide"), surjective ("every output is hit") or both depends on its **domain and codomain**, not just its rule. Bijections are how we compare sizes of sets, and Cantor's theorem shows that a set is always strictly smaller than its power set, even when the set is infinite.""",
  [
    sec("Three kinds of function",
      D("Definition 1.20", r"""$f:X\to Y$ is **injective** if for all $x,x'\in X$:
$$f(x)=f(x')\ \Rightarrow\ x=x'.$$
Every $y\in Y$ has **at most one** preimage."""),
      D("Definition 1.21", r"""$f:X\to Y$ is **surjective** if for every $y\in Y$ there is some $x\in X$ with $f(x)=y$.
Every $y\in Y$ has **at least one** preimage."""),
      D("Definition 1.22", r"""$f$ is **bijective** if it is injective and surjective.
Every $y\in Y$ has **exactly one** preimage."""),
      D("Definition 1.23", r"""A bijection $f:X\to X$ is a **permutation** of $X$."""),
      r"""Example 1.18 revisited, all with rule $x\mapsto x^2$: on $\mathbb R\to\mathbb R$ neither ($f(-1)=f(1)$, and $-1$ is not hit); on $\mathbb R_{\ge0}\to\mathbb R$ injective only; on $\mathbb R\to\mathbb R_{\ge0}$ surjective only; on $\mathbb R_{\ge0}\to\mathbb R_{\ge0}$ bijective.""",
      WHY(r"""- Injective is about the **domain**: shrinking the domain can only remove collisions.
- Surjective is about the **codomain**: shrinking the codomain to the set of values actually hit makes any function surjective.
- So always read the arrow $X\to Y$ before deciding.""")),
    sec("Cardinality",
      D("Definition 1.24", r"""$X$ and $Y$ have the **same cardinality**, $|X|=|Y|$, if there is a bijection $f:X\to Y$."""),
      D("Definition 1.25", r"""$X$ is **finite** if $|X|=|\llbracket n\rrbracket|$ for some $n\in\mathbb N$; then $|X|=n$.
(That $n$ is unique, by the pigeonhole principle: Practice Exercise 3.20(4).)"""),
      D("Definition 1.27", r"""$X$ is **infinite** if it is not finite."""),
      r"""There are $n!$ permutations of $\llbracket n\rrbracket$ (Practice Exercise 1.6): $n$ choices for $f(0)$, then $n-1$ for $f(1)$ (it must differ), and so on. A proper subset can have the same cardinality as the whole set when the set is infinite: $n\mapsto 2n$ is a bijection from $\mathbb N$ onto the even naturals."""),
    sec("Cantor's theorem",
      TH("Theorem 1.26 (Cantor's theorem)", r"""For every set $X$ and every function $f:X\to\mathcal P(X)$: $f$ is **not** surjective."""),
      PF("Proof", r"""- Suppose, for a contradiction, that $f$ is surjective.
- Let $C=\{x\in X\mid x\notin f(x)\}$ (specification). Then $C\in\mathcal P(X)$, so $C=f(c)$ for some $c\in X$.
- If $c\in C$: by the definition of $C$, $c\notin f(c)=C$. Contradiction.
- If $c\notin C$: then $c\notin f(c)$, so by the definition of $C$, $c\in C$. Contradiction.
- Both cases are impossible, so $f$ is not surjective. $\square$"""),
      r"""Consequences: there is no bijection $X\to\mathcal P(X)$, and no injection $\mathcal P(X)\to X$ (Practice Exercise 1.7). So $\mathcal P(\mathbb N)$ is "larger" than $\mathbb N$: there are different sizes of infinity (Remark 1.28). Russell's paradox, at the end of Section 1.3, is **not examinable**.""",
      WHY(r"""- $C$ is built to disagree with $f(x)$ at the element $x$ itself: $x\in C$ exactly when $x\notin f(x)$.
- So $C$ differs from every $f(x)$, and no $c$ can have $f(c)=C$.
- This "diagonal" self-reference is the same trick as in Russell's paradox.""")),
  ],
  [
    ex("Classify the function", r"""Is $f:\mathbb Z\to\mathbb Z$, $f(n)=2n+1$ injective? Surjective?""",
       r"""Injective: $2n+1=2m+1\Rightarrow 2n=2m\Rightarrow n=m$.""",
       r"""Not surjective: $0$ is not hit, since $2n+1=0$ needs $n=-\tfrac12\notin\mathbb Z$.""",
       r"""Changing the codomain to the odd integers would make it a bijection."""),
    ex("A set in bijection with a proper subset", r"""Give sets $A\subset B$ with $A\ne B$ and a bijection $f:A\to B$, and justify it.""",
       r"""Take $A=\{0,2,4,\dots\}$ (even naturals), $B=\mathbb N$ and $f(n)=n/2$.""",
       r"""Injective: $n/2=m/2\Rightarrow n=m$.""",
       r"""Surjective: for $k\in\mathbb N$, $2k\in A$ and $f(2k)=k$. So $f$ is a bijection, and $A\ne B$ since $1\notin A$."""),
    ex("Cantor on a small set", r"""Let $X=\{0,1\}$ and $f(0)=\{0,1\}$, $f(1)=\emptyset$. Find the set $C$ from Cantor's proof and check it is missed by $f$.""",
       r"""$0\in f(0)$, so $0\notin C$. $1\notin f(1)=\emptyset$, so $1\in C$.""",
       r"""$C=\{1\}$. Indeed $f(0)=\{0,1\}\ne\{1\}$ and $f(1)=\emptyset\ne\{1\}$, so $C$ is not in the image."""),
  ],
  [r"""Writing injectivity backwards: "$x=x'\Rightarrow f(x)=f(x')$" is true of **every** function. Injective is $f(x)=f(x')\Rightarrow x=x'$.""",
   r"""Deciding surjectivity without looking at the codomain: $x\mapsto x^2$ is surjective onto $\mathbb R_{\ge0}$ but not onto $\mathbb R$.""",
   r"""In Cantor's proof, defining $C=\{x\mid x\in f(x)\}$. The point of $C$ is to **disagree** with $f(x)$ at $x$."""],
  [r"""The three definitions are routine marks (April 2025 Q1(e): 2 marks each; April 2026 Q1(a)): use "for every $y\in Y$ there exists $x\in X$" with the quantifiers in that order.""",
   r""""Give an example… and justify" (April 2025 Q1(f), 3 marks): state $A$, $B$ and $f$ explicitly, then prove injective and surjective separately.""",
   r"""Cantor's theorem is a learning outcome: be able to reproduce the set $C$ and the two-case contradiction."""],
  [
    chk(r"""$f:\mathbb N\to\mathbb N$, $f(n)=n+1$ is:""",
        [r"""injective but not surjective""", r"""surjective but not injective""", r"""bijective""", r"""neither"""],
        0, r"""$n+1=m+1\Rightarrow n=m$; but $0$ has no preimage in $\mathbb N$."""),
    chk(r"""Which statement is the definition of $f:X\to Y$ being surjective?""",
        [r"""$\forall x\in X\ \exists y\in Y: f(x)=y$""", r"""$\forall y\in Y\ \exists x\in X: f(x)=y$""", r"""$\exists x\in X\ \forall y\in Y: f(x)=y$""", r"""$\forall x,x'\in X: f(x)=f(x')\Rightarrow x=x'$"""],
        1, r"""Every $y$ in the codomain is hit. The first statement holds for every function; the last is injectivity."""),
    chk(r"""How many permutations does $\llbracket 4\rrbracket$ have?""",
        [r"""$4$""", r"""$16$""", r"""$24$""", r"""$256$"""],
        2, r"""$4!=24$; $256=4^4$ counts all functions on $\llbracket 4\rrbracket$."""),
    chk(r"""Cantor's theorem implies that, for every set $X$:""",
        [r"""$X$ is finite""", r"""there is no injection $X\to\mathcal P(X)$""", r"""there is no surjection $X\to\mathcal P(X)$""", r"""$\mathcal P(X)$ is finite"""],
        2, r"""$x\mapsto\{x\}$ **is** an injection $X\to\mathcal P(X)$; what fails is surjectivity."""),
  ]),

lesson("pairs", "sets", 4, "Section 1.4", "Ordered pairs, products and graphical relations",
  r"""Ordered pairs and $X\times Y$, relations as subsets of $X\times Y$, and the formal definition of a function as a graphical relation.""",
  "graphical", ["product"],
  r"""Definition 1.15 left "rule" undefined. This section fixes that: a **relation** from $X$ to $Y$ is just a subset of $X\times Y$, and a **function** is a relation that pairs each $x$ with **exactly one** $y$. On $\mathbb R\times\mathbb R$ that is the vertical line test.""",
  [
    sec("Ordered pairs and products",
      TH("Axiom 1.31 (Pair)", r"""For sets $X,Y$ there is a set whose elements are exactly $X$ and $Y$: the unordered pair $\{X,Y\}$."""),
      D("Definition 1.32", r"""The **ordered pair** $(x,y)$ has first entry $x$ and second entry $y$.
$(x,y)=(x',y')\iff x=x'$ and $y=y'$."""),
      D("Definition 1.34", r"""The **cartesian product** is $X\times Y=\{(x,y)\mid x\in X,\ y\in Y\}$.
We write $X^2$ for $X\times X$."""),
      r"""Axioms 1.33 and 1.35 say ordered pairs and $X\times Y$ exist. $|\llbracket m\rrbracket\times\llbracket n\rrbracket|=mn$ (Practice Exercise 1.8) and $X\times\emptyset=\emptyset\times X=\emptyset$ (Practice Exercise 1.9). Order matters: $\{1,2\}=\{2,1\}$ but $(1,2)\ne(2,1)$."""),
    sec("Relations",
      D("Definition 1.37", r"""A **relation** $R$ from $X$ to $Y$ consists of a domain $X$, a codomain $Y$, and a subset of $X\times Y$.
We write $x\,R\,y$ when $(x,y)\in R$; if $X=Y$ it is a relation **on** $X$."""),
      r"""Every set has the **empty relation** $\emptyset$, the **universal relation** $X\times Y$, and (when $X=Y$) the **identity relation** $\{(x,y)\in X^2\mid x=y\}$. The unit circle $S^1=\{(x,y)\in\mathbb R^2\mid x^2+y^2=1\}$ is a relation on $\mathbb R$ (Example 1.39)."""),
    sec("Graphical relations and functions",
      D("Definition 1.40", r"""A relation $G$ from $X$ to $Y$ is **graphical** if for every $x\in X$ there is **exactly one** $y\in Y$ with $x\,G\,y$."""),
      D("Definition 1.42", r"""A **function** $f:X\to Y$ is a graphical relation $G$ from $X$ to $Y$; we write $f(x)=y$ when $x\,G\,y$."""),
      r"""Example 1.41: $P=\{(x,y)\mid y=x^2\}$ is graphical; $Q=\{(x,y)\mid x=y^2\}$ is not, since $x=1$ is related to $y=\pm1$ and $x=-1$ to no $y$. On $\mathbb R^2$: graphical $\iff$ every vertical line meets the relation exactly once.""",
      WHY(r"""- "Exactly one" is two conditions: **at least one** $y$ (the rule is defined at every $x$) and **at most one** $y$ (the rule gives one answer).
- The circle fails both: $x=0$ has two $y$'s and $x=2$ has none.""")),
  ],
  [
    ex("Products and intersections", r"""Let $A=\{a,b\}$ and $B=\{b,c\}$. Write down $A\times B$, $(A\times B)\cap A$ and $(A\times B)\cap(B\times B)$.""",
       r"""$A\times B=\{(a,b),(a,c),(b,b),(b,c)\}$: $2\times2=4$ pairs.""",
       r"""$(A\times B)\cap A=\emptyset$: the elements of $A\times B$ are ordered pairs, the elements of $A$ are not.""",
       r"""$B\times B=\{(b,b),(b,c),(c,b),(c,c)\}$, so $(A\times B)\cap(B\times B)=\{(b,b),(b,c)\}$."""),
    ex("Is it graphical?", r"""On $X=\llbracket 3\rrbracket$, which of $R_1=\{(0,1),(1,1),(2,0)\}$ and $R_2=\{(0,1),(0,2),(2,2)\}$ are graphical?""",
       r"""$R_1$: $0,1,2$ each appear exactly once as a first entry: graphical (it is the function $0\mapsto1,1\mapsto1,2\mapsto0$).""",
       r"""$R_2$: $0$ is related to both $1$ and $2$, and $1$ to nothing: not graphical."""),
  ],
  [r"""Confusing $(x,y)$ with $\{x,y\}$: order matters for pairs, not for sets.""",
   r"""Thinking $A\subset A\times B$ or that $(A\times B)\cap A$ is non-empty: pairs and plain elements never coincide here.""",
   r"""Calling a relation graphical when some $x$ has **no** partner: every $x$ in the domain needs exactly one $y$."""],
  [r"""Definitions of $X\times Y$ and of a relation from $X$ to $Y$ are 1-mark bookwork (April 2023 Q2(a),(b)): "a relation is any subset of $X\times Y$".""",
   r"""Product computations like April 2025 Q1(g)(iii)–(v) are 1 mark each: list pairs systematically, first entry from the first set.""",
   r"""Inclusions with products (April 2026 Q1(h)): take a general element $(a,c)$ and track each coordinate separately."""],
  [
    chk(r"""$|\{0,1,2\}\times\{5,6\}|$ equals:""",
        [r"""$5$""", r"""$6$""", r"""$8$""", r"""$9$"""],
        1, r"""$3\times2=6$ (Practice Exercise 1.8)."""),
    chk(r"""Which relation on $\mathbb R$ is graphical?""",
        [r"""$x^2+y^2=1$""", r"""$x=y^2$""", r"""$y=x^3$""", r"""$y\le x$"""],
        2, r"""Each $x$ has exactly one $y=x^3$. The others fail the vertical line test."""),
    chk(r"""$X\times\emptyset$ equals:""",
        [r"""$X$""", r"""$\emptyset$""", r"""$\{\emptyset\}$""", r"""$X\times X$"""],
        1, r"""A pair needs a second entry from $\emptyset$, and there is none."""),
  ]),

lesson("setops", "sets", 5, "Section 1.5", "New sets from old",
  r"""Unions, intersections and differences, the laws they obey (absorption, distributive, De Morgan), and proving set identities element by element.""",
  "venn", ["setalg"],
  r"""Union is the set version of "or", intersection of "and", and difference of "and not". Every law in this section (distributive, De Morgan, absorption) is proved the same way: take an element, translate membership into words with "or" and "and", and translate back.""",
  [
    sec("Union",
      r"""In mathematics "$P$ or $Q$" holds when **at least one** of $P$, $Q$ holds (it is inclusive).""",
      TH("Axiom 1.43 (Union)", r"""If $\mathcal X$ is a set whose elements are sets, the elements of elements of $\mathcal X$ form a set
$$\bigcup\mathcal X=\bigcup_{X\in\mathcal X}X=\{z\mid z\in X\text{ for some }X\in\mathcal X\}.$$"""),
      D("Notation 1.44", r"""$X\cup Y=\{z\mid z\in X\text{ or }z\in Y\}$ (the union over $\{X,Y\}$)."""),
      TH("Lemma 1.47", r"""For sets $X,Y,Z$:
- $X\cup\emptyset=X$ (identity)
- $(X\cup Y)\cup Z=X\cup(Y\cup Z)$ (associativity)
- $X\cup Y=Y\cup X$ (commutativity)
- $X\subset Y\iff X\cup Y=Y$ (absorption)
- $X\cup X=X$ (idempotent)"""),
      r"""Lemma 1.46: $X\subset X\cup Y$. Example 1.45: $\llbracket m\rrbracket\cup\llbracket n\rrbracket=\llbracket\max(m,n)\rrbracket$."""),
    sec("Intersection and difference",
      D("Definition 1.48", r"""For a set $\mathcal X$ of sets: $\bigcap\mathcal X=\{x\mid x\in X\text{ for every }X\in\mathcal X\}$.
$X\cap Y=\{z\mid z\in X\text{ and }z\in Y\}$; $X,Y$ are **disjoint** if $X\cap Y=\emptyset$."""),
      TH("Lemma 1.53", r"""For sets $X,Y,Z$:
- $X\cap\emptyset=\emptyset$ (annihilator)
- $(X\cap Y)\cap Z=X\cap(Y\cap Z)$ (associativity)
- $X\cap Y=Y\cap X$ (commutativity)
- $X\subset Y\iff X\cap Y=X$ (absorption)
- $X\cap X=X$ (idempotent)"""),
      D("Definition 1.54", r"""The **set-theoretic difference** is $X-Y=\{x\in X\mid x\notin Y\}$."""),
      r"""Lemma 1.49: intersections need no new axiom, since $\bigcap\mathcal X$ is carved out of $\bigcup\mathcal X$ by specification. Lemma 1.56: $X-\emptyset=X$, $\emptyset-X=\emptyset$, $X-X=\emptyset$; so difference is not commutative."""),
    sec("Distributive and De Morgan laws",
      TH("Lemma 1.57 (Distributive laws)", r"""- $X\cap(Y\cup Z)=(X\cap Y)\cup(X\cap Z)$
- $X\cup(Y\cap Z)=(X\cup Y)\cap(X\cup Z)$"""),
      TH("Lemma 1.58 (De Morgan's laws)", r"""- $X-(Y\cup Z)=(X-Y)\cap(X-Z)$
- $X-(Y\cap Z)=(X-Y)\cup(X-Z)$"""),
      PF("Proof of the first De Morgan law", r"""- $x\in X-(Y\cup Z)\iff x\in X$ and not ($x\in Y$ or $x\in Z$).
- $\iff x\in X$ and $x\notin Y$ and $x\notin Z$ ("not (A or B)" is "not A and not B").
- $\iff (x\in X$ and $x\notin Y)$ and $(x\in X$ and $x\notin Z)\iff x\in(X-Y)\cap(X-Z)$.
- Each step reverses, so both inclusions hold and the sets are equal. $\square$"""),
      WHY(r"""- Each set operation is a logical word in disguise: $\cup$ is "or", $\cap$ is "and", $-Y$ is "and not in $Y$".
- So every set law is a law of logic applied to the statement "$x\in\dots$"; the matching boolean laws appear in Section 3.1.""")),
  ],
  [
    ex("Prove a distributive law", r"""Prove $X\cap(Y\cup Z)=(X\cap Y)\cup(X\cap Z)$.""",
       r"""($\subset$) Let $x\in X\cap(Y\cup Z)$. Then $x\in X$, and $x\in Y$ or $x\in Z$. If $x\in Y$ then $x\in X\cap Y$; if $x\in Z$ then $x\in X\cap Z$. Either way $x\in(X\cap Y)\cup(X\cap Z)$.""",
       r"""($\supset$) Let $x\in(X\cap Y)\cup(X\cap Z)$. In either case $x\in X$, and $x\in Y$ or $x\in Z$, so $x\in X\cap(Y\cup Z)$.""",
       r"""Equal by double inclusion (Lemma 1.10)."""),
    ex("A union over a family", r"""Let $\mathcal X=\{X\subset\mathbb Z\mid 0\in X\}$. Find $\bigcup_{X\in\mathcal X}X$.""",
       r"""Every $X\in\mathcal X$ is a subset of $\mathbb Z$, so the union is a subset of $\mathbb Z$.""",
       r"""$\mathbb Z$ itself contains $0$, so $\mathbb Z\in\mathcal X$ and $\mathbb Z\subset\bigcup\mathcal X$.""",
       r"""So $\bigcup_{X\in\mathcal X}X=\mathbb Z$."""),
    ex("Absorption", r"""Show that if $X\subset Y$ then $X\cap Y=X$.""",
       r"""$X\cap Y\subset X$ always (Lemma 1.52).""",
       r"""If $x\in X$ then $x\in Y$ (as $X\subset Y$), so $x\in X\cap Y$. Hence $X\subset X\cap Y$, and $X\cap Y=X$."""),
  ],
  [r"""Reading "or" as exclusive: $x\in X\cup Y$ includes the case $x\in X\cap Y$.""",
   r"""Assuming $X-Y=Y-X$: $\{1,2\}-\{2\}=\{1\}$ but $\{2\}-\{1,2\}=\emptyset$.""",
   r"""Proving only one inclusion of a set identity, or "proving" it with one Venn diagram. A picture is a check, not a proof."""],
  [r"""Definitions with families of sets: "$\bigcup_{X\in\mathcal X}X=\{x\mid x\in X\text{ for some }X\in\mathcal X\}$" (April 2026 Q1(f), 2 marks). Intersection uses "for every".""",
   r"""Small computations ($A\cap B$, $A\cup B$) are 1 mark each (April 2025 Q1(g)); write the answer as a set in braces.""",
   r"""For identities, the expected structure is element-chasing in both directions; a chain of $\iff$ steps, each reversible, also earns full marks (April 2023 solutions use this)."""],
  [
    chk(r"""$\{1,2,3\}-\{3,4\}$ equals:""",
        [r"""$\{1,2\}$""", r"""$\{4\}$""", r"""$\{1,2,4\}$""", r"""$\{3\}$"""],
        0, r"""Keep the elements of the first set that are not in the second."""),
    chk(r"""Which is a correct De Morgan law?""",
        [r"""$X-(Y\cup Z)=(X-Y)\cup(X-Z)$""", r"""$X-(Y\cap Z)=(X-Y)\cup(X-Z)$""", r"""$X-(Y\cap Z)=(X-Y)\cap(X-Z)$""", r"""$X\cap(Y-Z)=(X\cap Y)\cup Z$"""],
        1, r"""Not in both $\iff$ missing from at least one."""),
    chk(r"""$X\subset Y$ is equivalent to:""",
        [r"""$X\cup Y=X$""", r"""$X\cap Y=Y$""", r"""$X\cup Y=Y$""", r"""$X-Y=Y$"""],
        2, r"""Absorption (Lemma 1.47(4)); also $X\cap Y=X$."""),
    chk(r"""$\llbracket 3\rrbracket\cap\llbracket 5\rrbracket$ equals:""",
        [r"""$\llbracket 3\rrbracket$""", r"""$\llbracket 5\rrbracket$""", r"""$\llbracket 8\rrbracket$""", r"""$\llbracket 2\rrbracket$"""],
        0, r"""$\llbracket 3\rrbracket\subset\llbracket 5\rrbracket$, so the intersection is $\llbracket\min(3,5)\rrbracket$."""),
  ]),

lesson("compose", "sets", 6, "Section 1.6", "New functions from old",
  r"""Composition and its associativity, left and right inverses (and how they detect injective and surjective maps), images and preimages.""",
  "composition", ["compose", "image"],
  r"""$g\circ f$ means **first $f$, then $g$**. Composition is associative but not commutative. The key result, Lemma 1.64, turns injectivity and surjectivity into algebra: injective means "has a left inverse", surjective means "has a right inverse".""",
  [
    sec("Composition",
      D("Definition 1.59", r"""For $f:X\to Y$ and $g:Y\to Z$, the **composition** $g\circ f:X\to Z$ is $(g\circ f)(x)=g(f(x))$."""),
      r"""Example 1.60: $f(x)=x^2$, $g(x)=x+1$ on $\mathbb R$ give $(f\circ g)(x)=(x+1)^2$ but $(g\circ f)(x)=x^2+1$, so $f\circ g\ne g\circ f$.""",
      TH("Lemma 1.61", r"""For $f:X\to Y$, $g:Y\to Z$, $h:Z\to W$: $\ h\circ(g\circ f)=(h\circ g)\circ f$."""),
      TH("Lemma 1.62", r"""For $f:X\to Y$: $\ f\circ\mathrm{Id}_X=\mathrm{Id}_Y\circ f=f$."""),
      TH("Lemma 1.66", r"""For $f:X\to Y$ and $g:Y\to Z$:
- $f,g$ injective $\Rightarrow$ $g\circ f$ injective
- $f,g$ surjective $\Rightarrow$ $g\circ f$ surjective"""),
      WHY(r"""- Injective: $g(f(x))=g(f(x'))$ gives $f(x)=f(x')$ ($g$ injective), then $x=x'$ ($f$ injective).
- Surjective: for $z\in Z$ pick $y$ with $g(y)=z$, then $x$ with $f(x)=y$; so $(g\circ f)(x)=z$.""")),
    sec("Left and right inverses",
      D("Definition 1.63", r"""For $f:X\to Y$ and $g:Y\to X$:
- $g\circ f=\mathrm{Id}_X$ $\Rightarrow$ $g$ is a **left inverse** of $f$ ($f$ is a **right inverse** of $g$)
- $g\circ f=\mathrm{Id}_X$ and $f\circ g=\mathrm{Id}_Y$ $\Rightarrow$ $g$ is an **inverse** of $f$"""),
      TH("Lemma 1.64", r"""For non-empty $X,Y$ and $f:X\to Y$:
- $f$ injective $\iff$ $f$ has a left inverse
- $f$ surjective $\iff$ $f$ has a right inverse
- $f$ bijective $\iff$ $f$ has an inverse, and then the inverse is unique"""),
      PF("Proof of the first part", r"""- ($\Rightarrow$) Fix $x_0\in X$. Define $g(y)=x$ if $f(x)=y$, and $g(y)=x_0$ if $y$ has no preimage. Injectivity makes $g$ well defined, and $g(f(x))=x$.
- ($\Leftarrow$) Let $g\circ f=\mathrm{Id}_X$ and $f(x)=f(x')$.
- Then $x=g(f(x))=g(f(x'))=x'$, so $f$ is injective. $\square$"""),
      D("Notation 1.65", r"""The unique inverse of a bijection $f$ is written $f^{-1}$. It is **not** the reciprocal $1/f$."""),
      ),
    sec("Images and preimages",
      D("Definition 1.67", r"""For $A\subset X$: the **image** $f(A)=\{f(x)\mid x\in A\}=\{y\in Y\mid \exists x\in A: f(x)=y\}$."""),
      D("Definition 1.68", r"""For $B\subset Y$: the **preimage** $f^{-1}(B)=\{x\in X\mid f(x)\in B\}$.
$f^{-1}(y)$ means $f^{-1}(\{y\})$ (Notation 1.69)."""),
      r"""Preimages exist for **every** function; $f^{-1}$ as a function needs $f$ bijective. Practice Exercise 1.16: for $x\mapsto x^2$, the preimage of $\{2\}$ is $\{-\sqrt2,\sqrt2\}$ on $\mathbb R$, $\{\sqrt2\}$ on $\mathbb R_{\ge0}$, and $\emptyset$ on $\mathbb Q$.""",
      WHY(r"""- The image pushes a subset forward; the preimage pulls one back.
- Preimages respect $\cup$, $\cap$ and $-$ exactly, because "$f(x)\in B$" is a condition on each $x$ separately.
- Images respect $\cup$ but only $f(A\cap B)\subset f(A)\cap f(B)$: two different points of $A$ and $B$ can land on the same value.""")),
  ],
  [
    ex("Cancelling on the left", r"""Let $f:X\to Y$, $g:Y\to Z$. Show that if $g\circ f$ is injective then $f$ is injective.""",
       r"""Suppose $f(x)=f(x')$.""",
       r"""Apply $g$: $g(f(x))=g(f(x'))$, i.e. $(g\circ f)(x)=(g\circ f)(x')$.""",
       r"""$g\circ f$ is injective, so $x=x'$. Hence $f$ is injective. ($g$ need not be injective.)"""),
    ex("Images and intersections", r"""Find $f:X\to Y$ and $A,B\subset X$ with $f(A\cap B)\ne f(A)\cap f(B)$.""",
       r"""Take $f:\{1,2\}\to\{0\}$, $f(1)=f(2)=0$, $A=\{1\}$, $B=\{2\}$.""",
       r"""$A\cap B=\emptyset$, so $f(A\cap B)=\emptyset$; but $f(A)\cap f(B)=\{0\}\cap\{0\}=\{0\}$."""),
    ex("A left inverse", r"""Find a left inverse of the injection $f:\mathbb N\to\mathbb N$, $f(n)=n+1$. Does it have a right inverse?""",
       r"""Define $g(m)=m-1$ for $m\ge1$ and $g(0)=0$ (any value works for $0$, which has no preimage).""",
       r"""Then $g(f(n))=g(n+1)=n$, so $g\circ f=\mathrm{Id}_{\mathbb N}$.""",
       r"""No right inverse: $f$ is not surjective ($0$ is never hit), so Lemma 1.64 rules it out."""),
  ],
  [r"""Composing in the wrong order: $(g\circ f)(x)=g(f(x))$ applies $f$ **first**.""",
   r"""Assuming $f^{-1}(B)$ needs $f$ to be bijective. The preimage set always exists; only the inverse **function** needs a bijection.""",
   r"""Claiming $f(A\cap B)=f(A)\cap f(B)$ or $f^{-1}(f(A))=A$ in general. Both can fail for non-injective $f$ (April 2023 Q1(e),(f))."""],
  [r"""April 2026 Q1(b)–(e): define $g\circ f$, prove "$g\circ f$ surjective $\Rightarrow g$ surjective", and give examples showing $f$ need not be surjective. Tiny examples on $\{1\}$ and $\{1,2\}$ are enough.""",
   r"""April 2023 Q1: image and preimage definitions (2 marks each), prove $f(A\cup B)=f(A)\cup f(B)$, and counterexamples with a constant function $f:\mathbb N\to\{0\}$.""",
   r"""When asked for a counterexample, give explicit sets and an explicit function, then compute both sides."""],
  [
    chk(r"""$f(x)=2x$ and $g(x)=x+3$ on $\mathbb R$. $(g\circ f)(1)$ equals:""",
        [r"""$5$""", r"""$8$""", r"""$6$""", r"""$4$"""],
        0, r"""$f$ first: $f(1)=2$, then $g(2)=5$. ($f\circ g$ would give $8$.)"""),
    chk(r"""$g\circ f=\mathrm{Id}_X$ for $f:X\to Y$, $g:Y\to X$. Which must be true?""",
        [r"""$f$ is surjective""", r"""$f$ is injective""", r"""$g$ is injective""", r"""$f$ is bijective"""],
        1, r"""Lemma 1.64: a left inverse forces $f$ injective (and $g$ surjective)."""),
    chk(r"""For $f:\mathbb R\to\mathbb R$, $f(x)=x^2$, what is $f^{-1}(\{4\})$?""",
        [r"""$\{2\}$""", r"""$\{16\}$""", r"""$\{-2,2\}$""", r"""undefined, since $f$ is not bijective"""],
        2, r"""All $x$ with $x^2=4$. Preimages exist for every function."""),
    chk(r"""Which is always true?""",
        [r"""$f(A\cap B)=f(A)\cap f(B)$""", r"""$f^{-1}(f(A))=A$""", r"""$f(f^{-1}(C))=C$""", r"""$f(A\cup B)=f(A)\cup f(B)$"""],
        3, r"""The other three fail for suitable non-injective or non-surjective $f$."""),
  ]),
]
