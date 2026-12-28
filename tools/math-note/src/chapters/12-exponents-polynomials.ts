import type { Chapter } from '../types';

// Written for Math Note. Counting factors to find the laws of exponents (and 2^3 × 5^3 = 10^3) is adapted from
// IM 6–8 Math, Grade 8, Unit 7; the area picture of the distributive law from Grade 7, Unit 6 (both CC BY 4.0).
// Further study: OpenStax Elementary Algebra 2e 6.1–6.3.
export const chapter: Chapter = {
  id: 'exponents-polynomials',
  bigIdea: [
    'Every law of exponents comes from counting factors, and with these laws and the distributive law you can calculate with expressions as you do with numbers.',
    '지수법칙은 모두 곱해진 인수의 개수를 세는 데서 나오고, 이 법칙과 분배법칙을 쓰면 수를 계산하듯이 식을 계산할 수 있다.',
  ],
  sections: [
    {
      title: ['Multiplying powers', '거듭제곱의 곱셈'],
      blocks: [
        { kind: 'p', s: [
          ['A power counts factors: $a^3 = a × a × a$ has three factors of $a$.', '거듭제곱은 곱한 횟수를 센 것이다. $a^3 = a × a × a$에는 $a$가 세 번 곱해져 있다.'],
          ['So $a^3 × a^2$ is three $a$s followed by two more $a$s.', '따라서 $a^3 × a^2$은 $a$를 세 번 곱한 뒤에 두 번 더 곱한 것이다.'],
        ] },
        { kind: 'math', lines: ['a^3 × a^2 = (a × a × a) × (a × a) = a^5', '(a^3)^2 = a^3 × a^3 = (a × a × a) × (a × a × a) = a^6'] },
        { kind: 'why', s: [
          ['When you multiply powers of the same base, no factor is lost and none is added, so the exponents add up.', '밑이 같은 거듭제곱을 곱하면 인수가 없어지지도 새로 생기지도 않으므로 지수끼리 더해진다.'],
          ['In $(a^3)^2$ there are two groups of $a^3$, so there are $3 × 2 = 6$ factors of $a$.', '$(a^3)^2$에는 $a^3$이 두 묶음 있으므로 $a$가 $3 × 2 = 6$번 곱해져 있다.'],
          ['In general, $n$ groups of $m$ factors make $mn$ factors, so the exponents multiply.', '일반적으로 $m$개씩 $n$묶음이면 $mn$개이므로 지수끼리 곱해진다.'],
        ] },
        { kind: 'math', lines: ['a^m × a^n = a^{m+n}', '(a^m)^n = a^{mn}'] },
        { kind: 'p', s: [
          ['Here $m$ and $n$ are natural numbers, and these are the first two **laws of exponents**.', '여기서 $m$, $n$은 자연수이고, 이것이 처음 두 가지 **지수법칙**이다.'],
          ['Do not mix them up: $a^2 × a^3 = a^5$ but $(a^2)^3 = a^6$, and $a^2 + a^3$ cannot be combined at all.', '두 법칙을 헷갈리지 말자. $a^2 × a^3 = a^5$이지만 $(a^2)^3 = a^6$이고, $a^2 + a^3$은 아예 하나로 합칠 수 없다.'],
        ] },
        { kind: 'example', q: ['Simplify $x^4 × x × (x^2)^3$.', '$x^4 × x × (x^2)^3$을 간단히 하여라.'], steps: [
          ['$x$ is $x^1$, and $(x^2)^3 = x^{2 × 3} = x^6$.', '$x$는 $x^1$이고, $(x^2)^3 = x^{2 × 3} = x^6$이다.'],
          ['So $x^4 × x^1 × x^6 = x^{4 + 1 + 6} = x^{11}$.', '따라서 $x^4 × x^1 × x^6 = x^{4 + 1 + 6} = x^{11}$이다.'],
        ] },
        { kind: 'check', q: ['If $2^n × 2^3 = 2^{10}$, what is the natural number $n$?', '$2^n × 2^3 = 2^{10}$일 때, 자연수 $n$의 값을 구하여라.'], a: [
          ['$n + 3 = 10$, so $n = 7$.', '$n + 3 = 10$이므로 $n = 7$이다.'],
        ] },
      ],
    },
    {
      title: ['Dividing powers', '거듭제곱의 나눗셈'],
      blocks: [
        { kind: 'p', s: [
          ['Dividing powers works like cancelling a fraction: write both powers out and cancel the factors they share.', '거듭제곱의 나눗셈은 분수의 약분과 같다. 두 거듭제곱을 풀어 쓰고 공통인 인수를 약분하면 된다.'],
        ] },
        { kind: 'math', lines: ['a^5 ÷ a^2 = \\frac{a × a × a × a × a}{a × a} = a^3', 'a^3 ÷ a^3 = \\frac{a × a × a}{a × a × a} = 1', 'a^2 ÷ a^5 = \\frac{a × a}{a × a × a × a × a} = \\frac{1}{a^3}'] },
        { kind: 'why', s: [
          ['Each $a$ on the bottom cancels one $a$ on the top, as long as $a ≠ 0$.', '$a ≠ 0$이면 분모의 $a$ 하나가 분자의 $a$ 하나와 약분된다.'],
          ['In $a^m ÷ a^n$, if the top has more factors ($m > n$), then $m - n$ of them are left on top.', '$a^m ÷ a^n$에서 분자의 인수가 더 많으면($m > n$) 분자에 $a$가 $m - n$개 남는다.'],
          ['If both have the same number ($m = n$), everything cancels and $1$ is left.', '개수가 같으면($m = n$) 모두 약분되어 $1$이 남는다.'],
          ['If the bottom has more ($m < n$), then $n - m$ factors are left on the bottom, under a $1$.', '분모의 인수가 더 많으면($m < n$) 분모에 $a$가 $n - m$개 남고 분자에는 $1$이 남는다.'],
        ] },
        { kind: 'math', lines: ['a^m ÷ a^n = a^{m-n}  (m > n)', 'a^m ÷ a^n = 1  (m = n)', 'a^m ÷ a^n = \\frac{1}{a^{n-m}}  (m < n)'] },
        { kind: 'p', s: [
          ['A common slip is $a^6 ÷ a^2 = a^3$: the exponents subtract, they do not divide, so the answer is $a^4$.', '흔한 실수는 $a^6 ÷ a^2 = a^3$으로 하는 것이다. 지수는 나누는 것이 아니라 빼는 것이므로 답은 $a^4$이다.'],
        ] },
        { kind: 'example', q: ['Simplify $x^7 ÷ x^3$, $y^4 ÷ y^4$ and $a^2 ÷ a^6$.', '$x^7 ÷ x^3$, $y^4 ÷ y^4$, $a^2 ÷ a^6$을 간단히 하여라.'], steps: [
          ['The top has more factors in the first, so $x^7 ÷ x^3 = x^{7-3} = x^4$.', '첫째 식은 분자의 인수가 더 많으므로 $x^7 ÷ x^3 = x^{7-3} = x^4$이다.'],
          ['Next, $y^4 ÷ y^4 = 1$, and $a^2 ÷ a^6 = \\frac{1}{a^{6-2}} = \\frac{1}{a^4}$.', '다음으로 $y^4 ÷ y^4 = 1$이고, $a^2 ÷ a^6 = \\frac{1}{a^{6-2}} = \\frac{1}{a^4}$이다.'],
        ] },
        { kind: 'check', q: ['Simplify $a^9 ÷ a^3 ÷ a^2$.', '$a^9 ÷ a^3 ÷ a^2$을 간단히 하여라.'], a: [
          ['Divide from left to right: $a^9 ÷ a^3 = a^6$, then $a^6 ÷ a^2 = a^4$.', '앞에서부터 차례로 나눈다. $a^9 ÷ a^3 = a^6$이고 $a^6 ÷ a^2 = a^4$이다.'],
        ] },
      ],
    },
    {
      title: ['Powers of a product and of a quotient', '곱과 몫의 거듭제곱'],
      blocks: [
        { kind: 'p', s: [
          ['To find $(ab)^3$, write it as three factors of $ab$ and regroup them.', '$(ab)^3$을 구하려면 $ab$를 세 번 곱한 것으로 쓰고 다시 묶으면 된다.'],
        ] },
        { kind: 'math', lines: ['(ab)^3 = ab × ab × ab = (a × a × a) × (b × b × b) = a^3b^3', '(\\frac{a}{b})^3 = \\frac{a}{b} × \\frac{a}{b} × \\frac{a}{b} = \\frac{a × a × a}{b × b × b} = \\frac{a^3}{b^3}'] },
        { kind: 'why', s: [
          ['We may multiply in any order and group the factors any way we like, so the $a$s and the $b$s can be gathered separately.', '곱셈은 순서를 바꾸거나 묶는 방법을 바꾸어도 결과가 같으므로 $a$끼리, $b$끼리 따로 모을 수 있다.'],
          ['Each of the $n$ copies of $ab$ brings one $a$ and one $b$, so there are $n$ of each.', '$ab$를 $n$번 곱하면 $a$도 $n$번, $b$도 $n$번 곱해진다.'],
          ['Fractions multiply top with top and bottom with bottom, so the exponent goes to both.', '분수의 곱셈은 분자끼리, 분모끼리 곱하므로 지수가 분자와 분모에 모두 붙는다.'],
        ] },
        { kind: 'math', lines: ['(ab)^n = a^nb^n', '(\\frac{a}{b})^n = \\frac{a^n}{b^n}  (b ≠ 0)'] },
        { kind: 'p', s: [
          ['Read backwards, the law regroups too: $2^3 × 5^3 = (2 × 5)^3 = 10^3 = 1000$.', '거꾸로 읽어도 된다. $2^3 × 5^3 = (2 × 5)^3 = 10^3 = 1000$이다.'],
          ['Watch the signs: $(-2x)^3 = (-2)^3x^3 = -8x^3$, because three negative factors make a negative.', '부호에 주의하자. 음수를 세 번 곱하면 음수이므로 $(-2x)^3 = (-2)^3x^3 = -8x^3$이다.'],
        ] },
        { kind: 'example', q: ['Simplify $(3a^2b)^3$.', '$(3a^2b)^3$을 간단히 하여라.'], steps: [
          ['Raise every factor inside the brackets to the third power: $3^3 × (a^2)^3 × b^3$.', '괄호 안의 각 인수를 세제곱한다. $3^3 × (a^2)^3 × b^3$이다.'],
          ['This is $27a^6b^3$.', '이것은 $27a^6b^3$이다.'],
        ] },
        { kind: 'check', q: ['Simplify $(\\frac{x^2}{2y})^4$.', '$(\\frac{x^2}{2y})^4$을 간단히 하여라.'], a: [
          ['$\\frac{(x^2)^4}{(2y)^4} = \\frac{x^8}{16y^4}$.', '$\\frac{(x^2)^4}{(2y)^4} = \\frac{x^8}{16y^4}$.'],
        ] },
      ],
    },
    {
      title: ['Multiplying and dividing monomials', '단항식의 곱셈과 나눗셈'],
      blocks: [
        { kind: 'p', s: [
          ['A **monomial** is an expression made only by multiplying numbers and letters, like $3a^2b$ or $-5x$.', '$3a^2b$나 $-5x$처럼 수나 문자의 곱으로만 이루어진 식을 **단항식**이라고 한다.'],
          ['To multiply monomials, multiply the coefficients together and the letters together, using the laws of exponents.', '단항식끼리 곱할 때는 계수끼리, 문자끼리 곱하고, 문자의 곱에는 지수법칙을 쓴다.'],
        ] },
        { kind: 'why', s: [
          ['A monomial is just a product, so we may reorder its factors and put the numbers together and each letter together.', '단항식은 곱일 뿐이므로 인수의 순서를 바꾸어 수는 수끼리, 같은 문자는 같은 문자끼리 모을 수 있다.'],
          ['Dividing by a monomial is multiplying by its **reciprocal**, just as dividing by $2$ is multiplying by $\\frac{1}{2}$.', '$2$로 나누는 것이 $\\frac{1}{2}$을 곱하는 것과 같듯이, 단항식으로 나누는 것은 그 **역수**를 곱하는 것과 같다.'],
          ['So a division becomes a fraction, and shared factors cancel as they did for powers.', '그래서 나눗셈은 분수가 되고, 거듭제곱의 나눗셈에서처럼 공통인 인수가 약분된다.'],
        ] },
        { kind: 'math', lines: ['3a^2b × (-4ab^3) = 3 × (-4) × a^2 × a × b × b^3 = -12a^3b^4', '12x^3y^2 ÷ 4xy = \\frac{12x^3y^2}{4xy} = 3x^2y', '6a^2 ÷ \\frac{3}{4}a = 6a^2 × \\frac{4}{3a} = 8a'] },
        { kind: 'p', s: [
          ['When × and ÷ are mixed, work out any powers first, then turn each ÷ into × by the reciprocal.', '곱셈과 나눗셈이 섞여 있으면 거듭제곱을 먼저 계산하고, 나눗셈은 역수의 곱셈으로 바꾼다.'],
        ] },
        { kind: 'example', q: ['Simplify $8x^3 ÷ (-2x)^2 × 3x$.', '$8x^3 ÷ (-2x)^2 × 3x$를 간단히 하여라.'], steps: [
          ['First the power: $(-2x)^2 = 4x^2$.', '먼저 거듭제곱을 계산하면 $(-2x)^2 = 4x^2$이다.'],
          ['Then $8x^3 × \\frac{1}{4x^2} × 3x = \\frac{24x^4}{4x^2} = 6x^2$.', '그러면 $8x^3 × \\frac{1}{4x^2} × 3x = \\frac{24x^4}{4x^2} = 6x^2$이다.'],
        ] },
        { kind: 'check', q: ['Simplify $(-6a^3b^2) ÷ 3ab$.', '$(-6a^3b^2) ÷ 3ab$를 간단히 하여라.'], a: [
          ['$\\frac{-6a^3b^2}{3ab} = -2a^2b$.', '$\\frac{-6a^3b^2}{3ab} = -2a^2b$.'],
        ] },
      ],
    },
    {
      title: ['Adding and subtracting polynomials', '다항식의 덧셈과 뺄셈'],
      blocks: [
        { kind: 'p', s: [
          ['A **polynomial** is a monomial or a sum of monomials, like $2x^2 - 3x + 5$.', '$2x^2 - 3x + 5$처럼 하나 또는 둘 이상의 단항식의 합으로 이루어진 식을 **다항식**이라고 한다.'],
          ['A polynomial whose highest degree is $2$ is a **quadratic expression**, like $2x^2 - 3x + 5$ or $a^2 - 4$.', '$2x^2 - 3x + 5$나 $a^2 - 4$처럼 차수가 가장 큰 항의 차수가 $2$인 다항식을 **이차식**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Only like terms combine: $3x^2 + 2x^2$ is three $x^2$s and two more, but $x^2$ and $x$ are different things.', '동류항끼리만 계산할 수 있다. $3x^2 + 2x^2$은 $x^2$ 세 개에 두 개를 더한 것이지만, $x^2$과 $x$는 서로 다른 것이다.'],
          ['Picture $x^2$ as the area of a square and $x$ as its side: an area and a length do not add up to one term.', '$x^2$을 정사각형의 넓이, $x$를 그 한 변의 길이라고 생각해 보자. 넓이와 길이는 더해서 하나의 항이 되지 않는다.'],
          ['Subtracting a bracket subtracts every term inside it, so every sign inside changes: $-(x^2 - 3x) = -x^2 + 3x$.', '괄호를 빼는 것은 괄호 안의 모든 항을 빼는 것이므로 괄호 안의 부호가 모두 바뀐다. $-(x^2 - 3x) = -x^2 + 3x$이다.'],
        ] },
        { kind: 'example', q: ['Simplify $(3x^2 - 2x + 1) - (x^2 - 5x + 4)$.', '$(3x^2 - 2x + 1) - (x^2 - 5x + 4)$를 간단히 하여라.'], steps: [
          ['Remove the brackets, changing every sign in the second one: $3x^2 - 2x + 1 - x^2 + 5x - 4$.', '괄호를 풀면서 둘째 괄호 안의 부호를 모두 바꾼다. $3x^2 - 2x + 1 - x^2 + 5x - 4$이다.'],
          ['Group like terms: $(3 - 1)x^2 + (-2 + 5)x + (1 - 4) = 2x^2 + 3x - 3$.', '동류항끼리 모으면 $(3 - 1)x^2 + (-2 + 5)x + (1 - 4) = 2x^2 + 3x - 3$이다.'],
        ] },
        { kind: 'check', q: ['Simplify $x^2 - [3x - (2x^2 - x)]$.', '$x^2 - [3x - (2x^2 - x)]$를 간단히 하여라.'], a: [
          ['Clear the inner bracket first: $3x - (2x^2 - x) = -2x^2 + 4x$.', '안쪽 괄호부터 푼다. $3x - (2x^2 - x) = -2x^2 + 4x$이다.'],
          ['Then $x^2 - (-2x^2 + 4x) = 3x^2 - 4x$.', '그러면 $x^2 - (-2x^2 + 4x) = 3x^2 - 4x$이다.'],
        ] },
      ],
    },
    {
      title: ['Multiplying and dividing a polynomial by a monomial', '단항식과 다항식의 곱셈과 나눗셈'],
      blocks: [
        { kind: 'p', s: [
          ['To multiply a monomial and a polynomial, use the **distributive law**: multiply the monomial by every term of the polynomial.', '단항식과 다항식을 곱할 때는 **분배법칙**을 이용하여 단항식을 다항식의 각 항에 곱한다.'],
          ['Writing a product as a single polynomial this way is called **expansion**.', '이렇게 곱을 하나의 다항식으로 나타내는 것을 **전개**라고 한다.'],
        ] },
        { kind: 'figure', w: 300, h: 150, caption: ['The rectangle $2a$ by $3a + 4b$ splits into two parts, with areas $6a^2$ and $8ab$.', '세로 $2a$, 가로 $3a + 4b$인 직사각형은 넓이가 $6a^2$, $8ab$인 두 부분으로 나뉜다.'], svg: `
          <rect class="ln fill" x="50" y="30" width="120" height="80"/>
          <rect class="ln none" x="170" y="30" width="100" height="80"/>
          <text class="lbl it" x="110" y="22" text-anchor="middle">3a</text>
          <text class="lbl it" x="220" y="22" text-anchor="middle">4b</text>
          <text class="lbl it" x="42" y="75" text-anchor="end">2a</text>
          <text class="sm it" x="110" y="75" text-anchor="middle">2a × 3a</text>
          <text class="sm it" x="220" y="75" text-anchor="middle">2a × 4b</text>
          <line class="soft" x1="50" y1="122" x2="270" y2="122"/>
          <line class="soft" x1="50" y1="116" x2="50" y2="128"/>
          <line class="soft" x1="270" y1="116" x2="270" y2="128"/>
          <text class="sm it" x="160" y="140" text-anchor="middle">3a + 4b</text>` },
        { kind: 'why', s: [
          ['Think of $2a(3a + 4b)$ as the area of a rectangle $2a$ tall and $3a + 4b$ wide.', '$2a(3a + 4b)$를 세로가 $2a$, 가로가 $3a + 4b$인 직사각형의 넓이로 생각해 보자.'],
          ['Cut it into two rectangles: their areas are $2a × 3a = 6a^2$ and $2a × 4b = 8ab$.', '두 직사각형으로 나누면 넓이는 각각 $2a × 3a = 6a^2$, $2a × 4b = 8ab$이다.'],
          ['The whole area is the sum of the parts, so $2a(3a + 4b) = 6a^2 + 8ab$.', '전체 넓이는 두 부분의 넓이의 합이므로 $2a(3a + 4b) = 6a^2 + 8ab$이다.'],
        ] },
        { kind: 'example', q: ['Expand $-3x(2x - y + 4)$.', '$-3x(2x - y + 4)$를 전개하여라.'], steps: [
          ['Multiply $-3x$ by each term, signs included: $(-3x) × 2x + (-3x) × (-y) + (-3x) × 4$.', '$-3x$를 각 항에 부호까지 함께 곱한다. $(-3x) × 2x + (-3x) × (-y) + (-3x) × 4$이다.'],
          ['This gives $-6x^2 + 3xy - 12x$.', '그 결과는 $-6x^2 + 3xy - 12x$이다.'],
        ] },
        { kind: 'p', s: [
          ['To divide a polynomial by a monomial, divide every term by it, or multiply every term by its reciprocal.', '다항식을 단항식으로 나눌 때는 각 항을 그 단항식으로 나누거나, 각 항에 그 단항식의 역수를 곱한다.'],
          ['This works because a fraction splits over a sum, just as $\\frac{6 + 4}{2} = \\frac{6}{2} + \\frac{4}{2}$.', '$\\frac{6 + 4}{2} = \\frac{6}{2} + \\frac{4}{2}$인 것처럼 분자의 합을 나누는 것은 각 항을 나누어 더하는 것과 같기 때문이다.'],
        ] },
        { kind: 'math', lines: ['(6x^2y - 9xy^2) ÷ 3xy = \\frac{6x^2y}{3xy} - \\frac{9xy^2}{3xy} = 2x - 3y'] },
        { kind: 'check', q: ['Simplify $(8a^2 - 4ab) ÷ \\frac{2}{3}a$.', '$(8a^2 - 4ab) ÷ \\frac{2}{3}a$를 간단히 하여라.'], a: [
          ['Multiply by the reciprocal $\\frac{3}{2a}$: $8a^2 × \\frac{3}{2a} - 4ab × \\frac{3}{2a} = 12a - 6b$.', '역수 $\\frac{3}{2a}$을 곱하면 $8a^2 × \\frac{3}{2a} - 4ab × \\frac{3}{2a} = 12a - 6b$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['laws of exponents', '지수법칙'],
    ['monomial', '단항식'],
    ['reciprocal', '역수'],
    ['polynomial', '다항식'],
    ['quadratic expression', '이차식'],
    ['distributive law', '분배법칙'],
    ['expansion', '전개'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 7: Exponents and Scientific Notation', url: 'https://im.kendallhunt.com/MS/students/3/7/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 6: Expressions, Equations, and Inequalities', url: 'https://im.kendallhunt.com/MS/students/2/6/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 6.1 Add and Subtract Polynomials', url: 'https://openstax.org/books/elementary-algebra-2e/pages/6-1-add-and-subtract-polynomials', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 6.2 Use Multiplication Properties of Exponents', url: 'https://openstax.org/books/elementary-algebra-2e/pages/6-2-use-multiplication-properties-of-exponents', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 6.3 Multiply Polynomials', url: 'https://openstax.org/books/elementary-algebra-2e/pages/6-3-multiply-polynomials', licence: 'CC BY-NC-SA 4.0' },
  ],
};
