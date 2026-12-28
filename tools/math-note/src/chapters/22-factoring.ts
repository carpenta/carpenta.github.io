import type { Chapter } from '../types';

// Written for Math Note. Area diagrams for products, the sum-and-product search and factoring by substitution adapted from
// IM 9–12 Math, Algebra 1, Units 6 and 7. Further study: OpenStax Elementary Algebra 2e 6.3–6.4, 7.1–7.4.
export const chapter: Chapter = {
  id: 'factoring',
  bigIdea: [
    'Multiplying polynomials and factoring them are one picture read two ways: the sides of a rectangle and its area.',
    '다항식의 곱셈과 인수분해는 직사각형의 두 변과 넓이라는 하나의 그림을 두 방향으로 읽는 것이다.',
  ],
  sections: [
    {
      title: ['Expanding: every term times every term', '전개: 모든 항끼리 곱하기'],
      blocks: [
        { kind: 'p', s: [
          ['To **expand** a product of polynomials is to multiply it out and write it as a sum of terms.', '다항식의 곱을 하나의 다항식으로 풀어 나타내는 것을 **전개**한다고 한다.'],
        ] },
        { kind: 'figure', w: 260, h: 172, caption: ['A rectangle with sides $a + b$ and $c + d$ has area $(a + b)(c + d)$, and its four parts add up to $ac + ad + bc + bd$.', '가로가 $a + b$, 세로가 $c + d$인 직사각형의 넓이는 $(a + b)(c + d)$이고, 네 조각의 넓이를 더하면 $ac + ad + bc + bd$이다.'], svg: `
          <rect class="ln none" x="40" y="30" width="200" height="130"/>
          <line class="ln" x1="160" y1="30" x2="160" y2="160"/>
          <line class="ln" x1="40" y1="110" x2="240" y2="110"/>
          <text class="it" x="100" y="22" text-anchor="middle">a</text>
          <text class="it" x="200" y="22" text-anchor="middle">b</text>
          <text class="it" x="28" y="74" text-anchor="middle">c</text>
          <text class="it" x="28" y="139" text-anchor="middle">d</text>
          <text class="it" x="100" y="74" text-anchor="middle">ac</text>
          <text class="it" x="200" y="74" text-anchor="middle">bc</text>
          <text class="it" x="100" y="139" text-anchor="middle">ad</text>
          <text class="it" x="200" y="139" text-anchor="middle">bd</text>` },
        { kind: 'why', s: [
          ['The distributive law first treats $(c + d)$ as one block: $(a + b)(c + d) = a(c + d) + b(c + d)$.', '분배법칙에 따라 먼저 $(c + d)$를 한 덩어리로 보면 $(a + b)(c + d) = a(c + d) + b(c + d)$이다.'],
          ['Using it again gives $ac + ad + bc + bd$: each term of one polynomial meets each term of the other once, just like the four parts of the rectangle.', '분배법칙을 한 번 더 쓰면 $ac + ad + bc + bd$가 되어, 직사각형의 네 조각처럼 한 다항식의 각 항이 다른 다항식의 각 항과 꼭 한 번씩 곱해진다.'],
        ] },
        { kind: 'example', q: ['Expand $(2x + 3)(x - 4)$.', '$(2x + 3)(x - 4)$를 전개하여라.'], steps: [
          ['$(2x + 3)(x - 4) = 2x^2 - 8x + 3x - 12$.', '$(2x + 3)(x - 4) = 2x^2 - 8x + 3x - 12$.'],
          ['Collecting the like terms $-8x$ and $3x$ gives $2x^2 - 5x - 12$.', '동류항 $-8x$와 $3x$를 정리하면 $2x^2 - 5x - 12$이다.'],
        ] },
      ],
    },
    {
      title: ['The multiplication formulas, and where they come from', '곱셈 공식과 그 까닭'],
      blocks: [
        { kind: 'p', s: [
          ['Some products come up so often that it pays to know their results as **multiplication formulas**.', '자주 나오는 곱은 그 결과를 **곱셈 공식**으로 알아 두면 편리하다.'],
        ] },
        { kind: 'math', lines: [
          '(a + b)^2 = a^2 + 2ab + b^2',
          '(a - b)^2 = a^2 - 2ab + b^2',
          '(a + b)(a - b) = a^2 - b^2',
          '(x + a)(x + b) = x^2 + (a + b)x + ab',
          '(ax + b)(cx + d) = acx^2 + (ad + bc)x + bd',
        ] },
        { kind: 'figure', w: 220, h: 200, caption: ['A square with side $a + b$ splits into $a^2$, $b^2$ and two rectangles of area $ab$.', '한 변의 길이가 $a + b$인 정사각형은 $a^2$, $b^2$과 넓이가 $ab$인 직사각형 두 개로 나뉜다.'], svg: `
          <rect class="fill" x="140" y="30" width="60" height="100"/>
          <rect class="fill" x="40" y="130" width="100" height="60"/>
          <rect class="ln none" x="40" y="30" width="160" height="160"/>
          <line class="ln" x1="140" y1="30" x2="140" y2="190"/>
          <line class="ln" x1="40" y1="130" x2="200" y2="130"/>
          <text class="it" x="90" y="22" text-anchor="middle">a</text>
          <text class="it" x="170" y="22" text-anchor="middle">b</text>
          <text class="it" x="28" y="84" text-anchor="middle">a</text>
          <text class="it" x="28" y="164" text-anchor="middle">b</text>
          <text class="it" x="88" y="84" text-anchor="middle">a</text>
          <text class="sm" x="93" y="77">2</text>
          <text class="it" x="170" y="84" text-anchor="middle">ab</text>
          <text class="it" x="90" y="164" text-anchor="middle">ab</text>
          <text class="it" x="168" y="164" text-anchor="middle">b</text>
          <text class="sm" x="173" y="157">2</text>` },
        { kind: 'why', s: [
          ['Why is there a middle term $2ab$?', '가운데 항 $2ab$는 왜 생길까?'],
          ['$(a + b)^2$ is $(a + b)(a + b)$, so $a$ meets $b$ twice, once as $a × b$ and once as $b × a$.', '$(a + b)^2$은 $(a + b)(a + b)$이므로 $a$와 $b$는 $a × b$로 한 번, $b × a$로 한 번, 모두 두 번 곱해진다.'],
          ['In the picture these are the two shaded rectangles, which $a^2 + b^2$ alone leaves out.', '그림에서 이것은 색칠한 두 직사각형이고, $a^2 + b^2$만으로는 이 부분이 빠진다.'],
          ['So $(a + b)^2 ≠ a^2 + b^2$: for example, $(2 + 3)^2 = 25$, but $2^2 + 3^2 = 13$.', '그래서 $(a + b)^2 ≠ a^2 + b^2$인데, 예를 들어 $(2 + 3)^2 = 25$이지만 $2^2 + 3^2 = 13$이다.'],
        ] },
        { kind: 'why', s: [
          ['Think of $(a - b)^2$ as $(a + (-b))^2$: the middle term is $2 × a × (-b) = -2ab$, and the last is $(-b)^2 = b^2$.', '$(a - b)^2$을 $(a + (-b))^2$으로 생각하면 가운데 항은 $2 × a × (-b) = -2ab$이고, 마지막 항은 $(-b)^2 = b^2$이다.'],
          ['In $(a + b)(a - b) = a^2 - ab + ab - b^2$, the two middle terms cancel, leaving $a^2 - b^2$.', '$(a + b)(a - b) = a^2 - ab + ab - b^2$에서 가운데 두 항이 없어져 $a^2 - b^2$만 남는다.'],
          ['In $(x + a)(x + b)$, $x$ meets $a$ and $b$ to give $(a + b)x$, and the two numbers meet each other to give $ab$.', '$(x + a)(x + b)$에서는 $x$가 $a$, $b$와 각각 곱해져 $(a + b)x$가 되고, 두 수끼리 곱해져 $ab$가 된다.'],
        ] },
        { kind: 'example', q: ['Expand $(3x - 2y)^2$, $(x + 5)(x - 3)$ and $(2x + 1)(3x - 4)$.', '$(3x - 2y)^2$, $(x + 5)(x - 3)$, $(2x + 1)(3x - 4)$를 각각 전개하여라.'], steps: [
          ['$(3x - 2y)^2 = (3x)^2 - 2 × 3x × 2y + (2y)^2 = 9x^2 - 12xy + 4y^2$.', '$(3x - 2y)^2 = (3x)^2 - 2 × 3x × 2y + (2y)^2 = 9x^2 - 12xy + 4y^2$.'],
          ['$(x + 5)(x - 3) = x^2 + (5 - 3)x + 5 × (-3) = x^2 + 2x - 15$.', '$(x + 5)(x - 3) = x^2 + (5 - 3)x + 5 × (-3) = x^2 + 2x - 15$.'],
          ['$(2x + 1)(3x - 4) = 6x^2 + (-8 + 3)x - 4 = 6x^2 - 5x - 4$.', '$(2x + 1)(3x - 4) = 6x^2 + (-8 + 3)x - 4 = 6x^2 - 5x - 4$.'],
        ] },
      ],
    },
    {
      title: ['Mental arithmetic with the formulas', '곱셈 공식을 이용한 수의 계산'],
      blocks: [
        { kind: 'p', s: [
          ['The formulas also make some products of numbers easy to work out in your head.', '곱셈 공식을 이용하면 수의 곱셈도 머릿속으로 쉽게 계산할 수 있다.'],
        ] },
        { kind: 'example', q: ['Work out $102^2$, $49^2$ and $99 × 101$ without a calculator.', '계산기 없이 $102^2$, $49^2$, $99 × 101$을 계산하여라.'], steps: [
          ['$102^2 = (100 + 2)^2 = 10000 + 400 + 4 = 10404$.', '$102^2 = (100 + 2)^2 = 10000 + 400 + 4 = 10404$.'],
          ['$49^2 = (50 - 1)^2 = 2500 - 100 + 1 = 2401$.', '$49^2 = (50 - 1)^2 = 2500 - 100 + 1 = 2401$.'],
          ['$99 × 101 = (100 - 1)(100 + 1) = 10000 - 1 = 9999$.', '$99 × 101 = (100 - 1)(100 + 1) = 10000 - 1 = 9999$.'],
        ] },
        { kind: 'why', s: [
          ['Writing a number as a round number plus or minus a small one turns one hard product into a few easy ones.', '수를 계산하기 쉬운 수와 작은 수의 합이나 차로 나타내면, 어려운 곱셈 하나가 쉬운 곱셈 몇 개로 바뀐다.'],
          ['In $99 × 101$, the numbers are $1$ below and $1$ above $100$, so the formula for $(a + b)(a - b)$ fits exactly.', '$99 × 101$에서 두 수는 $100$보다 각각 $1$만큼 작고 크므로 $(a + b)(a - b)$의 공식이 꼭 들어맞는다.'],
        ] },
      ],
    },
    {
      title: ['Factoring: expanding backwards', '인수분해: 전개를 거꾸로'],
      blocks: [
        { kind: 'p', s: [
          ['When a polynomial is written as a product of two or more polynomials, each of them is a **factor** of it.', '하나의 다항식을 두 개 이상의 다항식의 곱으로 나타낼 때, 각각의 식을 처음 다항식의 **인수**라고 한다.'],
          ['Writing a polynomial as a product of its factors is called **factoring**.', '하나의 다항식을 두 개 이상의 인수의 곱으로 나타내는 것을 **인수분해**라고 한다.'],
          ['Factoring is expanding read backwards: $(x + 2)(x + 3)$ expands to $x^2 + 5x + 6$, so $x^2 + 5x + 6$ factors into $(x + 2)(x + 3)$.', '인수분해는 전개를 거꾸로 한 것으로, $(x + 2)(x + 3)$을 전개하면 $x^2 + 5x + 6$이므로 $x^2 + 5x + 6$을 인수분해하면 $(x + 2)(x + 3)$이다.'],
        ] },
        { kind: 'why', s: [
          ['Why factor at all?', '왜 인수분해를 할까?'],
          ['A product shows what a sum hides: $(x + 2)(x + 3)$ is $0$ only when $x = -2$ or $x = -3$, and Chapter 23 uses this to solve equations.', '곱의 꼴은 합의 꼴이 감추는 것을 보여 주는데, $(x + 2)(x + 3)$은 $x = -2$ 또는 $x = -3$일 때에만 $0$이 되며, 23단원에서는 이를 이용해 방정식을 푼다.'],
        ] },
        { kind: 'p', s: [
          ['Always take out a **common factor** of every term first, as in $3x^2y - 6xy = 3xy(x - 2)$, which is the distributive law read backwards.', '$3x^2y - 6xy = 3xy(x - 2)$처럼 먼저 모든 항에 공통으로 들어 있는 **공통인수**를 묶어 내는데, 이것은 분배법칙을 거꾸로 쓴 것이다.'],
          ['Reading the multiplication formulas backwards gives the formulas for factoring.', '곱셈 공식의 좌변과 우변을 바꾸면 인수분해 공식이 된다.'],
        ] },
        { kind: 'math', lines: ['a^2 + 2ab + b^2 = (a + b)^2', 'a^2 - 2ab + b^2 = (a - b)^2', 'a^2 - b^2 = (a + b)(a - b)'] },
        { kind: 'p', s: [
          ['The square of a polynomial, or a number times one, is called a **perfect square**, like $(x + 3)^2$ or $2(a - b)^2$.', '$(x + 3)^2$, $2(a - b)^2$처럼 다항식의 제곱으로 된 식 또는 이 식에 수를 곱한 식을 **완전제곱식**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['When is $x^2 + bx + c$ a perfect square?', '$x^2 + bx + c$는 언제 완전제곱식이 될까?'],
          ['It must be $(x + p)^2 = x^2 + 2px + p^2$, so $b = 2p$ and $c = p^2$.', '$(x + p)^2 = x^2 + 2px + p^2$의 꼴이어야 하므로 $b = 2p$, $c = p^2$이다.'],
          ['So $p$ is half of $b$, and $c$ must be the square of that half: $c = (\\frac{b}{2})^2$.', '따라서 $p$는 $b$의 절반이고, $c$는 그 절반의 제곱인 $(\\frac{b}{2})^2$이어야 한다.'],
        ] },
        { kind: 'example', q: ['Factor $4x^2 - 12x + 9$, $x^2 - 49$ and $2x^2 - 18$.', '$4x^2 - 12x + 9$, $x^2 - 49$, $2x^2 - 18$을 각각 인수분해하여라.'], steps: [
          ['$4x^2 = (2x)^2$, $9 = 3^2$ and $12x = 2 × 2x × 3$, so $4x^2 - 12x + 9 = (2x - 3)^2$.', '$4x^2 = (2x)^2$, $9 = 3^2$이고 $12x = 2 × 2x × 3$이므로 $4x^2 - 12x + 9 = (2x - 3)^2$이다.'],
          ['$x^2 - 49 = x^2 - 7^2 = (x + 7)(x - 7)$.', '$x^2 - 49 = x^2 - 7^2 = (x + 7)(x - 7)$.'],
          ['Take out the common factor $2$ first: $2x^2 - 18 = 2(x^2 - 9) = 2(x + 3)(x - 3)$.', '먼저 공통인수 $2$를 묶어 내면 $2x^2 - 18 = 2(x^2 - 9) = 2(x + 3)(x - 3)$이다.'],
        ] },
        { kind: 'check', q: ['For which number $k$ is $x^2 - 14x + k$ a perfect square?', '$x^2 - 14x + k$가 완전제곱식이 되도록 하는 수 $k$의 값을 구하여라.'], a: [
          ['Half of $-14$ is $-7$, so $k = (-7)^2 = 49$, and $x^2 - 14x + 49 = (x - 7)^2$.', '$-14$의 절반은 $-7$이므로 $k = (-7)^2 = 49$이고, $x^2 - 14x + 49 = (x - 7)^2$이다.'],
        ] },
      ],
    },
    {
      title: ['Factoring $x^2 + bx + c$ and $ax^2 + bx + c$', '$x^2 + bx + c$와 $ax^2 + bx + c$의 인수분해'],
      blocks: [
        { kind: 'p', s: [
          ['To factor $x^2 + 7x + 12$, we look for $(x + a)(x + b)$ with $a + b = 7$ and $ab = 12$.', '$x^2 + 7x + 12$를 인수분해하려면 $a + b = 7$, $ab = 12$인 $(x + a)(x + b)$를 찾으면 된다.'],
        ] },
        { kind: 'why', s: [
          ['Expanding $(x + a)(x + b)$ gives $x^2 + (a + b)x + ab$: the coefficient of $x$ is the sum of $a$ and $b$, and the constant term is their product.', '$(x + a)(x + b)$를 전개하면 $x^2 + (a + b)x + ab$이므로 $x$의 계수는 $a$와 $b$의 합이고, 상수항은 두 수의 곱이다.'],
          ['Their product and sum are both positive, so both numbers are positive, and only a few pairs of natural numbers have product $12$; so we start from the product.', '곱과 합이 모두 양수이므로 두 수는 모두 양수이고, 곱이 $12$인 자연수의 쌍은 몇 개뿐이므로 곱에서 시작한다.'],
          ['Of $1$ and $12$, $2$ and $6$, $3$ and $4$, only $3 + 4 = 7$, so $x^2 + 7x + 12 = (x + 3)(x + 4)$.', '$1$과 $12$, $2$와 $6$, $3$과 $4$ 중에서 합이 $7$인 것은 $3$과 $4$뿐이므로 $x^2 + 7x + 12 = (x + 3)(x + 4)$이다.'],
        ] },
        { kind: 'example', q: ['Factor $x^2 - 2x - 15$.', '$x^2 - 2x - 15$를 인수분해하여라.'], steps: [
          ['We need two numbers with product $-15$ and sum $-2$; the product is negative, so their signs differ.', '곱이 $-15$이고 합이 $-2$인 두 수를 찾는데, 곱이 음수이므로 두 수의 부호는 다르다.'],
          ['$3 × (-5) = -15$ and $3 + (-5) = -2$, so $x^2 - 2x - 15 = (x + 3)(x - 5)$.', '$3 × (-5) = -15$, $3 + (-5) = -2$이므로 $x^2 - 2x - 15 = (x + 3)(x - 5)$이다.'],
        ] },
        { kind: 'p', s: [
          ['When $x^2$ has a coefficient other than $1$, as in $2x^2 + 7x + 3$, the **cross method** helps us find the factors.', '$2x^2 + 7x + 3$처럼 $x^2$의 계수가 $1$이 아닐 때는 **십자 모양**을 이용하여 인수를 찾는다.'],
        ] },
        { kind: 'figure', w: 260, h: 120, caption: ['The cross for $2x^2 + 7x + 3$: the cross products $x$ and $6x$ add up to the middle term $7x$, so it is $(2x + 1)(x + 3)$.', '$2x^2 + 7x + 3$의 십자 모양: 엇갈려 곱한 $x$와 $6x$의 합이 가운데 항 $7x$가 되므로 $(2x + 1)(x + 3)$이다.'], svg: `
          <text class="lbl" x="52" y="36" text-anchor="end">2</text><text class="it" x="52" y="36">x</text>
          <text class="it" x="52" y="76">x</text>
          <text class="lbl" x="118" y="36" text-anchor="middle">1</text>
          <text class="lbl" x="118" y="76" text-anchor="middle">3</text>
          <line class="ln acc" x1="66" y1="32" x2="108" y2="68"/>
          <line class="ln acc" x1="66" y1="68" x2="108" y2="32"/>
          <text class="lbl" x="152" y="36" text-anchor="middle">→</text>
          <text class="lbl" x="152" y="76" text-anchor="middle">→</text>
          <text class="it" x="205" y="36">x</text>
          <text class="lbl" x="205" y="76" text-anchor="end">6</text><text class="it" x="205" y="76">x</text>
          <line class="ln" x1="180" y1="88" x2="232" y2="88"/>
          <text class="lbl" x="205" y="108" text-anchor="end">7</text><text class="it" x="205" y="108">x</text>` },
        { kind: 'why', s: [
          ['We are looking for $(ax + b)(cx + d)$, which expands to $acx^2 + (ad + bc)x + bd$.', '우리가 찾는 것은 $(ax + b)(cx + d)$이고, 이것을 전개하면 $acx^2 + (ad + bc)x + bd$이다.'],
          ['So the left column must multiply to the $x^2$ term, the right column to the constant term, and the two cross products must add up to the middle term.', '따라서 왼쪽 두 식의 곱은 $x^2$의 항, 오른쪽 두 수의 곱은 상수항이 되어야 하고, 엇갈려 곱한 두 곱의 합은 가운데 항이 되어야 한다.'],
          ['The cross is just a tidy way to try the choices one by one and check the middle term.', '십자 모양은 여러 경우를 하나씩 시도하며 가운데 항을 확인하는 깔끔한 방법일 뿐이다.'],
        ] },
        { kind: 'example', q: ['Factor $3x^2 - 10x + 8$.', '$3x^2 - 10x + 8$을 인수분해하여라.'], steps: [
          ['The constant term $8$ is positive and the middle term is negative, so try two negative numbers: $3x$ with $-4$, and $x$ with $-2$.', '상수항 $8$은 양수이고 가운데 항은 음수이므로, 두 음수를 써서 $3x$와 $-4$, $x$와 $-2$를 짝지어 본다.'],
          ['The cross products $3x × (-2) = -6x$ and $x × (-4) = -4x$ add up to $-10x$, the middle term.', '엇갈려 곱한 $3x × (-2) = -6x$와 $x × (-4) = -4x$의 합이 가운데 항 $-10x$가 된다.'],
          ['So $3x^2 - 10x + 8 = (3x - 4)(x - 2)$.', '따라서 $3x^2 - 10x + 8 = (3x - 4)(x - 2)$이다.'],
        ] },
        { kind: 'check', q: ['Factor $x^2 + x - 12$ and $2x^2 + 5x - 3$.', '$x^2 + x - 12$와 $2x^2 + 5x - 3$을 각각 인수분해하여라.'], a: [
          ['$4 × (-3) = -12$ and $4 + (-3) = 1$, so $x^2 + x - 12 = (x + 4)(x - 3)$.', '$4 × (-3) = -12$, $4 + (-3) = 1$이므로 $x^2 + x - 12 = (x + 4)(x - 3)$이다.'],
          ['With $2x$ and $-1$ on top and $x$ and $3$ below, the cross gives $6x - x = 5x$, so $2x^2 + 5x - 3 = (2x - 1)(x + 3)$.', '위에 $2x$와 $-1$, 아래에 $x$와 $3$을 놓으면 엇갈려 곱한 합이 $6x - x = 5x$이므로 $2x^2 + 5x - 3 = (2x - 1)(x + 3)$이다.'],
        ] },
      ],
    },
    {
      title: ['Harder factoring, and what factoring is good for', '복잡한 식의 인수분해와 활용'],
      blocks: [
        { kind: 'p', s: [
          ['When the same expression appears more than once, replace it with one letter first.', '같은 식이 여러 번 나오면 먼저 그 식을 한 문자로 바꾸어 놓는다.'],
        ] },
        { kind: 'example', q: ['Factor $(x + 1)^2 - 5(x + 1) + 6$.', '$(x + 1)^2 - 5(x + 1) + 6$을 인수분해하여라.'], steps: [
          ['Let $A = x + 1$; the expression becomes $A^2 - 5A + 6 = (A - 2)(A - 3)$.', '$x + 1 = A$로 놓으면 주어진 식은 $A^2 - 5A + 6 = (A - 2)(A - 3)$이다.'],
          ['Put $x + 1$ back in for $A$: $(x + 1 - 2)(x + 1 - 3) = (x - 1)(x - 2)$.', '$A$에 $x + 1$을 다시 대입하면 $(x + 1 - 2)(x + 1 - 3) = (x - 1)(x - 2)$이다.'],
        ] },
        { kind: 'why', s: [
          ['A letter can stand for any expression, so a factoring that holds for $A$ still holds when $A$ is $x + 1$.', '문자는 어떤 식이든 대신할 수 있으므로, $A$에 대해 성립하는 인수분해는 $A$가 $x + 1$일 때도 성립한다.'],
          ['The swap simply hides the messy inside, so that a pattern we know can show.', '바꾸어 놓으면 복잡한 속이 가려져서 익숙한 꼴이 드러난다.'],
        ] },
        { kind: 'p', s: [
          ['Sometimes grouping terms helps: $xy + x + y + 1 = x(y + 1) + (y + 1) = (x + 1)(y + 1)$.', '항을 적당히 묶으면 인수분해되기도 하는데, $xy + x + y + 1 = x(y + 1) + (y + 1) = (x + 1)(y + 1)$이다.'],
          ['Factoring also speeds up arithmetic: $51^2 - 49^2 = (51 + 49)(51 - 49) = 100 × 2 = 200$.', '인수분해를 이용하면 $51^2 - 49^2 = (51 + 49)(51 - 49) = 100 × 2 = 200$처럼 수의 계산도 빨라진다.'],
        ] },
        { kind: 'check', q: ['A rectangle has area $x^2 + 8x + 15$, and one side is $x + 3$; what is the other side?', '넓이가 $x^2 + 8x + 15$인 직사각형의 한 변의 길이가 $x + 3$일 때, 다른 한 변의 길이를 구하여라.'], a: [
          ['$x^2 + 8x + 15 = (x + 3)(x + 5)$, so the other side is $x + 5$.', '$x^2 + 8x + 15 = (x + 3)(x + 5)$이므로 다른 한 변의 길이는 $x + 5$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['expand', '전개'],
    ['multiplication formula', '곱셈 공식'],
    ['factor', '인수'],
    ['factoring', '인수분해'],
    ['common factor', '공통인수'],
    ['perfect square', '완전제곱식'],
    ['cross method', '십자 모양'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 9–12 Math, Algebra 1, Unit 6: Introduction to Quadratic Functions (area diagrams for products)', url: 'https://im.kendallhunt.com/HS/students/1/6/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 9–12 Math, Algebra 1, Unit 7: Quadratic Equations (factored form, perfect squares)', url: 'https://im.kendallhunt.com/HS/students/1/7/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 6.3 Multiply Polynomials', url: 'https://openstax.org/books/elementary-algebra-2e/pages/6-3-multiply-polynomials', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 6.4 Special Products', url: 'https://openstax.org/books/elementary-algebra-2e/pages/6-4-special-products', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 7.1 Greatest Common Factor and Factor by Grouping', url: 'https://openstax.org/books/elementary-algebra-2e/pages/7-1-greatest-common-factor-and-factor-by-grouping', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 7.2 Factor Trinomials of the Form x^2 + bx + c', url: 'https://openstax.org/books/elementary-algebra-2e/pages/7-2-factor-trinomials-of-the-form-x2-bx-c', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 7.3 Factor Trinomials of the Form ax^2 + bx + c', url: 'https://openstax.org/books/elementary-algebra-2e/pages/7-3-factor-trinomials-of-the-form-ax2-bx-c', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 7.4 Factor Special Products', url: 'https://openstax.org/books/elementary-algebra-2e/pages/7-4-factor-special-products', licence: 'CC BY-NC-SA 4.0' },
  ],
};
