"""Lesson boxes rewritten for the timeline layout (24 Nov 2026).

BOX[(lesson id, box label)] replaces that box's text: one claim per line ("\n"), lists as "- " lines,
and implications written with \\Rightarrow rather than "if ... then".
WHY[lesson id] is a list of (section index, text) "Why it works" notes shown after that section's boxes.
build.py applies both after loading the lessons.
"""

BOX = {
    ("logic", "Worked negation"): r"""$\neg\big(\forall\varepsilon>0\ \exists N\ \forall n\ge N: |a_n-l|<\varepsilon\big)$ is
$$\exists\varepsilon>0\ \forall N\ \exists n\ge N: |a_n-l|\ge\varepsilon.$$
In words: some fixed $\varepsilon$ is beaten infinitely often, however far along you look.""",
    ("logic", "Contrapositive"): r"""$A\Rightarrow B$ is **equivalent** to $\neg B\Rightarrow\neg A$.
The **converse** $B\Rightarrow A$ is a different statement and may be false.""",
    ("bern", "Lemma 0.3 (Bernoulli)"): r"""$n\in\mathbb N,\ x\ge0\ \Rightarrow\ (1+x)^n\ge 1+nx$.
(Example Sheet 1 extends this to all $x>-1$.)""",
    ("bern", "Induction proof (works for $x>-1$)"): r"""- $n=1$: equality.
- Step: assume $(1+x)^k\ge1+kx$ and multiply by $1+x>0$. This is where $x>-1$ is used: the inequality keeps its direction.
- $$(1+x)^{k+1}\ge(1+kx)(1+x)=1+(k+1)x+kx^2\ge 1+(k+1)x.$$""",
    ("bern", "Lemma 0.5"): r"""For $n\in\mathbb N$ and $x,y>0$:
- $x<y\iff x^n<y^n$
- $x\le y\iff x^n\le y^n$
- $x=y\iff x^n=y^n$""",
    ("sqrt2", "Proof by contradiction"): r"""- Suppose $x=\frac pq$ with $p\in\mathbb Z$, $q\in\mathbb N$ in **lowest terms** and $x^2=2$.
- Then $p^2=2q^2$, so $2\mid p^2$, hence $2\mid p$ (an odd $p$ has odd $p^2$).
- Write $p=2m$: $4m^2=2q^2$, so $q^2=2m^2$ and likewise $2\mid q$.
- Now $2$ divides both $p$ and $q$, contradicting lowest terms. $\square$""",
    ("sup", "Definition 1.3"): r"""$r$ is an **upper bound** for $S\subseteq\mathbb R$ if $s\le r$ for all $s\in S$.
$S$ is **bounded above** if it has an upper bound. Lower bounds are defined with $s\ge t$.
**Bounded** means bounded above and below.""",
    ("sup", "Definition 1.6"): r"""$l$ is the **least upper bound** of $S$ (supremum, $l=\sup S$) if:
- (i) $l$ is an upper bound for $S$, and
- (ii) $l\le L$ for **every** upper bound $L$ of $S$.

The **infimum** $\inf S$ is the greatest lower bound.""",
    ("sup", "Lemma 1.9 (sup test)"): r"""For $S\ne\emptyset$: $\ l=\sup S\iff$
- $l$ is an upper bound, **and**
- for every $t<l$ there is $s\in S$ with $t<s$.

Equivalently (Remark 1.10): for every $\varepsilon>0$ there is $s\in S$ with $l-\varepsilon<s\le l$.""",
    ("arch", "Proof"): r"""- Suppose not: then $n\le r$ for all $n$, so $\mathbb N$ is non-empty and bounded above, and $l=\sup\mathbb N$ exists.
- For every $n$, $n+1\in\mathbb N$, so $n+1\le l$, i.e. $n\le l-1$.
- So $l-1$ is an upper bound smaller than $l$, contradicting that $l$ is the least one. $\square$""",
    ("dense", "Lemma 1.13"): r"""For every $x\in\mathbb R$ there is a unique $n\in\mathbb Z$ with $n\le x<n+1$.
We write $\lfloor x\rfloor=n$ and $\{x\}=x-\lfloor x\rfloor\in[0,1)$.""",
    ("dense", "Lemma 1.15"): r"""$b-a>1\ \Rightarrow\ (a,b)\cap\mathbb Z\ne\emptyset$.""",
    ("dense", "Lemma 1.16"): r"""$a<b\ \Rightarrow$ there are $y\in\mathbb Q$ and $z\in\mathbb R\setminus\mathbb Q$ in $(a,b)$.""",
    ("abs", "Definition 1.18"): r"""$|x|=\max\{x,-x\}$, so:
- $x\ge0\ \Rightarrow\ |x|=x$
- $x<0\ \Rightarrow\ |x|=-x$""",
    ("abs", "Lemma 1.20"): r"""For all $a,b\in\mathbb R$:
- $|a+b|\le|a|+|b|$ (triangle inequality)
- $\big||a|-|b|\big|\le|a-b|$ (reverse triangle inequality)""",
    ("epsn", "Definition 2.3"): r"""$(a_n)$ **converges** to $l\in\mathbb R$ if
$$\forall\varepsilon>0\ \exists N\in\mathbb N\ \forall n\ge N:\ |a_n-l|<\varepsilon .$$
We write $a_n\to l$ or $\lim_{n\to\infty}a_n=l$.""",
    ("epsn", "Lemma 2.6"): r"""$|x|<1\ \Rightarrow\ x^n\to0$.""",
    ("limprops", "Definition 2.9"): r"""$(a_n)$ is **bounded** if $\exists M>0$ with $|a_n|\le M$ for all $n\in\mathbb N$.""",
    ("limprops", "Proof"): r"""- Let $a_n\to l$. With $\varepsilon=1$ there is $N$ with $|a_n-l|<1$ for $n\ge N$.
- So for $n\ge N$: $|a_n|\le|a_n-l|+|l|<|l|+1$.
- Put $M=\max\{|a_1|,\dots,|a_N|,|l|+1\}$: finitely many numbers, so the max exists.
- Then $|a_n|\le M$ for all $n$. $\square$""",
    ("limprops", "Lemma 2.12"): r"""$a_n\to l\ \Rightarrow\ |a_n|\to|l|$ (reverse triangle inequality).
The converse holds only when $l=0$.""",
    ("aol", "Lemma 2.13 (Algebra of limits)"): r"""Let $a_n\to a$ and $b_n\to b$. Then:
- (1) $a_n+b_n\to a+b$
- (2) $a_nb_n\to ab$
- (3) $ca_n\to ca$ for any constant $c$
- (4) $b_n\ne0$ for all $n$ and $b\ne0\ \Rightarrow\ \frac{1}{b_n}\to\frac1b$
- (5) under the same conditions, $\frac{a_n}{b_n}\to\frac ab$""",
    ("aol", "Lemma 2.15"): r"""$a_n\le b_n$ for all $n\ge N$, $\ a_n\to a$, $\ b_n\to b\ \Rightarrow\ a\le b$.""",
    ("sandwich", "Lemma 2.20"): r"""$a_n\le b_n\le c_n$ for all $n\ge N$, and $a_n\to l$, $c_n\to l$
$\Rightarrow\ b_n\to l$.""",
    ("sandwich", "Lemma 2.21"): r"""$x>0\ \Rightarrow\ x^{1/n}\to1$.""",
    ("growth", "Definition 2.24"): r"""$a_n\to\infty$ if $\ \forall R>0\ \exists N\ \forall n\ge N: a_n>R$.
$a_n\to-\infty$ if $\ \forall R>0\ \exists N\ \forall n\ge N: a_n<-R$.""",
    ("growth", "Lemmas 2.27, 2.28"): r"""- **2.27** $\ a_n\ne0,\ a_n\to\infty\ \Rightarrow\ \frac{1}{a_n}\to0$
- **2.28** $\ a_n\ge b_n$ eventually, $b_n\to\infty\ \Rightarrow\ a_n\to\infty$""",
    ("growth", "Lemma 2.29"): r"""Let $a_n>0$ and $\frac{a_{n+1}}{a_n}\to r$. Then:
- $r<1\ \Rightarrow\ a_n\to0$
- $r>1\ \Rightarrow\ a_n\to\infty$
- $r=1$: no conclusion""",
    ("growth", "Proposition 2.30"): r"""Let $k\in\mathbb N$ and $\alpha\in\mathbb Q$. Then:
- (1) $\alpha>0\Rightarrow n^\alpha\to\infty$, and $\alpha<0\Rightarrow n^\alpha\to0$
- (2) $|x|>1\Rightarrow|x|^n\to\infty$, and $|x|<1\Rightarrow x^n\to0$
- (3) $x>1\Rightarrow\frac{x^n}{n^k}\to\infty$
- (4) $\frac{x^n}{n!}\to0$ for every $x$
- (5) $\frac{n!}{n^n}\to0$""",
    ("mono", "Definition 2.31"): r"""- $(a_n)$ is **increasing** if $a_n\le a_{n+1}$ for all $n$ (strictly increasing: $<$).
- $(a_n)$ is **decreasing** if $a_n\ge a_{n+1}$ for all $n$.
- **Monotonic** means increasing or decreasing.""",
    ("mono", "Theorem 2.32"): r"""- Increasing and bounded above $\Rightarrow$ converges, to $\sup\{a_n\}$.
- Increasing and not bounded above $\Rightarrow a_n\to\infty$.
- (Corollary 2.35) Decreasing and bounded below $\Rightarrow$ converges; not bounded below $\Rightarrow a_n\to-\infty$.""",
    ("mono", "Proof"): r"""- Let $l=\sup\{a_n:n\in\mathbb N\}$ (LUB axiom).
- Given $\varepsilon>0$, Remark 1.10 gives $N$ with $l-\varepsilon<a_N\le l$.
- For $n\ge N$, monotonicity gives $l-\varepsilon<a_N\le a_n\le l$, so $|a_n-l|<\varepsilon$. $\square$""",
    ("cauchy", "Definition 2.40"): r"""$(a_n)$ is **Cauchy** if
$$\forall\varepsilon>0\ \exists N\in\mathbb N\ \forall n,m\ge N:\ |a_n-a_m|<\varepsilon.$$""",
    ("cauchy", "Lemma 2.41"): r"""Convergent $\Rightarrow$ Cauchy.
Proof: $|a_n-a_m|\le|a_n-l|+|l-a_m|<\frac\varepsilon2+\frac\varepsilon2=\varepsilon$.""",
    ("cauchy", "Lemma 2.42"): r"""Cauchy $\Rightarrow$ bounded.
Proof: with $\varepsilon=\frac12$, $|a_n|<|a_N|+\frac12$ for $n\ge N$; take $M=\max\{|a_1|,\dots,|a_{N-1}|,|a_N|+1\}$.""",
    ("bw", "Definition 2.43"): r"""If $n_1<n_2<n_3<\dots$ are natural numbers, $(a_{n_j})_{j=1}^\infty$ is a **subsequence** of $(a_n)$.
The indices must strictly increase; the values need not.""",
    ("bw", "Lemma 2.47"): r"""$a_n\to l\ \Rightarrow$ every subsequence $a_{n_j}\to l$.
Contrapositive: two subsequences with different limits $\Rightarrow$ $(a_n)$ diverges.""",
    ("bw", "Theorem 2.51"): r"""A real sequence converges $\iff$ it is Cauchy.""",
    ("series", "Definition 3.1"): r"""For a sequence $(a_n)$, the **partial sums** are $s_k=\sum_{i=1}^k a_i$.
$\sum_{n=1}^\infty a_n=A$ means $s_k\to A$ as $k\to\infty$.""",
    ("series", "Lemma 3.4"): r"""$\sum a_n=A$ and $\sum b_n=B\ \Rightarrow$
- $\sum(a_n+b_n)=A+B$
- $\sum\lambda a_n=\lambda A$

(AoL applied to the partial sums.)""",
    ("series", "Lemma 3.5 (term test)"): r"""$\sum a_n$ converges $\Rightarrow a_n\to0$.
Equivalently: $a_n\not\to0\Rightarrow\sum a_n$ diverges.""",
    ("series", "Definition 3.7"): r"""$a_n\ge0\ \Rightarrow\ (s_k)$ is increasing, so exactly one of:
- $s_k$ converges: write $\sum a_n<\infty$
- $s_k\to\infty$: write $\sum a_n=\infty$

It converges $\iff$ **the partial sums are bounded above**.""",
    ("compare", "Lemma 3.9 (Comparison test)"): r"""Let $0\le a_n\le b_n$ for all $n\ge N$. Then:
- $\sum b_n<\infty\ \Rightarrow\ \sum a_n<\infty$
- $\sum a_n=\infty\ \Rightarrow\ \sum b_n=\infty$""",
    ("compare", "Example Sheet 3, Problem 11"): r"""$a_n,b_n>0$ and $\frac{a_n}{b_n}\to L\in(0,\infty)$
$\Rightarrow\ \sum a_n$ and $\sum b_n$ both converge or both diverge.""",
    ("ratio", "Definitions 3.18, 3.20"): r"""- $\sum a_n$ **converges absolutely** if $\sum|a_n|<\infty$.
- $\sum a_n$ **converges conditionally** if $\sum a_n$ converges but $\sum|a_n|=\infty$.""",
    ("ratio", "Lemma 3.21"): r"""$\sum|a_n|<\infty\ \Rightarrow\ \sum a_n$ converges.""",
    ("ratio", "Lemma 3.23 (Ratio test)"): r"""Let $a_n\ne0$ and $\left|\frac{a_{n+1}}{a_n}\right|\to r$. Then:
- $r<1\ \Rightarrow\ \sum a_n$ converges absolutely
- $r>1\ \Rightarrow\ \sum a_n$ diverges
- $r=1$: no conclusion""",
    ("ratio", "Lemma 3.27 (Cauchy's root test)"): r"""Let $|a_n|^{1/n}\to r$. Then:
- $r<1\ \Rightarrow\ \sum a_n$ converges absolutely
- $r>1\ \Rightarrow\ \sum a_n$ diverges
- $r=1$: no conclusion""",
    ("integral", "Lemma 3.30 (Integral test)"): r"""Let $f:[1,\infty)\to[0,\infty)$ be decreasing. Then:
- $\int_1^k f(x)\,dx$ bounded as $k\to\infty\ \Rightarrow\ \sum f(n)$ converges
- $\int_1^k f(x)\,dx$ unbounded $\Rightarrow\ \sum f(n)$ diverges""",
    ("alt", "Lemma 3.33 (Alternating series test)"): r"""Suppose:
- (1) $a_n\ge0$,
- (2) $a_n\ge a_{n+1}$ for all $n$, and
- (3) $a_n\to0$.

$\Rightarrow\ \sum_{n=1}^\infty(-1)^{n+1}a_n$ converges.""",
    ("e", "Definition 3.13"): r"""$$e=\sum_{n=1}^\infty\frac1{(n-1)!}=1+1+\frac1{2!}+\frac1{3!}+\cdots$$
It converges by comparison with $\frac1{2^{n-2}}$, since $(n-1)!\ge2^{n-2}$ for $n\ge3$.""",
    ("rearr", "Theorem 3.36"): r"""$\sum|a_n|<\infty\ \Rightarrow$ every rearrangement $\sum a_{\sigma(n)}$ converges to the same sum.
(Here $\sigma:\mathbb N\to\mathbb N$ is any bijection.)""",
    ("rearr", "Theorem 3.37 (Riemann)"): r"""$\sum a_n$ converges conditionally $\Rightarrow$ for every $l\in\mathbb R$ some rearrangement sums to $l$.""",
    ("epsdelta", "Definition 4.2"): r"""Let $E\subseteq\mathbb R$ be non-empty, $f:E\to\mathbb R$ and $c\in E$.
$f$ is **continuous at $c$** if
$$\forall\varepsilon>0\ \exists\delta>0\ \forall x\in E:\ |x-c|<\delta\Rightarrow|f(x)-f(c)|<\varepsilon .$$
$f$ is **continuous on $E$** if it is continuous at every $c\in E$.""",
    ("epsdelta", "Lemma 4.6"): r"""$f$ continuous at $c$ and $f(c)>\alpha$
$\Rightarrow$ there is $\delta>0$ with $f(x)>\alpha$ for all $x\in E\cap(c-\delta,c+\delta)$.""",
    ("seqcont", "Definition 4.7"): r"""$f:E\to\mathbb R$ is **sequentially continuous** at $c\in E$ if for every sequence $(x_n)$ in $E$:
$$x_n\to c\ \Rightarrow\ f(x_n)\to f(c).$$""",
    ("seqcont", "Lemma 4.9 (negation)"): r"""$f$ is **discontinuous at $c$** $\iff$
$$\exists\varepsilon>0\ \forall\delta>0\ \exists x\in E:\ |x-c|<\delta\ \text{and}\ |f(x)-f(c)|\ge\varepsilon.$$""",
    ("algcont", "Lemma 4.12"): r"""Let $f,g:E\to\mathbb R$ be continuous at $c$. Then:
- $f+g$ and $fg$ are continuous at $c$
- $g(c)\ne0\ \Rightarrow$ there is $\delta>0$ such that $\frac fg$ is defined on $E\cap(c-\delta,c+\delta)$ and continuous at $c$""",
    ("algcont", "Composition (Examples 4, Problem 6)"): r"""$f$ continuous at $c$ and $g$ continuous at $f(c)\ \Rightarrow\ g\circ f$ continuous at $c$.
Sequentially: $x_n\to c\Rightarrow f(x_n)\to f(c)\Rightarrow g(f(x_n))\to g(f(c))$.""",
    ("ivt", "Intermediate Value Theorem"): r"""Let $a<b$ and $f:[a,b]\to\mathbb R$ be continuous on $[a,b]$.
$f(a)<f(b)\ \Rightarrow$ for every $g\in(f(a),f(b))$ there is $c\in(a,b)$ with $f(c)=g$.
Similarly when $f(a)>f(b)$.""",
    ("evt", "Extreme Value Theorem"): r"""Let $a<b$ and $f:[a,b]\to\mathbb R$ be continuous. Then:
- $f$ is bounded, and
- there are $u,v\in[a,b]$ with $f(u)=\inf_{[a,b]}f$ and $f(v)=\sup_{[a,b]}f$,

i.e. $f(u)\le f(x)\le f(v)$ for all $x\in[a,b]$.""",
    ("inverse", "Definition 4.27"): r"""$E\subseteq\mathbb R$ is an **interval** if for all $x\le y$ in $E$, $[x,y]\subseteq E$.
(Singletons count.)""",
    ("inverse", "Lemmas 4.29, 4.30"): r"""- **4.29** $\ I$ an interval, $f$ continuous on $I\ \Rightarrow\ f(I)$ is an interval.
- **4.30** $\ f$ continuous on $[a,b]\ \Rightarrow\ f([a,b])=[c,d]$ for some $c\le d$.""",
    ("inverse", "Proposition 4.33"): r"""An even-degree polynomial $f$ with positive leading coefficient attains a global minimum $f(u)$, and:
- $f(u)>0\ \Rightarrow$ no real roots
- $f(u)=0\ \Rightarrow$ at least one real root
- $f(u)<0\ \Rightarrow$ at least two real roots""",
    ("inverse", "Theorem 4.38"): r"""$I$ an interval, $f:I\to\mathbb R$ continuous and strictly increasing
$\Rightarrow\ J=f(I)$ is an interval and $f^{-1}:J\to I$ is continuous and strictly increasing.
(Similarly for decreasing.)""",
    ("construct", "Definitions 5.1, 5.5"): r"""- $(a_n)\subset\mathbb Q$ is **$\mathbb Q$-Cauchy** if for every rational $\varepsilon>0$ there is $N$ with $|a_n-a_m|<\varepsilon$ for $n,m\ge N$.
- $(a_n)\sim(b_n)$ if $a_n-b_n\to0$.
- $\mathrm{LIM}(a_n)$ is the object shared by equivalent sequences.""",
}

WHY = {
    "logic": [(2, r"""- Negating swaps every $\forall$ with $\exists$ and every $\exists$ with $\forall$, in the same order.
- Then negate only the final condition: $<$ becomes $\ge$, $>$ becomes $\le$.
- Check by reading it aloud: the negation should describe exactly the situations the original rules out.""")],
    "bern": [(0, r"""- Expanding $(1+x)^n$ gives $1+nx$ plus further terms.
- For $x\ge0$ every further term is $\ge0$, so dropping them can only make the right side smaller.
- Induction is needed for $-1<x<0$, where those terms can be negative.""")],
    "sqrt2": [(0, r"""- "Lowest terms" is the hook: it is something you are allowed to assume and then contradict.
- The parity step ($2\mid p^2\Rightarrow2\mid p$) is the whole engine, and it is used twice.""")],
    "sup": [(1, r"""- (i) says $l$ is *a* ceiling; (ii) says no lower ceiling works.
- So to prove $l=\sup S$ you always show two things: nothing in $S$ is above $l$, and anything below $l$ is beaten by some element of $S$.""")],
    "arch": [(1, r"""- Without completeness, $\mathbb N$ could be bounded (there are ordered fields where it is).
- The proof uses the sup only once: $l-1$ is a smaller upper bound, which is impossible.""")],
    "root2": [(0, r"""- Take $S=\{x>0: x^2<2\}$; it is non-empty and bounded above, so $l=\sup S$ exists.
- If $l^2<2$, a slightly bigger number is still in $S$; if $l^2>2$, a slightly smaller number is still an upper bound.
- Both contradict $l=\sup S$, so $l^2=2$.""")],
    "dense": [(2, r"""- Scale up: pick $n$ with $n(b-a)>1$ (Archimedes).
- Then $(na,nb)$ has length $>1$, so it contains an integer $m$ (Lemma 1.15).
- Divide back: $\frac mn\in(a,b)$ is rational. Shifting by $\sqrt2$ gives the irrational one.""")],
    "abs": [(1, r"""- $|a+b|\le|a|+|b|$: a direct trip is never longer than a trip via $0$.
- The reverse form comes from applying it to $a=(a-b)+b$ and to $b=(b-a)+a$, then combining.""")],
    "epsn": [(0, r"""- $\varepsilon$ is the tolerance someone else chooses; $N$ is your reply.
- $N$ may depend on $\varepsilon$ but never on $n$.
- Smaller $\varepsilon$ usually needs a larger $N$, which is why scratch work starts from $|a_n-l|<\varepsilon$ and solves for $n$.""")],
    "limprops": [(1, r"""- Only finitely many terms come before $N$, and after $N$ everything is within $1$ of $l$.
- A max of finitely many numbers always exists, so one $M$ covers both parts.""")],
    "aol": [(0, r"""- For sums: make each of $|a_n-a|$ and $|b_n-b|$ less than $\frac\varepsilon2$, then use the triangle inequality.
- For products: write $a_nb_n-ab=a_n(b_n-b)+b(a_n-a)$. Convergent sequences are bounded, so both pieces can be made small.""")],
    "sandwich": [(0, r"""- Eventually $a_n$ and $c_n$ are both within $\varepsilon$ of $l$.
- $b_n$ is trapped between them, so $l-\varepsilon<a_n\le b_n\le c_n<l+\varepsilon$.""")],
    "growth": [(1, r"""- $r<1$: pick $q=\frac{1+r}{2}$, halfway between $r$ and $1$.
- Eventually $\frac{a_{n+1}}{a_n}\le q$, so each term is at most $q$ times the last.
- So $a_n\le q^{n-N}a_N\to0$: the sequence is squeezed under a geometric one.
- $r>1$: use $p=\frac{r+1}{2}>1$ and $a_n\ge p^{n-N}a_N\to\infty$.""")],
    "mono": [(0, r"""- An increasing sequence can only creep upwards, so the only place it can settle is its ceiling.
- The LUB axiom guarantees that ceiling ($\sup$) exists; Remark 1.10 says terms get arbitrarily close to it.""")],
    "cauchy": [(0, r"""- Cauchy says terms get close **to each other**, without naming a limit.
- That is useful precisely when you cannot guess the limit, e.g. for recursive or series-defined sequences.""")],
    "bw": [(1, r"""- Bounded sequence $\Rightarrow$ it has a monotone subsequence (Proposition 2.48).
- That subsequence is bounded too, so it converges by monotone convergence.""")],
    "series": [(1, r"""- $a_n=s_n-s_{n-1}$, and if $s_n\to A$ then also $s_{n-1}\to A$.
- So $a_n\to A-A=0$. The converse fails: $\sum\frac1n$ diverges although $\frac1n\to0$.""")],
    "compare": [(0, r"""- With non-negative terms, convergence just means the partial sums are bounded.
- The partial sums of $\sum a_n$ sit below those of $\sum b_n$, so a bound for one is a bound for the other.""")],
    "ratio": [(1, r"""- If $\left|\frac{a_{n+1}}{a_n}\right|\to r<1$, eventually $|a_{n+1}|\le q|a_n|$ with $q=\frac{1+r}2<1$.
- So $|a_n|\le Cq^n$, and $\sum Cq^n$ is a convergent geometric series: compare.""")],
    "integral": [(0, r"""- $f$ decreasing means $f(n+1)\le\int_n^{n+1}f\le f(n)$.
- Summing these gives the partial sums and the integral within one term of each other, so they are bounded together.""")],
    "alt": [(0, r"""- The even partial sums increase and the odd ones decrease, and the two families squeeze together.
- Their gap is a single term $a_n\to0$, so both families have the same limit.""")],
    "e": [(1, r"""- If $e=\frac pq$, then $q!\,e$ is an integer, and so is $q!$ times the first $q+1$ terms.
- Their difference lies strictly between $0$ and $1$ by Lemma 3.14: no integer fits there.""")],
    "rearr": [(0, r"""- Absolute convergence means the tail $\sum_{n>N}|a_n|$ is tiny, wherever the terms are moved to.
- Conditional convergence leaves infinite positive and negative "budgets", which can be spent to steer towards any $l$.""")],
    "epsdelta": [(0, r"""- The same game as $\varepsilon$–$N$: $\varepsilon$ is the target accuracy for $f(x)$, and $\delta$ is how close $x$ must be to $c$.
- $\delta$ may depend on $\varepsilon$ and on $c$, never on $x$.""")],
    "seqcont": [(0, r"""- $\Rightarrow$: the $\delta$ from continuity becomes an $N$ for $x_n$.
- $\Leftarrow$ by contrapositive: if $f$ is not continuous, choose $\delta=\frac1n$ in the negation to build $x_n\to c$ with $f(x_n)\not\to f(c)$.""")],
    "algcont": [(0, r"""- Use sequential continuity: $x_n\to c$ gives $f(x_n)\to f(c)$ and $g(x_n)\to g(c)$.
- The algebra of limits then handles $f+g$, $fg$ and $\frac fg$ at once.""")],
    "ivt": [(1, r"""- Let $S=\{x\in[a,b]: f(x)<g\}$ and $c=\sup S$.
- $f(c)<g$ would let you move a little right inside $S$; $f(c)>g$ would make a smaller upper bound.
- Both contradict $c=\sup S$, so $f(c)=g$.""")],
    "evt": [(1, r"""- If $f$ were unbounded, pick $x_n$ with $|f(x_n)|>n$; Bolzano–Weierstrass gives $x_{n_j}\to x\in[a,b]$.
- Continuity forces $f(x_{n_j})\to f(x)$, contradicting $|f(x_{n_j})|\to\infty$.
- The same trick with $f(x_n)\to\sup f$ shows the sup is attained.""")],
    "inverse": [(2, r"""- Strictly increasing $\Rightarrow$ injective, so $f^{-1}$ exists on $J=f(I)$.
- A jump in $f^{-1}$ would leave a gap in $I$, but $I$ is an interval, so $f^{-1}$ cannot jump.""")],
    "construct": [(0, r"""- $\mathbb Q$ has "holes" (no $\sqrt2$), but Cauchy sequences of rationals still bunch up around them.
- Defining a real number as a class of equivalent Cauchy sequences fills each hole with exactly one point.""")],
}
