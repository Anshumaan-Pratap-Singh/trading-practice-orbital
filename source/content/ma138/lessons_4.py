"""Lessons: The euclidean algorithm (Chapter 4 of the MA138 notes)."""
from base import *

LESSONS = [
lesson("gcd", "euclid", 1, "Section 4.1", "Greatest common divisors",
  r"""The divisor sets $D(n)$, the definition of $\gcd(a,b)$, computing it from prime factorisations, and the slow (subtract and swap) euclidean algorithm with its proof.""",
  "euclidrect", ["gcd"],
  r"""$\gcd(a,b)$ is the largest number dividing both $a$ and $b$. Factorising gives it at once for small numbers, but factoring large numbers is hard. The euclidean algorithm avoids factoring entirely: it only uses the fact that $\gcd(a,b)=\gcd(a-b,b)$.""",
  [
    sec("Divisors and the gcd",
      D("Notation 4.1", r"""For $n\in\mathbb N$: $D(n)=\{d\in\mathbb N\mid d\text{ divides }n\}$, the set of divisors of $n$.
It contains $1$, and it is finite when $n>0$."""),
      D("Definition 4.2", r"""For $a,b\in\mathbb N$:
$$\gcd(a,b)=\begin{cases}0&\text{if }a=b=0\\ \max D(a)\cap D(b)&\text{otherwise.}\end{cases}$$
For integers, $\gcd(a,b)=\gcd(|a|,|b|)$."""),
      D("Definition 4.4", r"""$a,b$ are **relatively prime** (coprime) if $\gcd(a,b)=1$."""),
      r"""Example: $D(100)=\{1,2,4,5,10,20,25,50,100\}$ and $D(36)=\{1,2,3,4,6,9,12,18,36\}$, so $D(100)\cap D(36)=\{1,2,4\}$ and $\gcd(100,36)=4$. Note $D(0)=\mathbb N$, which is why $\gcd(a,0)=a$ for $a>0$."""),
    sec("Using prime factorisations",
      TH("Theorem 4.3", r"""For non-zero $a,b\in\mathbb N$ with $a=\prod p_i^{\alpha_i}$ and $b=\prod p_i^{\beta_i}$ (same primes, exponents allowed to be $0$):
$$\gcd(a,b)=\prod p_i^{\min(\alpha_i,\beta_i)}.$$"""),
      r"""$100=2^2\cdot3^0\cdot5^2$ and $36=2^2\cdot3^2\cdot5^0$, so $\gcd(100,36)=2^2\cdot3^0\cdot5^0=4$. Distinct primes are coprime. Remark 4.5: no efficient factoring algorithm is known for ordinary computers, so this method is slow for big numbers.""",
      WHY(r"""- A common divisor $d$ can use each prime $p_i$ at most $\alpha_i$ times (to divide $a$) and at most $\beta_i$ times (to divide $b$).
- The largest choice takes exactly $\min(\alpha_i,\beta_i)$ copies of each $p_i$.""")),
    sec("The slow euclidean algorithm",
      TH("Lemma 4.6", r"""For $a,b\in\mathbb N$:
- $\gcd(a,0)=a$
- $\gcd(a,1)=1$
- $\gcd(a,b)=\gcd(b,a)$
- $\gcd(a,b)=\gcd(a+b,b)$"""),
      D("Algorithm 4.7", r"""Set $n=0$, $A_0=a$, $B_0=b$. While $B_n\ne0$:
- if $A_n\ge B_n$, **subtract**: $A_{n+1}=A_n-B_n$, $B_{n+1}=B_n$
- if $A_n<B_n$, **swap**: $A_{n+1}=B_n$, $B_{n+1}=A_n$
- add one to $n$
When $B_n=0$, set $N=n$ and return $A_N$."""),
      TH("Theorem 4.8", r"""Algorithm 4.7 terminates with $A_N=\gcd(a,b)$."""),
      PF("Proof", r"""- A subtraction gives $A_{n+1}+B_{n+1}=A_n<A_n+B_n$, and every swap except the last is followed by a subtraction; so the sum keeps falling and the algorithm halts (well-ordering).
- By Lemma 4.6(3),(4), each step keeps $\gcd(A_n,B_n)$ the same; by induction $\gcd(A_N,B_N)=\gcd(a,b)$.
- $B_N=0$, so $\gcd(A_N,0)=A_N$ (Lemma 4.6(1)). $\square$"""),
      WHY(r"""- $d$ divides $a$ and $b$ $\iff$ $d$ divides $a-b$ and $b$, so the **set** of common divisors never changes, only the numbers get smaller.
- When one number reaches $0$, the common divisors are just the divisors of the other number.""")),
  ],
  [
    ex("gcd by factorising", r"""Find $\gcd(84,90)$ from prime factorisations.""",
       r"""$84=2^2\cdot3\cdot7$ and $90=2\cdot3^2\cdot5$.""",
       r"""Take each prime to the smaller power: $2^1\cdot3^1\cdot5^0\cdot7^0=6$."""),
    ex("Run the slow algorithm", r"""Run Algorithm 4.7 on $a=21$, $b=6$.""",
       r"""$(21,6)\to(15,6)\to(9,6)\to(3,6)$ by three subtractions.""",
       r"""Swap: $(6,3)$; subtract twice: $(3,3)\to(0,3)$; swap: $(3,0)$.""",
       r"""$B=0$, so $\gcd(21,6)=3$."""),
    ex("Consecutive numbers are coprime", r"""Show $\gcd(n,n+1)=1$ for every $n\in\mathbb N$.""",
       r"""By Lemma 4.6(3),(4): $\gcd(n+1,n)=\gcd(1+n,n)=\gcd(1,n)$.""",
       r"""And $\gcd(1,n)=\gcd(n,1)=1$ by Lemma 4.6(2)."""),
  ],
  [r"""Taking $\max$ of $D(a)\cup D(b)$ instead of $D(a)\cap D(b)$.""",
   r"""Forgetting the special case $\gcd(0,0)=0$ in the definition (it is part of the 2-mark definition in April 2023 Q5(a) and April 2026 Q4(a)).""",
   r"""Taking the larger exponent in Theorem 4.3: the gcd uses $\min$ (the $\max$ would give the lcm)."""],
  [r"""Definitions of $\gcd$ come up every year (April 2023 Q5(a), April 2025 Q2(b), April 2026 Q4(a)): "if $m=n=0$ then $\gcd(m,n)=0$; otherwise the largest natural number $d$ with $d\mid m$ and $d\mid n$", or $\max D(m)\cap D(n)$.""",
   r"""April 2023 Q5(b): factor both numbers and read off the gcd "directly from the definition" (common prime factors only).""",
   r"""April 2025 Q4(d): if $1\le n<p$ with $p$ prime then $\gcd(n,p)=1$, since $D(p)=\{1,p\}$ and $p\notin D(n)$."""],
  [
    chk(r"""$\gcd(0,12)$ equals:""",
        [r"""$0$""", r"""$1$""", r"""$12$""", r"""undefined"""],
        2, r"""$D(0)=\mathbb N$, so $D(0)\cap D(12)=D(12)$ with maximum $12$."""),
    chk(r"""With $a=2^3\cdot5\cdot7^2$ and $b=2\cdot5^3\cdot11$, $\gcd(a,b)$ is:""",
        [r"""$10$""", r"""$2\cdot5^3$""", r"""$2^3\cdot5^3$""", r"""$1$"""],
        0, r"""$2^{\min(3,1)}\cdot5^{\min(1,3)}=10$; $7$ and $11$ are not common."""),
    chk(r"""Which step of the slow algorithm follows $(A,B)=(4,10)$?""",
        [r"""subtract to $(-6,10)$""", r"""swap to $(10,4)$""", r"""halt""", r"""subtract to $(4,6)$"""],
        1, r"""$A<B$, so swap."""),
  ]),

lesson("bezout", "euclid", 2, "Section 4.2", "The fast euclidean algorithm and Bézout's lemma",
  r"""Division with remainder, the fast euclidean algorithm as a table of quotients and remainders, and Bézout's lemma by running the algorithm backwards.""",
  "bezout", ["euclid", "bezout"],
  r"""Division with remainder does a whole run of subtractions in one step: $\gcd(a,b)=\gcd(b,r)$ where $a=qb+r$. Running those steps **backwards** writes $\gcd(a,b)$ as a combination of $a$ and $b$ with integer coefficients. That is Bézout's lemma, and it is how you find inverses mod $n$.""",
  [
    sec("Division with remainder",
      TH("Theorem 4.10", r"""$a,b\in\mathbb N$, $b>0$ $\Rightarrow$ there are unique $q,r\in\mathbb N$ with $r<b$ and $a=qb+r$."""),
      PF("Proof", r"""- Uniqueness: if $qb+r=q'b+r'$ with $r'\ge r$, then $b\mid r'-r$ and $0\le r'-r<b$, so $r'=r$ and $q=q'$.
- Existence: $R=\{r\in\mathbb N\mid r=a-qb\text{ for some }q\in\mathbb N\}$ contains $a$, so it has a least element $r=a-qb$ (well-ordering).
- If $r\ge b$ then $r-b=a-(q+1)b\in R$ is smaller. So $r<b$. $\square$"""),
      TH("Corollary 4.11", r"""With $a=qb+r$ as in Theorem 4.10: $\gcd(a,b)=\gcd(b,a-qb)=\gcd(b,r)$."""),
      ),
    sec("The fast euclidean algorithm",
      D("Algorithm 4.12", r"""Set $n=0$, $A_0=a$, $B_0=b$. While $B_n\ne0$:
- divide with remainder: $A_n=q_nB_n+r_n$
- **pivot forward**: $A_{n+1}=B_n$, $B_{n+1}=r_n$; add one to $n$
When $B_n=0$, set $N=n$ and return $A_N$."""),
      TH("Theorem 4.13", r"""Algorithm 4.12 terminates with $A_N=\gcd(a,b)$."""),
      r"""For $(100,36)$: $100=2\cdot36+28$, $36=1\cdot28+8$, $28=3\cdot8+4$, $8=2\cdot4+0$. So $\gcd(100,36)=4$, with quotients $q=(2,1,3,2)$ and $N=4$. Remark 4.14: since $A_{n+2}<\tfrac12A_n$, the algorithm needs at most about $2\log_2(a)+1$ steps; consecutive Fibonacci numbers are the slowest inputs.""",
      WHY(r"""- One division $a=qb+r$ is exactly $q$ subtractions of $b$ from $a$ in the slow algorithm, followed by a swap.
- So the fast algorithm visits the same pairs, skipping the intermediate ones, and halves the numbers every two steps.""")),
    sec("Bézout's lemma",
      TH("Theorem 4.15 (Bézout's lemma)", r"""For $a,b\in\mathbb N$ there are integers $c,d$ with $ad-bc=\gcd(a,b)$.
Equivalently (the form used in exams): there are $x,y\in\mathbb Z$ with $\gcd(a,b)=ax+by$."""),
      D("Algorithm 4.16 (backwards)", r"""Run Algorithm 4.12 to get $N$ and $q_0,\dots,q_{N-1}$. Set $C_N=0$, $D_N=(-1)^N$. For $n=N-1$ down to $0$, **pivot back**:
- $C_n=q_nC_{n+1}+D_{n+1}$
- $D_n=C_{n+1}$
Return $c=C_0$, $d=D_0$."""),
      r"""Induction backwards from $N$ shows $A_nD_n-B_nC_n=(-1)^n\gcd(a,b)$; at $n=0$ this is Bézout. For $(100,36)$ the backwards pass gives $(C,D)=(1,0),(3,1),(4,3),(11,4)$, so $100\cdot4-36\cdot11=4$ (Practice Exercise 4.1). By hand, **back-substitution** does the same job: start from the last non-zero remainder and substitute the earlier lines one at a time.""",
      WHY(r"""- Each line $r_n=A_n-q_nB_n$ writes a remainder in terms of the two numbers before it.
- Substituting from the bottom up keeps an expression "(integer)$\times$(earlier number) $+$ (integer)$\times$(earlier number)" until only $a$ and $b$ are left.
- The matrix form: $\begin{pmatrix}A_{n+1}&C_{n+1}\\B_{n+1}&D_{n+1}\end{pmatrix}=\begin{pmatrix}0&1\\1&-q_n\end{pmatrix}\begin{pmatrix}A_n&C_n\\B_n&D_n\end{pmatrix}$, and each pivot matrix has determinant $-1$.""")),
  ],
  [
    ex("Euclid and back-substitution", r"""Find $\gcd(252,198)$ with the euclidean algorithm, stating each quotient and remainder, and write it as $252x+198y$.""",
       r"""$252=1\cdot198+54$; $198=3\cdot54+36$; $54=1\cdot36+18$; $36=2\cdot18+0$. So $\gcd=18$.""",
       r"""$18=54-36=54-(198-3\cdot54)=4\cdot54-198$.""",
       r"""$=4(252-198)-198=4\cdot252-5\cdot198$. So $x=4$, $y=-5$ (check: $1008-990=18$)."""),
    ex("An inverse mod 25", r"""Find $x$ with $7x\equiv1\pmod{25}$.""",
       r"""$25=3\cdot7+4$; $7=1\cdot4+3$; $4=1\cdot3+1$.""",
       r"""$1=4-3=4-(7-4)=2\cdot4-7=2(25-3\cdot7)-7=2\cdot25-7\cdot7$.""",
       r"""So $7\cdot(-7)\equiv1\pmod{25}$, i.e. $x\equiv-7\equiv18\pmod{25}$. Check: $7\times18=126=5\cdot25+1$."""),
    ex("The backwards algorithm", r"""Use Algorithm 4.16 on $a=100$, $b=36$ (quotients $2,1,3,2$) to find $c,d$ with $100d-36c=4$.""",
       r"""$N=4$: $C_4=0$, $D_4=(-1)^4=1$.""",
       r"""$n=3$: $C_3=2\cdot0+1=1$, $D_3=0$. $n=2$: $C_2=3\cdot1+0=3$, $D_2=1$. $n=1$: $C_1=1\cdot3+1=4$, $D_1=3$. $n=0$: $C_0=2\cdot4+3=11$, $D_0=4$.""",
       r"""So $d=4$, $c=11$: $400-396=4$."""),
  ],
  [r"""Back-substituting into the wrong line, or simplifying numbers away: keep the earlier remainders as **symbols** (do not multiply $4\cdot54$ out) until the last line.""",
   r"""Not stating quotient and remainder at each step when the question asks for it: April 2025 Q4(a) and April 2026 Q4(b) give marks for exactly that.""",
   r"""Thinking the coefficients are unique: $(x,y)$ can be shifted by $(b/g,-a/g)$, so a different correct pair is still correct."""],
  [r"""Every recent paper has "use Euclid's algorithm to find $\gcd$, stating quotient and remainder at each step" (3–6 marks) followed by "find $x,y$ with $\gcd=ax+by$" (3–6 marks): April 2025 Q4(a),(b), April 2026 Q4(b),(d), April 2023 Q5(c),(d).""",
   r"""State Bézout's lemma (3 marks, April 2025 Q4(e), April 2026 Q4(c)): "given integers $m,n$ there exist integers $x,y$ with $\gcd(m,n)=mx+ny$".""",
   r"""Always check your final $x,y$ by multiplying out: it takes ten seconds and catches sign slips."""],
  [
    chk(r"""Dividing $a=47$ by $b=5$ with remainder gives:""",
        [r"""$q=9$, $r=2$""", r"""$q=9$, $r=-2$""", r"""$q=10$, $r=-3$""", r"""$q=8$, $r=7$"""],
        0, r"""$47=9\cdot5+2$ with $0\le2<5$."""),
    chk(r"""Corollary 4.11 says $\gcd(a,b)$ equals:""",
        [r"""$\gcd(q,r)$""", r"""$\gcd(b,r)$""", r"""$\gcd(a,r)$ only""", r"""$\gcd(a,q)$"""],
        1, r"""Replace $(a,b)$ by $(b,r)$."""),
    chk(r"""Which pair satisfies $\gcd(35,15)=35x+15y$?""",
        [r"""$x=1$, $y=-2$""", r"""$x=-1$, $y=2$""", r"""$x=2$, $y=-5$""", r"""$x=1$, $y=2$"""],
        0, r"""$\gcd=5$ and $35-30=5$. Option three gives $70-75=-5$."""),
  ]),
]
