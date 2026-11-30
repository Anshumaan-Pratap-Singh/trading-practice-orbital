"""Lessons: Logic and proof (Chapter 3 of the MA138 notes)."""
from base import *

TT = r"""$$\begin{array}{cc|c|c|c|c}P&Q&(P\lor Q)&(P\land Q)&(P\to Q)&(P\leftrightarrow Q)\\\hline \mathrm T&\mathrm T&\mathrm T&\mathrm T&\mathrm T&\mathrm T\\ \mathrm T&\mathrm F&\mathrm T&\mathrm F&\mathrm F&\mathrm F\\ \mathrm F&\mathrm T&\mathrm T&\mathrm F&\mathrm T&\mathrm F\\ \mathrm F&\mathrm F&\mathrm F&\mathrm F&\mathrm T&\mathrm T\end{array}$$"""

LESSONS = [
lesson("booleans", "logic", 1, "Section 3.1", "Booleans and their operators",
  r"""Booleans, the operators $\neg,\lor,\land,\to,\leftrightarrow$, why $\neg$ and $\lor$ are enough, and the boolean laws (distributive, De Morgan) that mirror the set laws.""",
  "gates", ["bool"],
  r"""A **boolean operator** is just a function $\mathbb B^n\to\mathbb B$ where $\mathbb B=\{\mathrm T,\mathrm F\}$. The five basic ones ($\neg$, $\lor$, $\land$, $\to$, $\leftrightarrow$) are defined by their tables, and every other operator can be built from them, in fact from $\neg$ and $\lor$ alone. Their laws are the set laws of Section 1.5 with $\cup,\cap$ replaced by $\lor,\land$.""",
  [
    sec("Booleans and operators",
      D("Definitions 3.1, 3.2", r"""A **boolean** is an element of $\mathbb B=\{\mathrm T,\mathrm F\}$.
A **boolean operator** of **arity** $n\ge1$ is a function $f:\mathbb B^n\to\mathbb B$."""),
      D("Definition 3.3", r"""The **negation** $(\neg P)$ is $\mathrm F$ when $P=\mathrm T$ and $\mathrm T$ when $P=\mathrm F$."""),
      D("Definition 3.4", r"""The disjunction $\lor$ ("or"), conjunction $\land$ ("and"), implication $\to$ ("implies") and equivalence $\leftrightarrow$ ("is equivalent to"):
""" + TT),
      r"""Read the $\to$ column carefully: $(P\to Q)$ is $\mathrm F$ **only** when $P=\mathrm T$ and $Q=\mathrm F$. A false hypothesis makes an implication true. There are $2^{2^2}=16$ operators of arity two; these four (with the two constants and two projections) are only some of them (Remark 3.5)."""),
    sec("Expressions",
      TH("Theorem 3.7", r"""Every boolean operator has an expression as a composition of the basic operators $\neg,\lor,\land,\to,\leftrightarrow$."""),
      TH("Proposition 3.8", r"""$B$ and $C$ equal as functions, $B$ a clause of $A$ $\Rightarrow$ replacing one copy of $B$ in $A$ by $C$ gives an expression equal to $A$ as a function."""),
      TH("Theorem 3.9", r"""Every boolean operator has an expression using only $\neg$ and $\lor$, since
- $(P\land Q)=(\neg((\neg P)\lor(\neg Q)))$
- $(P\to Q)=((\neg P)\lor Q)$
- $(P\leftrightarrow Q)=((P\to Q)\land(Q\to P))$"""),
      r"""Example 3.6: $((P\land P)\land(Q\land Q))=(P\land Q)$; $((P\to(\neg P))\to Q)=((\neg P)\to Q)=(P\lor Q)$; and $((P\leftrightarrow(\neg P))\leftrightarrow(Q\leftrightarrow(\neg Q)))$ is $(\mathrm F\leftrightarrow\mathrm F)=\mathrm T$ for all $P,Q$."""),
    sec("Boolean algebra",
      TH("Lemmas 3.10, 3.11", r"""For booleans $P,Q,R$:
- $(P\lor\mathrm T)=\mathrm T$, $(P\lor\mathrm F)=P$; $\ (P\land\mathrm T)=P$, $(P\land\mathrm F)=\mathrm F$
- $\lor$ and $\land$ are associative, commutative and idempotent
- absorption: $(P\to Q)=\mathrm T\iff(P\lor Q)=Q\iff(P\land Q)=P$"""),
      TH("Lemma 3.12 (Distributive laws)", r"""- $(P\land(Q\lor R))=((P\land Q)\lor(P\land R))$
- $(P\lor(Q\land R))=((P\lor Q)\land(P\lor R))$"""),
      TH("Lemma 3.13 (De Morgan's laws)", r"""- $(\neg(P\lor Q))=((\neg P)\land(\neg Q))$
- $(\neg(P\land Q))=((\neg P)\lor(\neg Q))$"""),
      WHY(r"""- These are the set laws of Lemmas 1.47, 1.53, 1.57, 1.58 read as statements about "$x\in$".
- $x\in X\cup Y$ is "$x\in X$ $\lor$ $x\in Y$", $x\in X\cap Y$ is "$\land$", and $x\in X-Y$ is "$x\in X\land\neg(x\in Y)$".
- So one table check proves a boolean law, and the set law follows for free.""")),
  ],
  [
    ex(r"Rewrite with $\neg$ and $\lor$", r"""Write $(P\leftrightarrow Q)$ using only $\neg$ and $\lor$.""",
       r"""$(P\leftrightarrow Q)=((P\to Q)\land(Q\to P))=(((\neg P)\lor Q)\land((\neg Q)\lor P))$.""",
       r"""Replace the $\land$ by De Morgan: $(A\land B)=(\neg((\neg A)\lor(\neg B)))$.""",
       r"""Result: $(\neg((\neg((\neg P)\lor Q))\lor(\neg((\neg Q)\lor P))))$. Correct, if not pretty: Theorem 3.9 promises existence, not elegance."""),
    ex("When is an implication false?", r"""For which $(P,Q)$ is $((P\lor Q)\to(P\land Q))$ false?""",
       r"""An implication is false only when the hypothesis is $\mathrm T$ and the conclusion $\mathrm F$.""",
       r"""$(P\lor Q)=\mathrm T$ and $(P\land Q)=\mathrm F$ happens exactly when one of $P,Q$ is $\mathrm T$ and the other is $\mathrm F$.""",
       r"""So it is false at $\mathrm{TF}$ and $\mathrm{FT}$, true at $\mathrm{TT}$ and $\mathrm{FF}$: it equals $(P\leftrightarrow Q)$."""),
  ],
  [r"""Thinking $(P\to Q)$ is false when $P$ is false. "If $0=1$ then the moon is cheese" is **true**.""",
   r"""Negating $(P\land Q)$ as $((\neg P)\land(\neg Q))$. De Morgan swaps $\land$ and $\lor$.""",
   r"""Reading "or" as exclusive: $(\mathrm T\lor\mathrm T)=\mathrm T$."""],
  [r"""April 2025 Q2(f) asks you to write $(P\Rightarrow Q)\Leftrightarrow((\neg P)\lor Q)$ in words (2 marks): "$P$ implies $Q$ is equivalent to: $P$ is false or $Q$ is true". This is the definition of implication in Theorem 3.9.""",
   r"""Papers write implication as $\Rightarrow$ or $\to$ and equivalence as $\Leftrightarrow$ or $\leftrightarrow$; they mean the same operators."""],
  [
    chk(r"""$(\mathrm F\to\mathrm T)$ equals:""",
        [r"""$\mathrm T$""", r"""$\mathrm F$""", r"""undefined""", r"""$\mathrm T$ only if also $\mathrm T\to\mathrm F$"""],
        0, r"""Implication is $\mathrm F$ only at $\mathrm T\to\mathrm F$."""),
    chk(r"""$(\neg(P\lor Q))$ equals:""",
        [r"""$((\neg P)\lor(\neg Q))$""", r"""$((\neg P)\land(\neg Q))$""", r"""$(P\land Q)$""", r"""$((\neg P)\to Q)$"""],
        1, r"""De Morgan (Lemma 3.13)."""),
    chk(r"""$(P\to Q)$ equals:""",
        [r"""$((\neg P)\lor Q)$""", r"""$(P\lor(\neg Q))$""", r"""$((\neg Q)\lor(\neg P))$""", r"""$(Q\to P)$"""],
        0, r"""The definition of implication used in Theorem 3.9."""),
    chk(r"""How many boolean operators of arity $2$ are there?""",
        [r"""$4$""", r"""$8$""", r"""$16$""", r"""$5$"""],
        2, r"""A function $\mathbb B^2\to\mathbb B$ chooses $\mathrm T$ or $\mathrm F$ for each of $4$ inputs: $2^4$."""),
  ]),

lesson("truth", "logic", 2, "Sections 3.1–3.2", "Truth tables and tautologies",
  r"""Building a truth table clause by clause (Algorithm 3.17), tautologies and antinomies, and the named tautologies: contraposition, modus ponens, excluded middle, contradiction.""",
  "truthtable", ["truth"],
  r"""A truth table evaluates an expression on every input at once: list the inputs in lexicographic order, then fill in the innermost clauses first and work outwards. An expression that is $\mathrm T$ on every row is a **tautology**, and tautologies are exactly the logical laws you use in proofs.""",
  [
    sec("Lookup tables in lexicographic order",
      r"""The inputs in $\mathbb B^n$ are listed with $\mathrm T$ before $\mathrm F$ in each place, like a dictionary: for $n=2$ the order is $\mathrm{TT},\mathrm{TF},\mathrm{FT},\mathrm{FF}$, and for $n=3$ it is $\mathrm{TTT},\mathrm{TTF},\mathrm{TFT},\mathrm{TFF},\mathrm{FTT},\mathrm{FTF},\mathrm{FFT},\mathrm{FFF}$. So a table for $n$ variables has $2^n$ rows.""",
      D("Algorithm 3.17", r"""To tabulate an expression:
- (1) make a table with $1+2^n$ rows, the expression on top, and fill the columns under the variables in lexicographic order
- (2) fill in each innermost clause (no parentheses inside) row by row
- (3) repeat for clauses whose sub-clauses are all filled, until the outermost operator is done
The column under the outermost operator is the lookup table."""),
      r"""Running example: $((P\lor Q)\to(Q\land P))$ has columns $(P\lor Q)=\mathrm{T,T,T,F}$ and $(Q\land P)=\mathrm{T,F,F,F}$, so the result is $\mathrm{T,F,F,T}$: the same operator as $(P\leftrightarrow Q)$."""),
    sec("Tautologies and antinomies",
      D("Definition 3.14", r"""$f:\mathbb B^n\to\mathbb B$ is a **tautology** if $f(x)=\mathrm T$ for all $x\in\mathbb B^n$, and an **antinomy** if $f(x)=\mathrm F$ for all $x$."""),
      r"""Example 3.15: $(P\to P)$ is a tautology ($\mathrm T\to\mathrm T$ and $\mathrm F\to\mathrm F$ are both $\mathrm T$); $(P\leftrightarrow(\neg P))$ is an antinomy. So is $(P\land(\neg P))$.""",
      TH("Lemma 3.16", r"""$A,B$ expressions of $f,g$ (same arity) $\Rightarrow$ $(A\leftrightarrow B)$ is a tautology $\iff f=g$."""),
      WHY(r"""- $(A\leftrightarrow B)$ is $\mathrm T$ on a row exactly when $A$ and $B$ agree on that row.
- So it is $\mathrm T$ on every row exactly when $A$ and $B$ agree everywhere, i.e. are the same function.
- This is how a truth table proves a logical law.""")),
    sec("Named tautologies",
      D("Laws", r"""- $((\neg(\neg P))\leftrightarrow P)$: double negation elimination
- $((P\to Q)\leftrightarrow((\neg Q)\to(\neg P)))$: contraposition
- $((P\to Q)\leftrightarrow((\neg P)\lor Q))$: definition of implication
- $((P\leftrightarrow Q)\leftrightarrow((P\to Q)\land(Q\to P)))$: definition of equivalence"""),
      D("Rules of deduction", r"""- $(P\lor(\neg P))$: law of the excluded middle
- $((P\land(P\to Q))\to Q)$: modus ponens
- $(((P\to Q)\land(Q\to R))\to(P\to R))$: transitivity of implication
- $(((\neg P)\to\mathrm F)\to P)$: argument by contradiction"""),
      r"""A tautology can also be shown **without** a table, by rewriting with laws already known (Proposition 3.8): for example $(P\to(Q\to R))$ and $(Q\to(P\to R))$ both rewrite to $((\neg P)\lor(\neg Q)\lor R)$, so their equivalence is a tautology."""),
  ],
  [
    ex("Modus ponens is a tautology", r"""Use a truth table to show $((P\land(P\to Q))\to Q)$ is a tautology.""",
       r"""Columns: $(P\to Q)=\mathrm{T,F,T,T}$; $(P\land(P\to Q))=\mathrm{T,F,F,F}$; $Q=\mathrm{T,F,T,F}$.""",
       r"""Outer $\to$: row 1 $\mathrm T\to\mathrm T=\mathrm T$; rows 2–4 have hypothesis $\mathrm F$, so $\mathrm T$.""",
       r"""Every row is $\mathrm T$: a tautology."""),
    ex("Is it a tautology?", r"""Is $((P\to Q)\lor(Q\to P))$ a tautology?""",
       r"""$(P\to Q)=\mathrm{T,F,T,T}$ and $(Q\to P)=\mathrm{T,T,F,T}$.""",
       r"""Their disjunction is $\mathrm{T,T,T,T}$.""",
       r"""Yes: on every row at least one of the two implications holds."""),
    ex("An antinomy", r"""Tabulate $((P\to Q)\leftrightarrow(\neg P))$.""",
       r"""$(P\to Q)=\mathrm{T,F,T,T}$; $(\neg P)=\mathrm{F,F,T,T}$.""",
       r"""$\leftrightarrow$ compares them: $\mathrm{F,T,T,T}$.""",
       r"""Neither a tautology nor an antinomy: it fails only at $P=Q=\mathrm T$."""),
  ],
  [r"""Listing rows in a different order. Mark schemes (April 2026 Q2(f): 1 mark per row) expect $\mathrm{TT},\mathrm{TF},\mathrm{FT},\mathrm{FF}$.""",
   r"""Skipping intermediate columns: write a column for every clause, so an error in one column costs one mark, not the table.""",
   r"""Confusing "not a tautology" with "an antinomy". One $\mathrm F$ row breaks a tautology; an antinomy needs $\mathrm F$ on **every** row."""],
  [r"""Truth tables appear every year: April 2025 Q2(g) (show a tautology, 1 mark per column), April 2026 Q2(f),(g) (tables for $(P\Rightarrow Q)\Leftrightarrow(\neg P)$ and $P\land(\neg P)$), April 2023 Q3(b) (three variables, $8$ rows).""",
   r""""Briefly give the definition of a tautology" (April 2023 Q3(a), 2 marks): a boolean operator $f:\mathbb B^n\to\mathbb B$ with $f(x)=\mathrm T$ for all $x\in\mathbb B^n$.""",
   r"""Finish with one sentence: "the final column is always $\mathrm T$, so the expression is a tautology"."""],
  [
    chk(r"""A truth table for an expression in $P,Q,R$ has how many rows of values?""",
        [r"""$3$""", r"""$6$""", r"""$8$""", r"""$9$"""],
        2, r"""$2^3=8$ inputs."""),
    chk(r"""Which is a tautology?""",
        [r"""$(P\to(\neg P))$""", r"""$(P\lor(\neg P))$""", r"""$(P\land(\neg P))$""", r"""$(P\leftrightarrow(\neg P))$"""],
        1, r"""The law of the excluded middle."""),
    chk(r"""The third row in lexicographic order for $(P,Q)$ is:""",
        [r"""$\mathrm{TF}$""", r"""$\mathrm{FT}$""", r"""$\mathrm{FF}$""", r"""$\mathrm{TT}$"""],
        1, r"""$\mathrm{TT},\mathrm{TF},\mathrm{FT},\mathrm{FF}$."""),
    chk(r"""$(A\leftrightarrow B)$ is a tautology exactly when:""",
        [r"""$A$ is a tautology""", r"""$A$ and $B$ give the same value on every row""", r"""$A$ and $B$ are written the same way""", r"""$B$ is an antinomy"""],
        1, r"""Lemma 3.16: equal as functions."""),
  ]),

lesson("quant", "logic", 3, "Section 3.3", "Quantifiers and their laws",
  r"""$\forall$ and $\exists$, why their order matters, negating quantified statements (Theorem 3.21), and which distributive laws hold (Theorem 3.22).""",
  "quantifier", ["quant"],
  r"""Statements such as "there are arbitrarily large primes" are built from **quantifiers**: $(\forall n\,(\exists p\,((p>n)\land\mathrm{Prime}(p))))$. Two skills matter: reading the order ($\forall\exists$ is not $\exists\forall$), and **negating** mechanically, by swapping each quantifier and negating what is inside.""",
  [
    sec("Quantifiers",
      D("Notation 3.19", r"""$\forall x\in X$ abbreviates "for all $x\in X$"; $\exists x\in X$ abbreviates "there exists $x\in X$".
With a fixed background set we write just $\forall x$, $\exists x$."""),
      D("Definition 3.20", r"""$(\forall x\in X\ S(x))$ holds iff $S(x)$ holds for **every** $x\in X$.
$(\exists x\in X\ S(x))$ holds iff $S(x)$ holds for **some** $x\in X$."""),
      r"""Theorem 3.18 ("there are arbitrarily large primes") becomes (euc): $(\forall n\,(\exists p\,((p>n)\land\mathrm{Prime}(p))))$ over $\mathbb N$. Swap the quantifiers and you get $(\exists p\,(\forall n\,((p>n)\land\mathrm{Prime}(p))))$, "some prime is bigger than every natural number", which is false (Practice Exercise 3.4).""",
      WHY(r"""- Read left to right: an $\exists$ may depend on every variable quantified before it.
- In (euc), $p$ comes after $n$, so $p$ may depend on $n$ (bigger $n$, bigger prime). With $\exists p\,\forall n$ one $p$ must work for all $n$ at once.""")),
    sec("Negating quantifiers",
      TH("Theorem 3.21", r"""- $(\neg(\forall x\ S(x)))$ holds $\iff$ $(\exists x\,(\neg S(x)))$ holds
- $(\neg(\exists x\ S(x)))$ holds $\iff$ $(\forall x\,(\neg S(x)))$ holds"""),
      r"""To negate a long statement, push $\neg$ inwards one symbol at a time: each $\forall$ becomes $\exists$ and vice versa (same order, same ranges), then De Morgan on the boolean part. Example: $\neg(\forall x\,(P(x)\lor Q(x)))=(\exists x\,((\neg P(x))\land(\neg Q(x))))$."""),
    sec("Distributing quantifiers",
      TH("Theorem 3.22", r"""- $(\forall x\,(R(x)\land S(x)))\iff((\forall x\,R(x))\land(\forall x\,S(x)))$
- $(\exists x\,(R(x)\lor S(x)))\iff((\exists x\,R(x))\lor(\exists x\,S(x)))$"""),
      r"""There are **no** such laws for $\forall$ over $\lor$ or $\exists$ over $\land$. Over $\mathbb N$, $(\forall n\,(\mathrm{Even}(n)\lor\mathrm{Odd}(n)))$ holds, but $((\forall n\,\mathrm{Even}(n))\lor(\forall n\,\mathrm{Odd}(n)))$ does not. Practice Exercise 3.5: $(\forall x\,(R(x)\to S(x)))$ implies $((\forall x\,R(x))\to(\forall x\,S(x)))$, but not conversely."""),
  ],
  [
    ex(r"Negate without $\neg$", r"""Over $\mathbb N$, let $S$ be $(\forall n\,(\mathrm{Even}(n)\lor\mathrm{Prime}(n)))$. Write $(\neg S)$ without the symbol $\neg$, and decide which of $S$, $(\neg S)$ holds.""",
       r"""$(\neg S)=(\exists n\,(\neg(\mathrm{Even}(n)\lor\mathrm{Prime}(n))))=(\exists n\,((\neg\mathrm{Even}(n))\land(\neg\mathrm{Prime}(n))))$.""",
       r"""Using $\mathrm{Odd}$ and $\mathrm{Composite}$ (meaning "not prime"): $(\exists n\,(\mathrm{Odd}(n)\land\mathrm{Composite}(n)))$.""",
       r"""$n=9$ is odd and not prime, so $(\neg S)$ holds and $S$ fails. (The April 2023 solutions also accept $n=1$, which is odd and not prime.)"""),
    ex("Order of quantifiers", r"""Over $\mathbb Z$, which hold? (a) $\forall x\,\exists y\ (x+y=0)$ (b) $\exists y\,\forall x\ (x+y=0)$""",
       r"""(a) True: given $x$, take $y=-x$ (depending on $x$).""",
       r"""(b) False: one $y$ would need $x+y=0$ for $x=0$ and $x=1$, forcing $y=0$ and $y=-1$."""),
  ],
  [r"""Negating only the final condition and leaving the quantifiers: $\neg\forall x\,S(x)$ is $\exists x\,\neg S(x)$, not $\forall x\,\neg S(x)$.""",
   r"""Swapping quantifier order when rewriting in words: "every $n$ has a larger prime" is not "some prime is larger than every $n$".""",
   r"""Distributing $\forall$ over $\lor$: "everyone is even or odd" is not "everyone is even, or everyone is odd"."""],
  [r"""April 2025 Q2(h): negate $\forall x\,(P(x)\lor Q(x))$ (2 marks): $\exists x\,((\neg P(x))\land(\neg Q(x)))$.""",
   r"""April 2023 Q3(c)–(f): translate a quantified sentence into English (one mark each for "for every", the set, and "or"), decide truth with a counterexample, and negate **without** $\neg$ (an answer using $\neg$ scores zero).""",
   r"""To show $\forall x\,T(x)$ fails, one explicit $k$ with $T(k)$ false is enough; say why it fails."""],
  [
    chk(r"""The negation of $\exists x\,\forall y\ (x\le y)$ is:""",
        [r"""$\forall x\,\exists y\ (x>y)$""", r"""$\exists x\,\forall y\ (x>y)$""", r"""$\forall x\,\forall y\ (x>y)$""", r"""$\forall y\,\exists x\ (x>y)$"""],
        0, r"""Swap both quantifiers in order and negate $x\le y$."""),
    chk(r"""Which law holds for all properties $R,S$?""",
        [r"""$\forall x\,(R\lor S)\iff(\forall x\,R)\lor(\forall x\,S)$""", r"""$\exists x\,(R\land S)\iff(\exists x\,R)\land(\exists x\,S)$""", r"""$\forall x\,(R\land S)\iff(\forall x\,R)\land(\forall x\,S)$""", r"""$\neg\forall x\,R\iff\forall x\,\neg R$"""],
        2, r"""Theorem 3.22; the first two fail, the last is a wrong negation."""),
    chk(r"""Over $\mathbb N$, $\forall n\,\exists p\ ((p>n)\land\mathrm{Prime}(p))$ says:""",
        [r"""some prime is bigger than every $n$""", r"""there are arbitrarily large primes""", r"""every number is prime""", r"""there are finitely many primes"""],
        1, r"""Theorem 3.18, statement (euc)."""),
  ]),

lesson("proof", "logic", 4, "Section 3.4", "Proof: Euclid's theorem",
  r"""Primes, Euclid's proof that there are arbitrarily large primes, and what counts as a proof (a convincing argument).""",
  "euclidprimes", ["primes"],
  r"""Euclid's proof is the model proof of the module: fix $n$, collect the primes up to $n$, multiply them and **add one**. The new number leaves remainder $1$ on division by each of them, so its prime factors are all new. Notice how much it leans on earlier results, and the one genuinely imaginative step.""",
  [
    sec("Primes",
      D("Definition 3.23", r"""A natural number $p>1$ is **prime** if it has exactly two positive divisors (namely $1$ and $p$)."""),
      r"""The proof below borrows two results proved later: a subset of a finite set is finite (Lemma 3.49), and every natural number greater than one is divisible by some prime (Proposition 3.44)."""),
    sec("Euclid's theorem",
      TH("Theorem 3.18", r"""There are arbitrarily large primes: for every $n\in\mathbb N$ there is a prime $p>n$."""),
      PF("Proof", r"""- Fix $n\in\mathbb N$. Let $P$ be the set of primes $\le n$; it is finite (Lemma 3.49). List it as $p_0,\dots,p_{k-1}$.
- Let $N=1+p_0p_1\cdots p_{k-1}$.
- For each $p\in P$, $N\equiv1\pmod p$, so $p\nmid N$.
- $N>1$, so some prime $q$ divides $N$ (Proposition 3.44). Then $q\notin P$, so $q>n$. $\square$"""),
      WHY(r"""- The number $N$ is built to be "coprime to everything in $P$": remainder $1$ on division by each $p\in P$.
- It does **not** claim $N$ is prime: $1+2\cdot3\cdot5\cdot7\cdot11\cdot13=30031=59\times509$.
- Only a prime **factor** of $N$ is needed, and that factor cannot be in $P$.""")),
    sec("What is a proof?",
      D("Definition 3.24", r"""A **proof** is a convincing argument."""),
      r""""Convincing" depends on the reader, so a proof is partly a social construct: the level of detail must suit the audience. The formal definition of proof (axioms, rules of deduction, Definition 3.25) is **not examinable**. A proof also needs imagination: the choice of $N$ above is the creative step, and Practice Exercise 3.6 (arbitrarily large primes $\equiv3\pmod4$) needs a different one, $N=4p_0\cdots p_{k-1}-1$."""),
  ],
  [
    ex("Euclid's number is not always prime", r"""For $n=13$, compute Euclid's $N$ and find a prime factor greater than $13$.""",
       r"""Primes $\le13$: $2,3,5,7,11,13$, product $30030$, so $N=30031$.""",
       r"""$30031=59\times509$, and $59$ is prime.""",
       r"""$59>13$, as the proof promises, though $N$ itself is not prime."""),
    ex(r"Primes $\equiv3\pmod 4$", r"""Outline why there are arbitrarily large primes $\equiv3\pmod4$.""",
       r"""Fix $n$; let $p_0,\dots,p_{k-1}$ be the primes $\le n$ that are $\equiv3\pmod 4$ and set $N=4p_0\cdots p_{k-1}-1\equiv3\pmod4$.""",
       r"""$N$ is odd, so all its prime factors are odd, i.e. $\equiv1$ or $3\pmod4$. If all were $\equiv1$, their product $N$ would be $\equiv1\pmod 4$. So some prime factor $q\equiv3\pmod4$.""",
       r"""Each $p_i$ leaves remainder $-1$ on dividing $N$, so $q$ is none of them, hence $q>n$."""),
  ],
  [r"""Claiming Euclid's $N$ is prime. Only one of its prime factors is used.""",
   r"""Starting "suppose there are finitely many primes" and then never deriving a contradiction. The notes' version is direct: fix $n$, produce a prime $>n$."""],
  [r"""The style of Euclid's proof (multiply, then add or subtract one, then use a prime factor) recurs in Exercise sheet questions on primes in congruence classes.""",
   r"""In exams you may quote earlier results ("every $n>1$ has a prime factor") by stating the fact; exercise numbers are not required."""],
  [
    chk(r"""In Euclid's proof, why does no prime $p\le n$ divide $N=1+p_0\cdots p_{k-1}$?""",
        [r"""$N$ is prime""", r"""$N\equiv1\pmod p$""", r"""$N$ is even""", r"""$N>n$"""],
        1, r"""$N$ is one more than a multiple of $p$."""),
    chk(r"""Which number is prime?""",
        [r"""$1$""", r"""$91$""", r"""$211$""", r"""$221$"""],
        2, r"""$1$ has one positive divisor, $91=7\times13$, $221=13\times17$; $211$ is prime (Lemma 3.34)."""),
    chk(r"""Which part of Section 3.4 is not examinable?""",
        [r"""the definition of a prime""", r"""Euclid's proof""", r"""formal proof from axioms and rules of deduction""", r"""the statement of Theorem 3.18"""],
        2, r"""Definition 3.25 and the discussion around it."""),
  ]),

lesson("patterns", "logic", 5, "Section 3.5", "Patterns of proof",
  r"""Direct proof, converse and equivalence, proof by contraposition and by cases, proof by contradiction (irrationality of $\sqrt2$), and proof by construction.""",
  "contrapos", ["direct", "contra", "construct"],
  r"""Most statements are implications "if $P$ then $Q$". You can prove them **directly** (assume $P$, deduce $Q$) or by **contraposition** (assume not $Q$, deduce not $P$). Non-existence statements go by **contradiction**, existence statements by **construction**. Inside one proof several patterns are often nested.""",
  [
    sec("Direct proof, converse, equivalence",
      D("Definitions 3.26, 3.28, 3.29", r"""- "if $P$ then $Q$" is the **implication** with **hypothesis** $P$ and **conclusion** $Q$
- its **converse** is "if $Q$ then $P$" (it may or may not hold)
- $P$ and $Q$ are **equivalent** ("$P$ if and only if $Q$") if $P$ implies $Q$ and $Q$ implies $P$"""),
      TH("Lemma 3.27", r"""$n$ an even integer $\Rightarrow$ $n^2$ is even."""),
      PF("Direct proof", r"""- Suppose $n$ is even: $n=2k$ for some $k\in\mathbb Z$.
- Then $n^2=4k^2=2\times2k^2$, which is even. $\square$"""),
      r"""Likewise $n$ odd $\Rightarrow$ $n^2$ odd: $(2k+1)^2=2(2k^2+2k)+1$ (Practice Exercise 3.8). To prove an equivalence, prove **two** implications."""),
    sec("Contraposition and cases",
      D("Definition 3.30", r"""The **contrapositive** of "if $P$ then $Q$" is "if not $Q$ then not $P$".
It is equivalent to the original, since $((P\to Q)\leftrightarrow((\neg Q)\to(\neg P)))$ is a tautology."""),
      D("Definition 3.31", r"""$k\in\mathbb Z$ is a **sum of two squares** if $k=x^2+y^2$ for some $x,y\in\mathbb Z$."""),
      TH("Lemma 3.32", r"""$p\equiv3\pmod4$ $\Rightarrow$ $p$ is not a sum of two squares."""),
      PF("Proof (contrapositive, then cases)", r"""- Suppose $p=x^2+y^2$. Cases on the parities of $x,y$.
- Both even: $x^2\equiv y^2\equiv0\pmod 4$, so $p\equiv0$.
- Both odd: $(2a+1)^2=4a^2+4a+1\equiv1$, so $p\equiv2$.
- Opposite parity: $p\equiv0+1=1\pmod4$.
- In every case $p\not\equiv3\pmod4$. $\square$"""),
      WHY(r"""- The hypothesis "$p\equiv3$" is hard to use directly; its negation's partner "$p=x^2+y^2$" hands you $x$ and $y$ to compute with.
- Choose contraposition when "not $Q$" gives you an object to work with.""")),
    sec("Contradiction",
      TH("Theorem 3.33", r"""There is no rational $r$ with $r^2=2$."""),
      PF("Proof (contradiction, infinite descent)", r"""- Suppose $r=p/q$ with $r^2=2$; we may take $p,q$ positive integers. Then $p^2=2q^2$.
- $p^2$ is even, so $p$ is even (contrapositive of Practice Exercise 3.8): $p=2p_1$, and $q^2=2p_1^2$.
- So $q$ is even too: $q=2q_1$, and $p_1^2=2q_1^2$, the same equation with smaller numbers.
- Repeating gives $p>p_1>p_2>\cdots$, a non-empty set of natural numbers with no least element, contradicting well-ordering (Theorem 3.43). $\square$"""),
      r"""The same argument shows $\sqrt3\notin\mathbb Q$ and that no rational cube is $2$ (Practice Exercises 3.12, 3.13). An equivalent ending: take $p/q$ in lowest terms and show $2$ divides both."""),
    sec("Construction",
      TH("Lemma 3.34", r"""There is a prime greater than $200$."""),
      PF("Proof by construction", r"""- Claim $N=211$ is prime. If not, $N$ has a prime factor $\le\sqrt N\approx14.5$.
- The primes below $15$ are $2,3,5,7,11,13$, and $211\equiv1,1,1,1,2,3$ modulo them.
- None divides $211$, so $211$ is prime. $\square$"""),
      r"""A proof by construction names the object and checks its properties. Practice Exercise 3.14: $210=2\cdot3\cdot5\cdot7<1000$ has four distinct prime factors."""),
  ],
  [
    ex("Contraposition in practice", r"""Let $x\in\mathbb R$ with $x^5-4x^4+8x^3-7\ge0$. Prove $x\ge0$, and name the pattern.""",
       r"""Contrapositive: if $x<0$ then $x^5-4x^4+8x^3-7<0$.""",
       r"""For $x<0$: $x^5<0$, $-4x^4<0$, $8x^3<0$ and $-7<0$, so the sum is negative.""",
       r"""This proves the contrapositive, hence the statement: **proof by contraposition**."""),
    ex(r"Irrationality of $\sqrt3$", r"""Prove there is no rational $r$ with $r^2=3$, assuming unique prime factorisation.""",
       r"""Suppose $r=a/b$ with $a,b$ positive and coprime (cancel common primes). Then $a^2=3b^2$.""",
       r"""$3$ appears in the factorisation of $a^2$, hence of $a$: $a=3a'$. Then $9a'^2=3b^2$, so $b^2=3a'^2$ and $3\mid b$.""",
       r"""So $3$ divides both $a$ and $b$, contradicting coprimality."""),
    ex("Proof by cases", r"""Show $n^2+n$ is even for every $n\in\mathbb Z$.""",
       r"""Case $n$ even, $n=2k$: $n^2+n=2(2k^2+k)$.""",
       r"""Case $n$ odd, $n=2k+1$: $n^2+n=(2k+1)(2k+2)=2(2k+1)(k+1)$.""",
       r"""Every integer is even or odd, so the cases are exhaustive."""),
  ],
  [r"""Proving the converse instead of the statement: "if $n^2$ is even then $n$ is even" is the converse of Lemma 3.27, and needs its own proof (via the contrapositive of Practice Exercise 3.8).""",
   r"""Calling a direct proof "contradiction" by starting "suppose not" and then just proving the contrapositive. State the pattern you actually use.""",
   r"""In a proof by cases, leaving a case out: say why the list is complete."""],
  [r"""April 2025 Q2(e) (4 marks): prove $x\ge0$ from a polynomial inequality "using one of the patterns of proof … state which pattern you used". The expected answer is contraposition.""",
   r"""April 2026 Q2(e) (6 marks): no rational $r$ with $r^2=3$; marks for the set-up, extracting a common factor, and the conclusion (coprimality or infinite descent).""",
   r"""Name the pattern in your first line: "We prove the contrapositive", "Suppose, for a contradiction"."""],
  [
    chk(r"""The contrapositive of "if $n^2$ is odd then $n$ is odd" is:""",
        [r"""if $n$ is odd then $n^2$ is odd""", r"""if $n$ is even then $n^2$ is even""", r"""if $n^2$ is even then $n$ is even""", r"""if $n$ is even then $n^2$ is odd"""],
        1, r"""Negate both parts and swap them."""),
    chk(r"""To prove "there is no rational $r$ with $r^3=2$" the natural pattern is:""",
        [r"""construction""", r"""contradiction""", r"""direct proof of an implication""", r"""induction on $r$"""],
        1, r"""A non-existence statement: assume such an $r$ exists and reach a contradiction."""),
    chk(r"""To show $211$ is prime, which primes must be tested as divisors?""",
        [r"""all primes below $211$""", r"""primes below $\sqrt{211}$, i.e. up to $13$""", r"""only $2$ and $3$""", r"""primes below $100$"""],
        1, r"""A composite $N$ has a prime factor $\le\sqrt N$."""),
    chk(r"""$7$ is not a sum of two squares because:""",
        [r"""$7$ is prime""", r"""$7\equiv3\pmod 4$""", r"""$7$ is odd""", r"""$7<9$"""],
        1, r"""Lemma 3.32. Odd primes like $5=1+4$ can be sums of two squares."""),
  ]),

lesson("induction", "logic", 6, "Section 3.6", "Induction and well-ordering",
  r"""The induction axiom and the standard layout of an induction proof, sums and iterates defined recursively, fixed points and orbits, and the well-ordering principle.""",
  "dominoes", ["induction", "wellorder"],
  r"""Induction proves infinitely many statements $P(0),P(1),\dots$ with two checks: the **base case** and the **induction step** $P(k)\Rightarrow P(k+1)$. Its twin is the **well-ordering principle**: every non-empty set of natural numbers has a least element. Every recursive definition (sums, iterates) is proved about by induction.""",
  [
    sec("Induction",
      TH("Axiom 3.35 (Induction)", r"""$(P(n))_{n\in\mathbb N}$ sentences with
- (1) $P(0)$ holds, and
- (2) for all $k\in\mathbb N$, $P(k)\Rightarrow P(k+1)$
$\Rightarrow$ $P(n)$ holds for all $n\in\mathbb N$."""),
      r"""Part (1) is the **base case**, part (2) the **induction step**, and $P(k)$ inside it the **induction hypothesis**. To start at $n_0$ instead of $0$, use the sentence $P(n_0+n)$.""",
      TH("Lemma 3.37", r"""The sum of the first $n$ odd numbers is $n^2$."""),
      PF("Proof", r"""- Let $f(n)$ be the sum of the first $n$ odd numbers, so $f(n+1)=f(n)+2n+1$.
- Base case: $f(0)=0=0^2$.
- Step: if $f(k)=k^2$ then $f(k+1)=k^2+2k+1=(k+1)^2$.
- By induction $f(n)=n^2$ for all $n$. $\square$"""),
      WHY(r"""- The step builds a chain $P(0)\Rightarrow P(1)\Rightarrow P(2)\Rightarrow\cdots$; the base case starts it.
- Without the base case the chain proves nothing: "$n=n+1$" has a valid step ($k=k+1\Rightarrow k+1=k+2$) and no true instance.""")),
    sec("Recursive definitions",
      D("Notation 3.38", r"""Partial sums: $S(0)=0$ and $S(n+1)=S(n)+a_n$, written $S(n)=\sum_{k=0}^{n-1}a_k$."""),
      D("Definition 3.39", r"""For $f:X\to X$: $f^{(0)}=\mathrm{Id}_X$ and $f^{(n+1)}=f^{(n)}\circ f$.
$f^{(n)}$ is the $n$th **iterate** of $f$."""),
      D("Definitions 3.41, 3.42", r"""$x$ is a **fixed point** of $f$ if $f(x)=x$.
The **forward orbit** of $x$ is $O_f(x)=\{f^{(n)}(x)\mid n\in\mathbb N\}$."""),
      r"""Example 3.40: for $f(x)=x+1$ and $g(x)=2x$ on $\mathbb R$, $f^{(n)}(x)=x+n$ and $g^{(n)}(x)=2^nx$, both by induction. A fixed point has orbit $\{x\}$. Practice Exercise 3.18: $f^{(p)}\circ f^{(q)}=f^{(p+q)}$."""),
    sec("The well-ordering principle",
      TH("Theorem 3.43 (Well-ordering principle)", r"""Every non-empty $S\subset\mathbb N$ has a unique least element."""),
      PF("Proof", r"""- Contrapositive: suppose $S$ has no least element; we show $S=\emptyset$.
- Let $P(n)$ be "$S\cap\llbracket n\rrbracket=\emptyset$". $P(0)$ holds since $\llbracket 0\rrbracket=\emptyset$.
- If $S\cap\llbracket n\rrbracket=\emptyset$ but $S\cap\llbracket n+1\rrbracket\ne\emptyset$, then $n\in S$ would be a least element. So $P(n)\Rightarrow P(n+1)$.
- So $P(n)$ for all $n$, and $S=\emptyset$. Uniqueness: two least elements $s,s'$ have $s\le s'$ and $s'\le s$. $\square$"""),
      TH("Proposition 3.44", r"""Every natural number $n>1$ is divisible by some prime."""),
      r"""Proof: the set of divisors of $n$ greater than one contains $n$, so it has a least element $s$; any divisor $t$ of $s$ with $1<t<s$ would be a smaller element, so $s$ is prime."""),
  ],
  [
    ex("A standard induction", r"""Prove $\sum_{k=0}^{n-1}2^k=2^n-1$ for all $n\in\mathbb N$.""",
       r"""Base case $n=0$: the empty sum is $0=2^0-1$.""",
       r"""Step: assume $\sum_{k=0}^{m-1}2^k=2^m-1$. Then $\sum_{k=0}^{m}2^k=2^m-1+2^m=2^{m+1}-1$.""",
       r"""By induction the formula holds for all $n\in\mathbb N$."""),
    ex("Iterates", r"""Let $h(x)=3x+2$ on $\mathbb R$. Find and prove a formula for $h^{(n)}(x)$.""",
       r"""Guess from $h^{(1)}(x)=3x+2$, $h^{(2)}(x)=9x+8$: $h^{(n)}(x)=3^n(x+1)-1$.""",
       r"""Base: $h^{(0)}(x)=x=3^0(x+1)-1$.""",
       r"""Step: $h^{(n+1)}(x)=h^{(n)}(h(x))=3^n(3x+3)-1=3^{n+1}(x+1)-1$."""),
    ex(r"Well-ordering beyond $\mathbb N$", r"""Show every non-empty set of non-negative rationals with denominator $2$ (i.e. a subset of $\{m/2\mid m\in\mathbb N\}$) has a least element.""",
       r"""Let $A$ be such a set and $B=\{2a\mid a\in A\}\subset\mathbb N$. $B$ is non-empty.""",
       r"""By well-ordering $B$ has a least element $b$; then $b/2\in A$.""",
       r"""If $a\in A$ then $2a\ge b$, so $a\ge b/2$: $b/2$ is least in $A$."""),
  ],
  [r"""Assuming what you want to prove: the step assumes $P(k)$ for **one** $k$ and proves $P(k+1)$; it never assumes $P(n)$ for all $n$.""",
   r"""Starting at the wrong base case: April 2025 Q2(a) holds "for all $n\ge2$", so the base case is $n=2$ and the conclusion must say $n\ge2$.""",
   r"""Forgetting the concluding sentence. Mark schemes give a mark for "hence by induction $P(n)$ holds for all …"."""],
  [r"""Induction is worth about 6 marks a year: April 2025 Q2(a) (2 for base, 2 for step, 2 for the conclusion with the right range) and Q2(d) (Fibonacci numbers coprime: 1 base, 3 step, 1 conclusion).""",
   r"""April 2026 Q2(a),(b): state the well-ordering principle (3 marks: "every non-empty subset of $\mathbb N$ has a unique least element"), then use it on a set of rationals with bounded denominators."""],
  [
    chk(r"""In an induction proof the induction hypothesis is:""",
        [r"""$P(n)$ for all $n$""", r"""$P(k)$ for the fixed $k$ in the step""", r"""$P(0)$""", r"""$P(k+1)$"""],
        1, r"""You assume $P(k)$ and prove $P(k+1)$."""),
    chk(r"""Which set has **no** least element?""",
        [r"""$\{n\in\mathbb N\mid n>100\}$""", r"""the set of primes""", r"""$\{x\in\mathbb Q\mid x>0\}$""", r"""$\{n\in\mathbb N\mid n^2>50\}$"""],
        2, r"""Well-ordering is about subsets of $\mathbb N$; for any $x>0$, $x/2$ is smaller."""),
    chk(r"""With $f^{(0)}=\mathrm{Id}$ and $f^{(n+1)}=f^{(n)}\circ f$, for $f(x)=x+5$ we get $f^{(3)}(1)=$""",
        [r"""$6$""", r"""$15$""", r"""$16$""", r"""$126$"""],
        2, r"""$f^{(n)}(x)=x+5n$, so $1+15=16$."""),
  ]),

lesson("strong", "logic", 7, "Section 3.7", "Strong induction and the pigeonhole principle",
  r"""Strong induction and the fundamental theorem of arithmetic, the pigeonhole principle (Theorem 3.47) and what it says about finite sets.""",
  "pigeonhole", ["strong", "pigeon"],
  r"""Strong induction lets the step use **all** earlier cases, not just the previous one: exactly what you need when $k+1=ab$ splits into smaller factors. The pigeonhole principle says $n$ pigeons cannot fill $n+1$ holes; from it come the basic facts about finite sets.""",
  [
    sec("Strong induction",
      TH("Axiom 3.45 (Strong induction)", r"""$(P(n))_{n\in\mathbb N}$ sentences with
- $P(0)$ holds, and
- for all $k\in\mathbb N$: if $P(\ell)$ holds for all $\ell\le k$, then $P(k+1)$ holds
$\Rightarrow$ $P(n)$ holds for all $n$."""),
      TH("Theorem 3.46 (Fundamental theorem of arithmetic)", r"""Every natural number $n>0$ has a unique factorisation into primes."""),
      PF("Existence, by strong induction", r"""- $P(n)$: "$n=0$ or $n$ has a unique prime factorisation"; $P(0)$ holds.
- If $k+1$ is prime, it is its own factorisation; $1$ has the empty factorisation.
- Otherwise $k+1=ab$ with $1<a,b<k+1$. By the strong hypothesis $a$ and $b$ have factorisations; multiply them.
- Uniqueness also uses the strong hypothesis, on $(k+1)/p_1$ and on $q_1-p_1$. $\square$"""),
      WHY(r"""- Ordinary induction only remembers $P(k)$, but the factors $a,b$ of $k+1$ can be anywhere below $k+1$.
- Strong induction remembers $P(0),\dots,P(k)$, so any smaller case is available.""")),
    sec("The pigeonhole principle",
      r"""If there are more pigeons than pigeonholes and every pigeon is in a hole, some hole has at least two pigeons.""",
      TH("Theorem 3.47", r"""For every $n\in\mathbb N$: no function $f:\llbracket n\rrbracket\to\llbracket n+1\rrbracket$ is a surjection."""),
      r"""The proof is by induction on $n$: there is no surjection from $\llbracket 0\rrbracket=\emptyset$ onto $\llbracket 1\rrbracket$; and from a surjection $\llbracket n+1\rrbracket\to\llbracket n+2\rrbracket$ one builds a surjection $\llbracket n\rrbracket\to\llbracket n+1\rrbracket$ (the contrapositive of the step).""",
      D("Practice Exercise 3.20", r"""Consequences of Theorem 3.47:
- no injection $\llbracket n+1\rrbracket\to\llbracket n\rrbracket$; more generally none $\llbracket m\rrbracket\to\llbracket n\rrbracket$ for $m>n$
- no bijection $\mathbb N\to\llbracket n\rrbracket$, so $\mathbb N$ is infinite
- a finite set has a unique cardinality
- for finite $X$, $f:X\to X$ is injective $\iff$ surjective"""),
      TH("Lemma 3.49", r"""$X$ finite and
- $f:Y\to X$ an injection $\Rightarrow$ $Y$ finite
- $g:X\to Y$ a surjection $\Rightarrow$ $Y$ finite
In particular a subset of a finite set is finite."""),
      WHY(r"""- An injection $\llbracket m\rrbracket\to\llbracket n\rrbracket$ puts $m$ pigeons in $n$ holes with no sharing, so $m\le n$.
- For $f:X\to X$ with $X$ finite, "no two inputs share an output" and "every output is used" are the same condition, because there are exactly as many outputs as inputs.
- This fails for infinite sets: $n\mapsto n+1$ on $\mathbb N$ is injective, not surjective.""")),
  ],
  [
    ex("Pigeonhole with remainders", r"""Show that among any $6$ integers, two have a difference divisible by $5$.""",
       r"""The holes are the $5$ classes $[0]_5,\dots,[4]_5$; the pigeons are the $6$ integers.""",
       r"""$6>5$, so two integers $a\ne b$ (as list entries) lie in the same class.""",
       r"""Then $a\equiv b\pmod5$, i.e. $5\mid a-b$."""),
    ex("Strong induction", r"""Every natural number $n\ge 2$ can be written as a product of primes. Which form of induction does the natural proof use, and why?""",
       r"""If $n$ is not prime, $n=ab$ with $2\le a,b<n$.""",
       r"""We need the result for $a$ and for $b$, which can be any numbers below $n$, not just $n-1$.""",
       r"""So the proof uses **strong** induction (or, equivalently, a least counterexample and well-ordering)."""),
    ex("Injective implies surjective on a finite set", r"""Let $X=\llbracket 5\rrbracket$ and $f:X\to X$ injective. Why is $f$ surjective?""",
       r"""$f(X)$ has $5$ distinct elements, since $f$ is injective.""",
       r"""$f(X)\subset X$ and $X$ has $5$ elements, so $f(X)=X$.""",
       r"""This is Practice Exercise 3.20(5); it fails for $\mathbb N$."""),
  ],
  [r"""Using ordinary induction when the step needs a case other than $k$ (factorisations, recurrences like $f(k+2)=f(k+1)+f(k)$ need two cases).""",
   r"""Applying "injective $\iff$ surjective" to infinite sets.""",
   r"""In pigeonhole arguments, not saying what the pigeons and the holes are."""],
  [r"""Unique prime factorisation is usually **given** in exams ("You may assume that every non-zero integer has a unique prime factorisation", April 2025 Q4(c), April 2026 Q2(e)); use it to compare exponents of primes.""",
   r"""Exercise sheet 7, Exercise 7.2 is the model strong-induction problem: $a_0=1$, $a_n=1+\sum_{i=0}^{n-1}a_i$, show $a_n=2^n$. The step uses **every** earlier $a_i$, so ordinary induction is not enough."""],
  [
    chk(r"""Strong induction differs from ordinary induction because the step may assume:""",
        [r"""$P(k+1)$""", r"""$P(\ell)$ for all $\ell\le k$""", r"""$P(n)$ for all $n$""", r"""only $P(0)$"""],
        1, r"""Axiom 3.45."""),
    chk(r"""A function $f:\llbracket 7\rrbracket\to\llbracket 6\rrbracket$:""",
        [r"""can be injective""", r"""cannot be injective""", r"""cannot be surjective""", r"""must be bijective"""],
        1, r"""Pigeonhole: $7$ pigeons, $6$ holes. It can be surjective."""),
    chk(r"""Which statement is **false**?""",
        [r"""$\mathbb N$ is infinite""", r"""a subset of a finite set is finite""", r"""every injection $\mathbb N\to\mathbb N$ is surjective""", r"""every surjection $\llbracket 4\rrbracket\to\llbracket 4\rrbracket$ is injective"""],
        2, r"""$n\mapsto n+1$ is an injection that misses $0$."""),
  ]),
]
