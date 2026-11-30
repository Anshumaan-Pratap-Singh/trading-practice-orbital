from base import *

# End-of-topic exams: two per examinable chapter, 45 minutes, 2 questions x 20 marks. Original questions from the
# lecture notes, with model mark schemes in the Warwick style.


def Q(n, parts, intro=None):
    q = {"n": n, "parts": parts}
    if intro: q["intro"] = intro
    return q


def T(id, ch, letter, name, qs):
    return {"id": id, "title": f"{name}: topic exam {letter}", "kind": "topic", "ch": ch, "minutes": 45, "scheme": "model", "qs": qs}


PRE_A = T("t_prelim_a", "prelim", "A", "Preliminaries", [
 Q(1, [
  part("1a", "1(a)", 3, "prelim", ["contra"], r"""For the statement "if $x^2>4$ then $x>2$" (about real $x$), write down its converse and its contrapositive, and say which of the three statements are true.""",
       r"""Converse: if $x>2$ then $x^2>4$ (true). Contrapositive: if $x\le2$ then $x^2\le4$ (false: $x=-3$). The original statement is equivalent to its contrapositive, so it is also false ($x=-3$).""",
       [(r"""Converse and contrapositive written correctly.""", 2), (r"""Truth values with a counterexample.""", 1)]),
  part("1b", "1(b)", 5, "prelim", ["quant"], r"""Negate each statement, moving the negation past every quantifier: (i) $\forall M>0\ \exists n\in\mathbb N:\ a_n>M$; (ii) $\exists x\in\mathbb R\ \forall y\in\mathbb R:\ (x<y\Rightarrow f(x)<f(y))$.""",
       r"""(i) $\exists M>0\ \forall n\in\mathbb N:\ a_n\le M$. (ii) $\forall x\in\mathbb R\ \exists y\in\mathbb R:\ x<y$ and $f(x)\ge f(y)$.""",
       [(r"""(i) correct.""", 2), (r"""(ii) quantifiers swapped.""", 1), (r"""(ii) negation of the implication is "$x<y$ and $f(x)\ge f(y)$".""", 2)]),
  part("1c", "1(c)", 6, "prelim", ["induction", "aol"], r"""Prove by induction that $1^3+2^3+\cdots+n^3=\left(\frac{n(n+1)}2\right)^2$, and deduce the limit of $\frac{1^3+\cdots+n^3}{n^4}$.""",
       r"""$n=1$: $1=1$. If true for $n$, then the sum to $n+1$ is $\frac{n^2(n+1)^2}4+(n+1)^3=\frac{(n+1)^2(n^2+4n+4)}4=\left(\frac{(n+1)(n+2)}2\right)^2$. So it holds for all $n$. Then $\frac{1^3+\cdots+n^3}{n^4}=\frac14\left(1+\frac1n\right)^2\to\frac14$ by the algebra of limits.""",
       [(r"""Base case.""", 1), (r"""Inductive step with the factorisation.""", 3), (r"""Limit $\frac14$.""", 2)]),
  part("1d", "1(d)", 6, "prelim", ["contra"], r"""Prove that for $x,y\ge0$, $\sqrt{xy}\le\frac{x+y}2$, with equality only when $x=y$. Deduce that $a+\frac1a\ge2$ for every $a>0$.""",
       r"""$\frac{x+y}2-\sqrt{xy}=\frac12\left(\sqrt x-\sqrt y\right)^2\ge0$, with equality iff $\sqrt x=\sqrt y$, i.e. $x=y$. Taking $x=a$, $y=\frac1a$ gives $1\le\frac12\left(a+\frac1a\right)$.""",
       [(r"""Writes the difference as $\frac12(\sqrt x-\sqrt y)^2$.""", 3), (r"""Equality case.""", 1), (r"""Deduction with $x=a$, $y=\frac1a$.""", 2)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 6, "prelim", ["contra"], r"""Prove that $\sqrt6$ is irrational, and deduce that $\sqrt2+\sqrt3$ is irrational.""",
       r"""Suppose $\sqrt6=\frac pq$ in lowest terms. Then $p^2=6q^2$, so $p^2$ is even and $p$ is even, $p=2k$. Then $2k^2=3q^2$, so $3q^2$ is even, so $q$ is even: a contradiction. If $\sqrt2+\sqrt3=r\in\mathbb Q$, then $r^2=5+2\sqrt6$, so $\sqrt6=\frac{r^2-5}2\in\mathbb Q$, contradicting the first part.""",
       [(r"""Sets up lowest terms and gets $p$ even.""", 2), (r"""Then $q$ even: contradiction.""", 2), (r"""Squares $\sqrt2+\sqrt3$ to reach $\sqrt6\in\mathbb Q$.""", 2)]),
  part("2b", "2(b)", 8, "prelim", ["induction"], r"""(i) Prove by induction that for $x\ge0$ and $n\in\mathbb N$, $(1+x)^n\ge1+nx+\frac{n(n-1)}2x^2$. (ii) Deduce that $\frac n{2^n}\le\frac2n$, and hence that $\frac n{2^n}\to0$.""",
       r"""(i) $n=1$: equality. If true for $n$, multiply by $1+x\ge1>0$: $(1+x)^{n+1}\ge\left(1+nx+\frac{n(n-1)}2x^2\right)(1+x)\ge1+(n+1)x+\left(\frac{n(n-1)}2+n\right)x^2$, dropping the $x^3$ term, which is $\ge0$. And $\frac{n(n-1)}2+n=\frac{(n+1)n}2$. (ii) With $x=1$: $2^n\ge1+n+\frac{n(n-1)}2\ge\frac{n^2}2$, so $\frac n{2^n}\le\frac2n\to0$, and $\frac n{2^n}\to0$ by the sandwich rule.""",
       [(r"""Base case.""", 1), (r"""Multiplies by $1+x>0$ and drops a non-negative term.""", 3), (r"""$2^n\ge\frac{n^2}2$.""", 2), (r"""Sandwich to conclude.""", 2)]),
  part("2c", "2(c)", 6, "prelim", ["contra"], r"""Prove that if $x<y$ then $x^3<y^3$, for all real $x,y$ (not just positive ones).""",
       r"""$y^3-x^3=(y-x)(y^2+xy+x^2)$, and $y^2+xy+x^2=\left(y+\frac x2\right)^2+\frac34x^2\ge0$, with equality only if $x=0$ and $y=0$, which is impossible as $x<y$. So both factors are positive and $y^3>x^3$.""",
       [(r"""Factorisation.""", 2), (r"""Completes the square.""", 2), (r"""Rules out zero and concludes.""", 2)]),
 ]),
])

PRE_B = T("t_prelim_b", "prelim", "B", "Preliminaries", [
 Q(1, [
  part("1a", "1(a)", 4, "prelim", ["quant"], r"""Decide which of these is true, with reasons: (i) $\forall x\in\mathbb R\ \exists y\in\mathbb R:\ x+y=0$; (ii) $\exists y\in\mathbb R\ \forall x\in\mathbb R:\ x+y=0$.""",
       r"""(i) True: given $x$ take $y=-x$. (ii) False: if such $y$ existed then $0+y=0$ and $1+y=0$, so $y=0$ and $y=-1$. The order of quantifiers matters: in (i) $y$ may depend on $x$.""",
       [(r"""(i) true with $y=-x$.""", 2), (r"""(ii) false with reason.""", 2)]),
  part("1b", "1(b)", 6, "prelim", ["induction"], r"""Prove by induction that $\displaystyle\sum_{k=1}^n\frac k{2^k}=2-\frac{n+2}{2^n}$ for all $n\in\mathbb N$.""",
       r"""$n=1$: $\frac12=2-\frac32$. If true for $n$, then $\sum_{k=1}^{n+1}\frac k{2^k}=2-\frac{n+2}{2^n}+\frac{n+1}{2^{n+1}}=2-\frac{2n+4-n-1}{2^{n+1}}=2-\frac{n+3}{2^{n+1}}$, which is the formula for $n+1$.""",
       [(r"""Base case.""", 1), (r"""Inductive step algebra.""", 4), (r"""Conclusion.""", 1)]),
  part("1c", "1(c)", 5, "prelim", ["contra"], r"""Let $a,b\in\mathbb R$ and suppose $a\le b+\varepsilon$ for every $\varepsilon>0$. Prove that $a\le b$.""",
       r"""Suppose $a>b$. Let $\varepsilon=\frac{a-b}2>0$. Then $a\le b+\frac{a-b}2$, i.e. $\frac{a-b}2\le0$, so $a\le b$: a contradiction.""",
       [(r"""Assumes $a>b$.""", 1), (r"""Chooses $\varepsilon=\frac{a-b}2$.""", 2), (r"""Derives the contradiction.""", 2)]),
  part("1d", "1(d)", 5, "prelim", ["contra"], r"""Prove that $x^2+y^2\ge2xy$ for all real $x,y$, and deduce that $(x+y)^2\le2(x^2+y^2)$.""",
       r"""$x^2+y^2-2xy=(x-y)^2\ge0$. Then $(x+y)^2=x^2+y^2+2xy\le x^2+y^2+(x^2+y^2)=2(x^2+y^2)$.""",
       [(r"""$(x-y)^2\ge0$.""", 2), (r"""Deduction.""", 3)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 6, "prelim", ["induction"], r"""Prove by induction on $n$ that if $x_1,\dots,x_n\ge0$ then $(1+x_1)(1+x_2)\cdots(1+x_n)\ge1+x_1+x_2+\cdots+x_n$.""",
       r"""$n=1$: equality. Suppose it holds for $n$. Then $\prod_{i=1}^{n+1}(1+x_i)\ge(1+x_1+\cdots+x_n)(1+x_{n+1})$, since $1+x_{n+1}>0$. Expanding, this equals $1+x_1+\cdots+x_{n+1}+x_{n+1}(x_1+\cdots+x_n)\ge1+x_1+\cdots+x_{n+1}$, as the last term is $\ge0$.""",
       [(r"""Base case.""", 1), (r"""Multiplies the hypothesis by $1+x_{n+1}>0$.""", 2), (r"""Expands and drops a non-negative term.""", 3)]),
  part("2b", "2(b)", 6, "prelim", ["contra"], r"""Prove by contradiction: (i) there is no largest real number less than $1$; (ii) there is no smallest positive rational number.""",
       r"""(i) If $x<1$ were the largest, then $\frac{x+1}2$ satisfies $x<\frac{x+1}2<1$, contradicting maximality. (ii) If $q>0$ were the smallest positive rational, $\frac q2$ is rational, positive and smaller.""",
       [(r"""(i) with $\frac{x+1}2$.""", 3), (r"""(ii) with $\frac q2$.""", 3)]),
  part("2c", "2(c)", 8, "prelim", ["induction"], r"""Let $x>-1$ with $x\ne0$. Prove that $(1+x)^n>1+nx$ for all $n\ge2$. Deduce that $\left(1+\frac1{n^2}\right)^n>1+\frac1n$ for $n\ge2$.""",
       r"""$n=2$: $(1+x)^2=1+2x+x^2>1+2x$ since $x\ne0$. If $(1+x)^n>1+nx$, multiply by $1+x>0$ (strict inequality preserved): $(1+x)^{n+1}>(1+nx)(1+x)=1+(n+1)x+nx^2\ge1+(n+1)x$. For the deduction take $x=\frac1{n^2}$: $\left(1+\frac1{n^2}\right)^n>1+\frac n{n^2}=1+\frac1n$.""",
       [(r"""Base case $n=2$ using $x\ne0$.""", 2), (r"""Step: multiplies by $1+x>0$.""", 3), (r"""Drops $nx^2\ge0$.""", 1), (r"""Deduction with $x=\frac1{n^2}$.""", 2)]),
 ]),
])

REALS_A = T("t_reals_a", "reals", "A", "The real numbers", [
 Q(1, [
  part("1a", "1(a)", 3, "reals", ["lub", "state"], r"""State the Least Upper Bound Axiom, and say what an upper bound of $A\subseteq\mathbb R$ is.""",
       r"""$M$ is an upper bound for $A$ if $a\le M$ for all $a\in A$. Axiom: every non-empty subset of $\mathbb R$ that is bounded above has a least upper bound in $\mathbb R$.""",
       [(r"""Upper bound.""", 1), (r"""The axiom with "non-empty" and "bounded above".""", 2)]),
  part("1b", "1(b)", 6, "reals", ["bounds", "arch"], r"""Let $A=\left\{\frac{n-1}{2n}: n\in\mathbb N\right\}$. Find $\sup A$ and $\inf A$, with proof, and say whether each is attained.""",
       r"""$\frac{n-1}{2n}=\frac12-\frac1{2n}$, increasing in $n$. So $\inf A=\min A=0$ (at $n=1$). Every element is $<\frac12$. If $s<\frac12$, choose $n>\frac1{1-2s}$ so that $\frac1{2n}<\frac12-s$; then $\frac12-\frac1{2n}>s$. So $\sup A=\frac12$, and it is not attained since every element is strictly less than $\frac12$.""",
       [(r"""Rewrites the terms.""", 1), (r"""$\inf A=0$ attained.""", 1), (r"""$\frac12$ upper bound and least (Archimedes).""", 3), (r"""Not attained.""", 1)]),
  part("1c", "1(c)", 5, "reals", ["bounds"], r"""Let $\emptyset\ne A\subseteq B\subseteq\mathbb R$ with $B$ bounded above. Prove that $\sup A\le\sup B$. Give an example with $A\ne B$ but $\sup A=\sup B$.""",
       r"""$A$ is non-empty and bounded above by $\sup B$ (every $a\in A$ lies in $B$, so $a\le\sup B$). Hence $\sup A$ exists and, being the least upper bound, $\sup A\le\sup B$. Example: $A=(0,1)$, $B=[0,1]$; both suprema are $1$.""",
       [(r"""$\sup B$ is an upper bound of $A$.""", 2), (r"""Least upper bound gives $\sup A\le\sup B$.""", 1), (r"""Example.""", 2)]),
  part("1d", "1(d)", 6, "reals", ["bounds"], r"""Let $A$ be non-empty and bounded above, and $c>0$. Let $cA=\{ca: a\in A\}$. Prove that $\sup(cA)=c\sup A$.""",
       r"""Let $s=\sup A$. For $a\in A$, $a\le s$ so $ca\le cs$: $cs$ is an upper bound of $cA$. If $t$ is any upper bound of $cA$, then $ca\le t$ for all $a$, so $a\le\frac tc$; thus $\frac tc$ is an upper bound of $A$ and $s\le\frac tc$, i.e. $cs\le t$. So $cs$ is the least upper bound.""",
       [(r"""$cs$ is an upper bound (uses $c>0$).""", 2), (r"""Any upper bound $t$ gives $\frac tc$ as an upper bound of $A$.""", 3), (r"""Conclusion.""", 1)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 3, "reals", ["arch", "state"], r"""State the Archimedean principle.""",
       r"""For every $x\in\mathbb R$ there is $n\in\mathbb N$ with $n>x$. (Equivalently, $\mathbb N$ is not bounded above.)""",
       [(r"""Correct statement.""", 3)]),
  part("2b", "2(b)", 5, "reals", ["arch", "bounds"], r"""Prove that $\inf\left\{\frac1n+\frac1m: n,m\in\mathbb N\right\}=0$.""",
       r"""All elements are positive, so $0$ is a lower bound. Given $t>0$, by Archimedes choose $n>\frac2t$; then $\frac1n+\frac1n<t$, so $t$ is not a lower bound. Hence the infimum is $0$.""",
       [(r"""$0$ is a lower bound.""", 1), (r"""Archimedean choice with $m=n$.""", 3), (r"""Conclusion.""", 1)]),
  part("2c", "2(c)", 6, "reals", ["density"], r"""Prove that between any two real numbers $a<b$ there are infinitely many rational numbers.""",
       r"""By density there is $q_1\in\mathbb Q\cap(a,b)$. Inductively, given $q_k\in(a,b)$, density gives $q_{k+1}\in\mathbb Q\cap(a,q_k)$. Then $b>q_1>q_2>\cdots>a$ are distinct rationals in $(a,b)$, so there are infinitely many.""",
       [(r"""Uses density once.""", 2), (r"""Repeats on a shrinking interval.""", 2), (r"""Distinctness and conclusion.""", 2)]),
  part("2d", "2(d)", 6, "reals", ["density"], r"""Let $\lfloor x\rfloor$ be the floor of $x$. Prove: (i) $\lfloor x+n\rfloor=\lfloor x\rfloor+n$ for $n\in\mathbb Z$; (ii) $\lfloor2x\rfloor$ is either $2\lfloor x\rfloor$ or $2\lfloor x\rfloor+1$.""",
       r"""(i) $\lfloor x\rfloor+n$ is an integer with $\lfloor x\rfloor+n\le x+n<\lfloor x\rfloor+n+1$, so by uniqueness of the floor it equals $\lfloor x+n\rfloor$. (ii) Let $k=\lfloor x\rfloor$, so $k\le x<k+1$ and $2k\le2x<2k+2$. If $2x<2k+1$ then $\lfloor2x\rfloor=2k$; otherwise $2k+1\le2x<2k+2$ and $\lfloor2x\rfloor=2k+1$.""",
       [(r"""(i) Inequalities and uniqueness of the floor.""", 3), (r"""(ii) Case split.""", 3)]),
 ]),
])

REALS_B = T("t_reals_b", "reals", "B", "The real numbers", [
 Q(1, [
  part("1a", "1(a)", 4, "reals", ["bounds", "state"], r"""For $A\subseteq\mathbb R$, define: an upper bound for $A$; $A$ bounded above; $\sup A$.""",
       r"""$M$ is an upper bound if $a\le M$ for all $a\in A$. $A$ is bounded above if it has an upper bound. $s=\sup A$ if $s$ is an upper bound and $s\le M$ for every upper bound $M$.""",
       [(r"""Upper bound and bounded above.""", 2), (r"""Supremum: upper bound and least.""", 2)]),
  part("1b", "1(b)", 6, "reals", ["bounds", "triangle"], r"""Let $A=\{x\in\mathbb R: |2x-1|<3\}$. Find $\sup A$ and $\inf A$, with proof.""",
       r"""$|2x-1|<3\iff-3<2x-1<3\iff-1<x<2$, so $A=(-1,2)$. $2$ is an upper bound; if $s<2$, the point $\frac{\max(s,0)+2}2\in A$ exceeds $s$, so $\sup A=2$. Similarly $-1$ is a lower bound and for $t>-1$ the point $\frac{\min(t,0)-1}2\in A$ is below $t$, so $\inf A=-1$.""",
       [(r"""$A=(-1,2)$.""", 2), (r"""$\sup A=2$ with proof.""", 2), (r"""$\inf A=-1$ with proof.""", 2)]),
  part("1c", "1(c)", 5, "reals", ["bounds", "contra"], r"""Let $s=\sup A$ and suppose $s\notin A$. Prove that for every $\varepsilon>0$ the interval $(s-\varepsilon,s)$ contains infinitely many points of $A$.""",
       r"""Suppose $(s-\varepsilon,s)$ contains only finitely many points of $A$. It contains at least one (as $s-\varepsilon$ is not an upper bound and $s\notin A$); let $a^*$ be the largest of them. Then $a^*<s$ and $a^*$ is an upper bound of $A$: elements of $A$ are $\le s$, are not equal to $s$, and those above $s-\varepsilon$ are $\le a^*$. This contradicts $s$ being the least upper bound.""",
       [(r"""At least one point, as $s-\varepsilon$ is not an upper bound.""", 2), (r"""Largest of finitely many is an upper bound below $s$.""", 2), (r"""Contradiction.""", 1)]),
  part("1d", "1(d)", 5, "reals", ["lub"], r"""Prove that every non-empty set of integers that is bounded above has a largest element.""",
       r"""Let $s=\sup A$. As $s-1$ is not an upper bound, there is $a\in A$ with $a>s-1$. If $b\in A$ with $b>a$, then $b\ge a+1>s$ since $b,a$ are integers, contradicting $b\le s$. So $a$ is the largest element.""",
       [(r"""Supremum exists; $a\in A$ with $a>s-1$.""", 2), (r"""Any larger integer would exceed $s$.""", 2), (r"""Conclusion.""", 1)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 5, "reals", ["triangle"], r"""Using the triangle inequality $|x+y|\le|x|+|y|$, prove that $|a-c|\le|a-b|+|b-c|$ and $|x+y+z|\le|x|+|y|+|z|$.""",
       r"""$a-c=(a-b)+(b-c)$, so $|a-c|\le|a-b|+|b-c|$. Also $|x+y+z|\le|x+y|+|z|\le|x|+|y|+|z|$.""",
       [(r"""First inequality.""", 2), (r"""Second, applying the inequality twice.""", 3)]),
  part("2b", "2(b)", 5, "reals", ["triangle"], r"""Find all real $x$ with $|x-3|<2|x|$.""",
       r"""If $x\ge3$: $x-3<2x$ always. If $0\le x<3$: $3-x<2x\iff x>1$. If $x<0$: $3-x<-2x\iff x<-3$. So the solution set is $\{x: x<-3\}\cup\{x: x>1\}$.""",
       [(r"""Correct case split.""", 2), (r"""Each case solved.""", 2), (r"""Final set.""", 1)]),
  part("2c", "2(c)", 5, "reals", ["arch", "bounds"], r"""Prove that $\inf\{x\in\mathbb R\setminus\mathbb Q: x>0\}=0$, and that the infimum is not attained. You may assume $\sqrt2$ is irrational.""",
       r"""$0$ is a lower bound. For $t>0$, choose $n>\frac{\sqrt2}t$; then $\frac{\sqrt2}n$ is irrational (else $\sqrt2=n\cdot\frac{\sqrt2}n$ would be rational), positive and less than $t$. So the infimum is $0$. It is not attained because $0$ is rational, so not in the set.""",
       [(r"""Lower bound.""", 1), (r"""$\frac{\sqrt2}n$ irrational and below $t$.""", 3), (r"""Not attained.""", 1)]),
  part("2d", "2(d)", 5, "reals", ["arch", "density"], r"""Prove that for every $x\in\mathbb R$ and $\varepsilon>0$ there are $n\in\mathbb Z$ and $m\in\mathbb N$ with $\left|x-\frac n{2^m}\right|<\varepsilon$.""",
       r"""Choose $m\in\mathbb N$ with $m>\frac1\varepsilon$; then $2^m\ge m>\frac1\varepsilon$, so $\frac1{2^m}<\varepsilon$. Let $n=\lfloor2^mx\rfloor$, so $n\le2^mx<n+1$, giving $0\le x-\frac n{2^m}<\frac1{2^m}<\varepsilon$.""",
       [(r"""Chooses $m$ with $\frac1{2^m}<\varepsilon$.""", 2), (r"""$n=\lfloor2^mx\rfloor$.""", 2), (r"""Conclusion.""", 1)]),
 ]),
])

SEQ_A = T("t_seq_a", "seq", "A", "Sequences", [
 Q(1, [
  part("1a", "1(a)", 2, "seq", ["epsn", "state"], r"""Define "$a_n\to l$".""",
       r"""For every $\varepsilon>0$ there is $N\in\mathbb N$ with $|a_n-l|<\varepsilon$ for all $n\ge N$.""",
       [(r"""Correct definition.""", 2)]),
  part("1b", "1(b)", 5, "seq", ["epsn"], r"""Prove from the definition that $\frac{2n-5}{3n+1}\to\frac23$.""",
       r"""$\left|\frac{2n-5}{3n+1}-\frac23\right|=\frac{|6n-15-6n-2|}{3(3n+1)}=\frac{17}{3(3n+1)}<\frac{17}{9n}<\frac2n$. Given $\varepsilon$, choose $N>\frac2\varepsilon$; for $n\ge N$ the distance is $<\frac2n\le\frac2N<\varepsilon$.""",
       [(r"""Computes $\frac{17}{3(3n+1)}$.""", 2), (r"""Simple bound.""", 1), (r"""$N$ and conclusion.""", 2)]),
  part("1c", "1(c)", 5, "seq", ["epsn", "triangle"], r"""Suppose $a_n\to l$ and $b_n\to m$. Prove from the definition that $a_n-2b_n\to l-2m$.""",
       r"""Given $\varepsilon>0$, choose $N_1$ with $|a_n-l|<\frac\varepsilon3$ for $n\ge N_1$ and $N_2$ with $|b_n-m|<\frac\varepsilon3$ for $n\ge N_2$. For $n\ge\max(N_1,N_2)$, $|(a_n-2b_n)-(l-2m)|\le|a_n-l|+2|b_n-m|<\frac\varepsilon3+\frac{2\varepsilon}3=\varepsilon$.""",
       [(r"""Two $N$'s with suitable $\varepsilon$'s.""", 2), (r"""Triangle inequality.""", 2), (r"""Maximum and conclusion.""", 1)]),
  part("1d", "1(d)", 8, "seq", ["limprops", "contra"], r"""Suppose $a_n\to l$. (i) Prove that if $a_n\le5$ for all $n$ then $l\le5$. (ii) Give an example with $a_n<5$ for all $n$ but $l=5$. (iii) Prove that if $l<5$ then $a_n<5$ for all sufficiently large $n$.""",
       r"""(i) Suppose $l>5$ and let $\varepsilon=l-5>0$. For large $n$, $a_n>l-\varepsilon=5$: contradiction. (ii) $a_n=5-\frac1n$. (iii) Let $\varepsilon=5-l>0$; for $n\ge N$, $a_n<l+\varepsilon=5$.""",
       [(r"""(i) Contradiction with $\varepsilon=l-5$.""", 3), (r"""(ii) Example.""", 2), (r"""(iii) $\varepsilon=5-l$.""", 3)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 6, "seq", ["aol", "growth"], r"""Find, with justification: (i) $\displaystyle\lim\frac{\sqrt n+3n}{2n-\sqrt n}$; (ii) $\displaystyle\lim\frac{n^3-2^n}{3^n+n^2}$.""",
       r"""(i) Divide by $n$: $\frac{1/\sqrt{n}+3}{2-1/\sqrt{n}}\to\frac32$, as $\frac1{\sqrt n}\to0$ (sum and quotient rules). (ii) Divide by $3^n$: $\frac{n^3/3^n-(2/3)^n}{1+n^2/3^n}\to\frac{0-0}{1+0}=0$, using $\frac{n^k}{3^n}\to0$ and $(2/3)^n\to0$.""",
       [(r"""(i) $\frac32$ with rules.""", 3), (r"""(ii) $0$ with growth facts.""", 3)]),
  part("2b", "2(b)", 6, "seq", ["sandwich", "density"], r"""Let $x\in\mathbb R$. Prove that $\frac{\lfloor nx\rfloor}n\to x$.""",
       r"""$nx-1<\lfloor nx\rfloor\le nx$, so $x-\frac1n<\frac{\lfloor nx\rfloor}n\le x$. Both bounds tend to $x$, so the sandwich rule gives the result.""",
       [(r"""Floor inequality.""", 2), (r"""Divides by $n$.""", 2), (r"""Sandwich rule.""", 2)]),
  part("2c", "2(c)", 8, "seq", ["growth"], r"""(i) Define $a_n\to\infty$. (ii) Prove from the definition that $n^2-10n\to\infty$. (iii) Prove that if $a_n\to\infty$ then $\frac1{a_n}\to0$.""",
       r"""(i) For every $R$ there is $N$ with $a_n>R$ for all $n\ge N$. (ii) For $n\ge20$, $n^2-10n=n(n-10)\ge10n\ge n$. Given $R$ choose $N\ge\max(20,R+1)$; for $n\ge N$, $n^2-10n\ge n>R$. (iii) Given $\varepsilon>0$, take $N$ with $a_n>\frac1\varepsilon$ for $n\ge N$. Then $0<\frac1{a_n}<\varepsilon$ for $n\ge N$.""",
       [(r"""(i) Definition.""", 2), (r"""(ii) Bound and $N$.""", 3), (r"""(iii) $R=\frac1\varepsilon$.""", 3)]),
 ]),
])

SEQ_B = T("t_seq_b", "seq", "B", "Sequences", [
 Q(1, [
  part("1a", "1(a)", 4, "seq", ["induction"], r"""Show that $0<a_n<1$ for all $n$.""",
       r"""$a_1=\frac12$. If $0<a<1$ then $a(2-a)=1-(1-a)^2$, and $0<(1-a)^2<1$, so $0<a(2-a)<1$. By induction $0<a_n<1$ for all $n$.""",
       [(r"""Writes $a(2-a)=1-(1-a)^2$ or equivalent.""", 2), (r"""Induction completed.""", 2)]),
  part("1b", "1(b)", 4, "seq", ["monotone"], r"""Show that $(a_n)$ is increasing.""",
       r"""$a_{n+1}-a_n=a_n(1-a_n)>0$ since $0<a_n<1$.""",
       [(r"""Difference $a_n(1-a_n)$.""", 2), (r"""Sign from part (a).""", 2)]),
  part("1c", "1(c)", 4, "seq", ["monotone", "aol"], r"""Deduce that $(a_n)$ converges and find its limit.""",
       r"""Increasing and bounded above by $1$, so $a_n\to l$ (MCT) with $\frac12\le l\le1$. The algebra of limits and the shift rule give $l=l(2-l)$, so $l(l-1)=0$, and $l=1$ as $l\ge\frac12$.""",
       [(r"""MCT.""", 1), (r"""$l=l(2-l)$ justified.""", 2), (r"""$l=1$.""", 1)]),
  part("1d", "1(d)", 8, "seq", ["induction", "comparison"], r"""Show that $1-a_n=\left(\frac12\right)^{2^{n-1}}$ for all $n$. Deduce that $\sum(1-a_n)$ converges, and find the least $n$ with $1-a_n<10^{-6}$.""",
       r"""$1-a_{n+1}=1-2a_n+a_n^2=(1-a_n)^2$. With $1-a_1=\frac12$, induction gives $1-a_n=\left(\frac12\right)^{2^{n-1}}$. Since $2^{n-1}\ge n$, $0<1-a_n\le\left(\frac12\right)^n$, so $\sum(1-a_n)$ converges by comparison with a geometric series. $\left(\frac12\right)^{16}>10^{-6}$ (as $2^{16}=65536<10^6$) and $\left(\frac12\right)^{32}<10^{-6}$, so the least $n$ is $6$ (where $2^{n-1}=32$).""",
       [(r"""$1-a_{n+1}=(1-a_n)^2$.""", 2), (r"""Induction to the formula.""", 2), (r"""Comparison with a geometric series.""", 2), (r"""$n=6$ with checks.""", 2)]),
 ], intro=r"""Let $a_1=\frac12$ and $a_{n+1}=a_n(2-a_n)$ for $n\ge1$."""),
 Q(2, [
  part("2a", "2(a)", 3, "seq", ["bw", "state"], r"""State the Bolzano–Weierstrass Theorem.""",
       r"""Every bounded sequence of real numbers has a convergent subsequence.""",
       [(r"""Correct statement.""", 3)]),
  part("2b", "2(b)", 5, "seq", ["bw"], r"""Let $a_n=(-1)^n+\frac1n$. Find two subsequences with different limits, and deduce that $(a_n)$ diverges.""",
       r"""$a_{2k}=1+\frac1{2k}\to1$ and $a_{2k-1}=-1+\frac1{2k-1}\to-1$. If $a_n\to l$ then every subsequence tends to $l$, so $l=1$ and $l=-1$: impossible. So $(a_n)$ diverges.""",
       [(r"""Two subsequences with limits.""", 3), (r"""Conclusion via subsequences of a convergent sequence.""", 2)]),
  part("2c", "2(c)", 6, "seq", ["cauchy"], r"""Let $s_n=\displaystyle\sum_{k=1}^n\frac{(-1)^{k+1}}{k^2}$. Prove directly from the definition that $(s_n)$ is Cauchy. [Hint: $\frac1{k^2}\le\frac1{k-1}-\frac1k$ for $k\ge2$.]""",
       r"""For $m>n$, $|s_m-s_n|=\left|\sum_{k=n+1}^m\frac{(-1)^{k+1}}{k^2}\right|\le\sum_{k=n+1}^m\frac1{k^2}\le\sum_{k=n+1}^m\left(\frac1{k-1}-\frac1k\right)=\frac1n-\frac1m<\frac1n$. Given $\varepsilon$ choose $N>\frac1\varepsilon$; for $m>n\ge N$, $|s_m-s_n|<\frac1N<\varepsilon$.""",
       [(r"""Triangle inequality on the block.""", 2), (r"""Telescoping bound $<\frac1n$.""", 2), (r"""$N$ and conclusion.""", 2)]),
  part("2d", "2(d)", 6, "seq", ["bw", "growth"], r"""Prove that every sequence that is not bounded above has a subsequence tending to $+\infty$.""",
       r"""Choose $n_1$ with $a_{n_1}>1$. Having chosen $n_k$, the set $\{a_n: n>n_k\}$ is still not bounded above (removing finitely many terms keeps it unbounded), so choose $n_{k+1}>n_k$ with $a_{n_{k+1}}>k+1$. Then $(a_{n_k})$ is a subsequence with $a_{n_k}>k$, so it tends to $\infty$.""",
       [(r"""Inductive choice of indices.""", 2), (r"""Justifies the tail is still unbounded.""", 2), (r"""$a_{n_k}>k$ gives $\to\infty$.""", 2)]),
 ]),
])

SER_A = T("t_series_a", "series", "A", "Series", [
 Q(1, [
  part("1a", "1(a)", 3, "series", ["partial", "state"], r"""Define what it means for $\sum a_n$ to converge to $A$, and what $\sum a_n=\infty$ means.""",
       r"""With $s_k=\sum_{n=1}^ka_n$: $\sum a_n=A$ means $s_k\to A$; $\sum a_n=\infty$ means $s_k\to\infty$.""",
       [(r"""Partial sums.""", 1), (r"""Both meanings.""", 2)]),
  part("1b", "1(b)", 5, "series", ["partial"], r"""Evaluate $\displaystyle\sum_{n=1}^\infty\frac3{n(n+3)}$.""",
       r"""$\frac3{n(n+3)}=\frac1n-\frac1{n+3}$. So $s_k=1+\frac12+\frac13-\frac1{k+1}-\frac1{k+2}-\frac1{k+3}\to\frac{11}6$.""",
       [(r"""Partial fractions.""", 1), (r"""Telescoped partial sum.""", 3), (r"""Sum $\frac{11}6$.""", 1)]),
  part("1c", "1(c)", 6, "series", ["comparison"], r"""Does $\displaystyle\sum_{n=1}^\infty\frac{2^n+n}{3^n-n}$ converge? Justify your answer.""",
       r"""For $n\ge1$, $n\le2^n$ and $n\le\frac{3^n}2$, so $0<\frac{2^n+n}{3^n-n}\le\frac{2\cdot2^n}{3^n/2}=4\left(\frac23\right)^n$. As $\sum4\left(\frac23\right)^n$ converges, the series converges by comparison.""",
       [(r"""Bound on the numerator.""", 2), (r"""Bound on the denominator.""", 2), (r"""Comparison with a geometric series.""", 2)]),
  part("1d", "1(d)", 6, "series", ["partial", "aol"], r"""(i) Prove that if $\sum a_n=A$ and $\sum b_n=B$ then $\sum(a_n+b_n)=A+B$. (ii) Prove that if $\sum a_n$ converges and $\sum b_n$ diverges then $\sum(a_n+b_n)$ diverges.""",
       r"""(i) The partial sums satisfy $\sum_{n\le k}(a_n+b_n)=s_k+t_k\to A+B$ by the sum rule. (ii) If $\sum(a_n+b_n)$ converged, then by (i) applied to it and $\sum(-a_n)$, $\sum b_n=\sum\big((a_n+b_n)-a_n\big)$ would converge: contradiction.""",
       [(r"""(i) Partial sums and the sum rule.""", 3), (r"""(ii) Contradiction using (i).""", 3)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 3, "series", ["ratioroot", "state"], r"""State the Ratio Test for series.""",
       r"""If $a_n\ne0$ and $\left|\frac{a_{n+1}}{a_n}\right|\to r$, then $\sum a_n$ converges absolutely if $r<1$ and diverges if $r>1$.""",
       [(r"""Correct statement.""", 3)]),
  part("2b", "2(b)", 6, "series", ["ratioroot"], r"""Decide convergence: (i) $\displaystyle\sum\frac{(n!)^2}{(2n)!}$; (ii) $\displaystyle\sum\frac{2^n}{n^{10}}$.""",
       r"""(i) $\frac{a_{n+1}}{a_n}=\frac{(n+1)^2}{(2n+1)(2n+2)}\to\frac14<1$: converges. (ii) $\frac{a_{n+1}}{a_n}=2\left(\frac n{n+1}\right)^{10}\to2>1$: diverges.""",
       [(r"""(i) Ratio $\to\frac14$, converges.""", 3), (r"""(ii) Ratio $\to2$, diverges.""", 3)]),
  part("2c", "2(c)", 6, "series", ["comparison"], r"""For which $p>0$ does $\displaystyle\sum_{n=1}^\infty\left(\sqrt{n+1}-\sqrt n\right)^p$ converge?""",
       r"""$\sqrt{n+1}-\sqrt n=\frac1{\sqrt{n+1}+\sqrt n}$, which lies between $\frac1{2\sqrt{n+1}}$ and $\frac1{2\sqrt n}$. So the terms lie between $\frac{2^{-p}}{(n+1)^{p/2}}$ and $\frac{2^{-p}}{n^{p/2}}$. By comparison with the $p$-series, the series converges iff $\frac p2>1$, i.e. $p>2$.""",
       [(r"""Rationalises.""", 2), (r"""Two-sided bounds.""", 2), (r"""Converges iff $p>2$.""", 2)]),
  part("2d", "2(d)", 5, "series", ["comparison"], r"""Show that $\displaystyle\sum_{n=1}^\infty\frac1{n^n}$ converges with sum at most $\frac32$.""",
       r"""For $n\ge2$, $n^n\ge2^n$, so $0<\frac1{n^n}\le\frac1{2^n}$. Hence the series converges by comparison, and its sum is at most $1+\sum_{n\ge2}2^{-n}=1+\frac12=\frac32$.""",
       [(r"""$n^n\ge2^n$ for $n\ge2$.""", 2), (r"""Comparison.""", 2), (r"""Bound $\frac32$.""", 1)]),
 ]),
])

SER_B = T("t_series_b", "series", "B", "Series", [
 Q(1, [
  part("1a", "1(a)", 3, "series", ["alternating", "state"], r"""Define absolute convergence and conditional convergence.""",
       r"""$\sum a_n$ converges absolutely if $\sum|a_n|$ converges. It converges conditionally if $\sum a_n$ converges but $\sum|a_n|$ diverges.""",
       [(r"""Both definitions.""", 3)]),
  part("1b", "1(b)", 5, "series", ["alternating", "comparison"], r"""Show that $\displaystyle\sum_{n=1}^\infty\frac{(-1)^n}{2n+1}$ converges, but not absolutely.""",
       r"""$b_n=\frac1{2n+1}$ is decreasing and tends to $0$, so the series converges by the AST. But $\frac1{2n+1}\ge\frac1{3n}$ and $\sum\frac1{3n}$ diverges.""",
       [(r"""AST conditions and conclusion.""", 3), (r"""Not absolute, by comparison.""", 2)]),
  part("1c", "1(c)", 6, "series", ["ratioroot", "alternating"], r"""For which $x\in\mathbb R$ does $\displaystyle\sum_{n=1}^\infty\frac{x^n}{\sqrt n}$ converge?""",
       r"""For $x\ne0$ the ratio is $|x|\sqrt{\frac n{n+1}}\to|x|$: absolute convergence for $|x|<1$, divergence for $|x|>1$. At $x=1$, $\sum\frac1{\sqrt n}$ diverges. At $x=-1$, $\sum\frac{(-1)^n}{\sqrt n}$ converges by the AST. So it converges exactly for $-1\le x<1$.""",
       [(r"""Ratio $\to|x|$.""", 2), (r"""$|x|<1$ and $|x|>1$.""", 2), (r"""Endpoints.""", 2)]),
  part("1d", "1(d)", 6, "series", ["partial", "monotone"], r"""Let $a_n\ge0$ be decreasing with $\sum a_n$ convergent. Prove that $na_n\to0$.""",
       r"""Let $s_k$ be the partial sums, which form a Cauchy sequence. For $n\ge2$ let $m=\lfloor n/2\rfloor$. Since $a_n$ is decreasing, $s_n-s_m=a_{m+1}+\cdots+a_n\ge(n-m)a_n\ge\frac n2a_n$. Given $\varepsilon$, choose $N$ with $|s_n-s_m|<\frac\varepsilon2$ for $n,m\ge N$; for $n\ge2N+2$ we have $m\ge N$, so $0\le na_n<\varepsilon$.""",
       [(r"""Partial sums Cauchy.""", 1), (r"""Block estimate $s_n-s_{\lfloor n/2\rfloor}\ge\frac n2a_n$.""", 3), (r"""Choice of $N$ and conclusion.""", 2)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 4, "series", ["ratioroot"], r"""Use the Root Test to decide whether (i) $\displaystyle\sum\left(\frac{n+1}{3n}\right)^n$ and (ii) $\displaystyle\sum\frac{2^n}{n^n}$ converge.""",
       r"""(i) The $n$-th root is $\frac{n+1}{3n}\to\frac13<1$: converges. (ii) The $n$-th root is $\frac2n\to0<1$: converges.""",
       [(r"""(i)""", 2), (r"""(ii)""", 2)]),
  part("2b", "2(b)", 6, "series", ["comparison"], r"""Let $a_n>0$ with $\sum a_n$ convergent. Prove that $\sum\sqrt{a_na_{n+1}}$ converges.""",
       r"""By the AM–GM inequality, $0<\sqrt{a_na_{n+1}}\le\frac{a_n+a_{n+1}}2$. The series $\sum a_{n+1}$ converges (a shift of $\sum a_n$), so $\sum\frac{a_n+a_{n+1}}2$ converges, and by comparison so does $\sum\sqrt{a_na_{n+1}}$.""",
       [(r"""AM–GM bound.""", 3), (r"""The comparison series converges.""", 2), (r"""Comparison Test.""", 1)]),
  part("2c", "2(c)", 10, "series", ["comparison", "ratioroot"], r"""Decide convergence, with justification: (i) $\displaystyle\sum\frac{n^2+1}{n^4+n}$; (ii) $\displaystyle\sum\frac1{2^n-n}$; (iii) $\displaystyle\sum\frac{n^n}{n!\,3^n}$ (you may assume $\left(1+\frac1n\right)^n\to e$).""",
       r"""(i) $0\le\frac{n^2+1}{n^4+n}\le\frac{2n^2}{n^4}=\frac2{n^2}$: converges. (ii) $2^{n-1}\ge n$ for all $n\ge1$, so $2^n-n\ge2^{n-1}$ and $0<\frac1{2^n-n}\le\frac2{2^n}$: converges. (iii) $\frac{a_{n+1}}{a_n}=\frac{(n+1)^{n+1}}{(n+1)\,n^n\cdot3}=\frac13\left(1+\frac1n\right)^n\to\frac e3<1$: converges.""",
       [(r"""(i) Bound and conclusion.""", 3), (r"""(ii) $2^n-n\ge2^{n-1}$ and comparison.""", 3), (r"""(iii) Ratio $\to\frac e3$ and conclusion.""", 4)]),
 ]),
])

CONT_A = T("t_cont_a", "cont", "A", "Continuity", [
 Q(1, [
  part("1a", "1(a)", 3, "cont", ["epsdelta", "state"], r"""Give the $\varepsilon$–$\delta$ definition of continuity of $f:A\to\mathbb R$ at $c\in A$.""",
       r"""For every $\varepsilon>0$ there is $\delta>0$ such that $|f(x)-f(c)|<\varepsilon$ for all $x\in A$ with $|x-c|<\delta$.""",
       [(r"""Correct definition.""", 3)]),
  part("1b", "1(b)", 6, "cont", ["epsdelta"], r"""Prove from the definition that $f(x)=3x^2-x$ is continuous at $2$.""",
       r"""$|f(x)-f(2)|=|3x^2-x-10|=|x-2||3x+5|$. If $|x-2|<1$ then $1<x<3$, so $|3x+5|<14$. Given $\varepsilon$, let $\delta=\min\left(1,\frac\varepsilon{14}\right)$; then $|x-2|<\delta$ gives $|f(x)-f(2)|<14\delta\le\varepsilon$.""",
       [(r"""Factorisation.""", 2), (r"""Bound $|3x+5|<14$.""", 2), (r"""$\delta$ and conclusion.""", 2)]),
  part("1c", "1(c)", 5, "cont", ["algcont"], r"""Prove that $f(x)=\frac x{1+|x|}$ is continuous on $\mathbb R$, citing the results you use.""",
       r"""$x\mapsto x$ and constants are continuous, and $x\mapsto|x|$ is continuous (as $\big||x|-|c|\big|\le|x-c|$). Sums of continuous functions are continuous, so $1+|x|$ is continuous, and it is never zero (it is $\ge1$). By the quotient rule $\frac x{1+|x|}$ is continuous everywhere.""",
       [(r"""$|x|$ continuous, with reason.""", 2), (r"""Denominator continuous and non-zero.""", 2), (r"""Quotient rule.""", 1)]),
  part("1d", "1(d)", 6, "cont", ["seqcont", "epsdelta"], r"""Let $f(x)=\frac x{|x|}$ for $x\ne0$ and $f(0)=0$. Prove that $f$ is discontinuous at $0$, and continuous at every $c\ne0$.""",
       r"""$\frac1n\to0$ but $f\left(\frac1n\right)=1\not\to0=f(0)$, so $f$ is discontinuous at $0$ by sequential continuity. If $c\ne0$, let $\delta=|c|$: if $|x-c|<|c|$ then $x$ has the same sign as $c$, so $f(x)=f(c)$ and $|f(x)-f(c)|=0<\varepsilon$ for every $\varepsilon$.""",
       [(r"""Sequence $\frac1n$ for discontinuity.""", 3), (r"""$\delta=|c|$ keeps the sign.""", 3)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 6, "cont", ["epsdelta"], r"""Let $f:\mathbb R\to\mathbb R$ satisfy $f(x+y)=f(x)+f(y)$ for all $x,y$, and suppose $f$ is continuous at $0$. Prove that $f$ is continuous at every point.""",
       r"""$f(0)=f(0+0)=2f(0)$, so $f(0)=0$. Also $f(x)=f(x-c)+f(c)$. Given $c$ and $\varepsilon$, continuity at $0$ gives $\delta$ with $|f(h)|<\varepsilon$ for $|h|<\delta$. Then $|x-c|<\delta$ implies $|f(x)-f(c)|=|f(x-c)|<\varepsilon$.""",
       [(r"""$f(0)=0$.""", 1), (r"""$f(x)-f(c)=f(x-c)$.""", 2), (r"""Uses the same $\delta$ as at $0$.""", 3)]),
  part("2b", "2(b)", 8, "cont", ["epsdelta", "algcont"], r"""(i) Prove from the $\varepsilon$–$\delta$ definition that if $f$ is continuous at $c$ and $g$ is continuous at $f(c)$, then $g\circ f$ is continuous at $c$. (ii) Deduce that $x\mapsto\sqrt{x^2+1}$ is continuous on $\mathbb R$, assuming $\sqrt{\ }$ is continuous on $[0,\infty)$.""",
       r"""(i) Given $\varepsilon$, choose $\eta>0$ with $|g(y)-g(f(c))|<\varepsilon$ when $|y-f(c)|<\eta$. Then choose $\delta$ with $|f(x)-f(c)|<\eta$ when $|x-c|<\delta$. For such $x$, $|g(f(x))-g(f(c))|<\varepsilon$. (ii) $x^2+1$ is a polynomial, so continuous, with values in $[1,\infty)$; composing with the continuous $\sqrt{\ }$ gives a continuous function by (i).""",
       [(r"""(i) $\eta$ from $g$.""", 2), (r"""(i) $\delta$ from $f$ with $\eta$ in place of $\varepsilon$.""", 2), (r"""(i) Conclusion.""", 1), (r"""(ii) Polynomial continuous, composition.""", 3)]),
  part("2c", "2(c)", 6, "cont", ["seqcont"], r"""Let $f(x)=x^2$ for $x\le1$ and $f(x)=ax+b$ for $x>1$. (i) For which $a,b$ is $f$ continuous at $1$? (ii) With $a=3$, $b=-2$, prove continuity at $1$ using sequences.""",
       r"""(i) Both pieces are continuous; $f(1)=1$ and $ax+b\to a+b$ as $x\to1^+$, so $f$ is continuous at $1$ iff $a+b=1$. (ii) Let $x_n\to1$. Then $x_n^2\to1$ and $3x_n-2\to1$, so for any $\varepsilon$ both $|x_n^2-1|$ and $|3x_n-2-1|$ are $<\varepsilon$ for $n$ large. Whichever formula applies to $x_n$, $|f(x_n)-1|<\varepsilon$ for large $n$, so $f(x_n)\to1=f(1)$.""",
       [(r"""(i) $a+b=1$.""", 3), (r"""(ii) Both pieces tend to $1$, so $f(x_n)\to1$.""", 3)]),
 ]),
])

CONT_B = T("t_cont_b", "cont", "B", "Continuity", [
 Q(1, [
  part("1a", "1(a)", 3, "cont", ["ivt", "state"], r"""State the Intermediate Value Theorem.""",
       r"""If $f:[a,b]\to\mathbb R$ is continuous and $y$ lies strictly between $f(a)$ and $f(b)$, then there is $c\in(a,b)$ with $f(c)=y$.""",
       [(r"""Correct statement.""", 3)]),
  part("1b", "1(b)", 5, "cont", ["ivt"], r"""Show that $p(x)=x^4-4x+1$ has a root in $(0,1)$ and another in $(1,2)$.""",
       r"""$p$ is a polynomial, so continuous. $p(0)=1>0$, $p(1)=-2<0$, $p(2)=9>0$. By the IVT on $[0,1]$ and on $[1,2]$ there are roots in $(0,1)$ and in $(1,2)$.""",
       [(r"""Continuity.""", 1), (r"""Values $p(0),p(1),p(2)$.""", 2), (r"""Two applications of the IVT.""", 2)]),
  part("1c", "1(c)", 6, "cont", ["ivt", "bounds"], r"""Let $f:[a,b]\to\mathbb R$ be continuous. Prove that $f([a,b])$ is an interval: if $y_1<y<y_2$ with $y_1,y_2\in f([a,b])$, then $y\in f([a,b])$.""",
       r"""Write $y_1=f(x_1)$, $y_2=f(x_2)$; $x_1\ne x_2$. Apply the IVT to $f$ on the closed interval with endpoints $x_1$ and $x_2$: $y$ lies strictly between the values at the ends, so $y=f(c)$ for some $c$ between $x_1$ and $x_2$, hence in $[a,b]$.""",
       [(r"""Preimages $x_1,x_2$.""", 2), (r"""IVT on the interval between them.""", 3), (r"""Conclusion.""", 1)]),
  part("1d", "1(d)", 6, "cont", ["ivt", "contra"], r"""Let $f:\mathbb R\to\mathbb R$ be continuous with $f(f(x))=x$ for all $x$. Prove that $f$ has a fixed point.""",
       r"""Let $g(x)=f(x)-x$, continuous. If $g$ has no zero then, by the IVT, $g$ has constant sign. If $g>0$ everywhere then $f(x)>x$ for all $x$, so $x=f(f(x))>f(x)>x$: impossible. Similarly $g<0$ is impossible. So $g(c)=0$ for some $c$.""",
       [(r"""$g=f-\mathrm{id}$ continuous.""", 1), (r"""No zero implies constant sign (IVT).""", 2), (r"""Contradiction from $f(f(x))=x$.""", 3)]),
 ]),
 Q(2, [
  part("2a", "2(a)", 3, "cont", ["evt", "state"], r"""State the Extreme Value Theorem.""",
       r"""A continuous $f:[a,b]\to\mathbb R$ is bounded and attains its supremum and infimum.""",
       [(r"""Correct statement.""", 3)]),
  part("2b", "2(b)", 6, "cont", ["evt", "algcont"], r"""Show that $f(x)=x+\frac4x$ attains a maximum and a minimum on $[1,4]$, and find them without using derivatives.""",
       r"""$f$ is continuous on $[1,4]$ (the denominator is non-zero), so the EVT applies. $f(x)-4=\frac{(x-2)^2}x\ge0$, with equality at $x=2$: the minimum is $4$. $5-f(x)=\frac{5x-x^2-4}x=\frac{(x-1)(4-x)}x\ge0$ on $[1,4]$, with equality at $x=1,4$: the maximum is $5$.""",
       [(r"""Continuity and the EVT.""", 2), (r"""Minimum $4$ at $x=2$ via a square.""", 2), (r"""Maximum $5$ at the endpoints.""", 2)]),
  part("2c", "2(c)", 5, "cont", ["evt"], r"""Give, with justification: (i) a continuous unbounded function on $(0,1)$; (ii) a bounded continuous function on $(0,1)$ that does not attain its supremum; (iii) a function on $[0,1]$ that is not bounded.""",
       r"""(i) $\frac1x$. (ii) $x$: its supremum $1$ is not attained on $(0,1)$. (iii) $f(x)=\frac1x$ for $x>0$, $f(0)=0$: unbounded (necessarily discontinuous, by the EVT).""",
       [(r"""(i)""", 1), (r"""(ii) with reason.""", 2), (r"""(iii) with reason.""", 2)]),
  part("2d", "2(d)", 6, "cont", ["inverse", "ivt"], r"""Let $f:[0,2]\to\mathbb R$, $f(x)=x^3+x$. Prove that $f$ is a bijection onto $[0,10]$ with continuous inverse.""",
       r"""$f$ is a polynomial, so continuous, and strictly increasing (sum of strictly increasing functions on $[0,2]$). $f(0)=0$ and $f(2)=10$. By the IVT every value in $[0,10]$ is attained, and by strict monotonicity only once, so $f:[0,2]\to[0,10]$ is a bijection. By the Inverse Function Theorem $f^{-1}$ is continuous.""",
       [(r"""Continuous and strictly increasing.""", 2), (r"""Onto $[0,10]$ by the IVT; injective.""", 2), (r"""Inverse continuous (Inverse Function Theorem).""", 2)]),
 ]),
])

PAPERS = [PRE_A, PRE_B, REALS_A, REALS_B, SEQ_A, SEQ_B, SER_A, SER_B, CONT_A, CONT_B]
