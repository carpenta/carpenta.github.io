import type { Chapter } from '../types';

// Written for Math Note. Square roots as side lengths of squares, irrational numbers and placing roots on the number line
// adapted from IM 6–8 Math, Grade 8, Unit 8. Further study: OpenStax Prealgebra 2e 5.7, 7.1; Elementary Algebra 2e 9.3–9.5.
export const chapter: Chapter = {
  id: 'square-roots',
  bigIdea: [
    'A square of area $2$ has a side that no fraction can name, so we need new numbers, the square roots, and rules for calculating with them.',
    '넓이가 $2$인 정사각형의 한 변의 길이는 어떤 분수로도 나타낼 수 없으므로, 제곱근이라는 새로운 수와 그 수를 계산하는 규칙이 필요하다.',
  ],
  sections: [
    {
      title: ['Square roots: undoing a square', '제곱근: 제곱을 거꾸로 하기'],
      blocks: [
        { kind: 'p', s: [
          ['A square of area $9$ has sides of length $3$, because $3^2 = 9$.', '넓이가 $9$인 정사각형의 한 변의 길이는 $3^2 = 9$이므로 $3$이다.'],
          ['A number $x$ with $x^2 = a$ is called a **square root** of $a$.', '어떤 수 $x$를 제곱하여 $a$가 될 때, 즉 $x^2 = a$일 때 $x$를 $a$의 **제곱근**이라고 한다.'],
          ['But $(-3)^2 = 9$ as well, so $9$ has two square roots, $3$ and $-3$.', '그런데 $(-3)^2 = 9$이기도 하므로 $9$의 제곱근은 $3$과 $-3$의 두 개이다.'],
        ] },
        { kind: 'why', s: [
          ['Two numbers like $3$ and $-3$ have the same square, because a negative times a negative is positive.', '$3$과 $-3$처럼 부호만 다른 두 수는 제곱한 값이 같은데, 음수와 음수의 곱은 양수이기 때문이다.'],
          ['So a positive number has two square roots: a **positive square root** and a **negative square root** with the same absolute value.', '그래서 양수의 제곱근은 절댓값이 같은 **양의 제곱근**과 **음의 제곱근**의 두 개이다.'],
          ['Only $0$ squares to $0$, and a square is never negative, so $0$ has one square root and a negative number has none.', '제곱하여 $0$이 되는 수는 $0$뿐이고 제곱한 값은 음수가 될 수 없으므로, $0$의 제곱근은 $0$ 하나이고 음수의 제곱근은 없다.'],
        ] },
        { kind: 'p', s: [
          ['Using the **root sign** $√$, we write the positive square root of $a$ as $\\sqrt{a}$ and the negative one as $-\\sqrt{a}$.', '**근호** $√$를 써서 $a$의 양의 제곱근은 $\\sqrt{a}$, 음의 제곱근은 $-\\sqrt{a}$로 나타낸다.'],
          ['We read $\\sqrt{a}$ as “root $a$”, and we write both roots at once as $±\\sqrt{a}$.', '$\\sqrt{a}$는 “제곱근 $a$” 또는 “루트 $a$”라고 읽고, 두 제곱근을 한꺼번에 $±\\sqrt{a}$로 나타낸다.'],
          ['So the square roots of $9$ are $±3$, but $\\sqrt{9}$ means only the positive one, $3$.', '따라서 $9$의 제곱근은 $±3$이지만, 제곱근 $9$, 즉 $\\sqrt{9}$는 양의 제곱근 $3$만을 뜻한다.'],
        ] },
        { kind: 'math', lines: ['x^2 = a (a > 0) → x = ±\\sqrt{a}', '\\sqrt{0} = 0'] },
        { kind: 'example', q: ['Find the square roots of $25$, of $\\frac{4}{9}$ and of $7$.', '$25$, $\\frac{4}{9}$, $7$의 제곱근을 각각 구하여라.'], steps: [
          ['$5^2 = 25$ and $(-5)^2 = 25$, so the square roots of $25$ are $±5$.', '$5^2 = 25$, $(-5)^2 = 25$이므로 $25$의 제곱근은 $±5$이다.'],
          ['$(\\frac{2}{3})^2 = \\frac{4}{9}$, so the square roots of $\\frac{4}{9}$ are $±\\frac{2}{3}$.', '$(\\frac{2}{3})^2 = \\frac{4}{9}$이므로 $\\frac{4}{9}$의 제곱근은 $±\\frac{2}{3}$이다.'],
          ['No whole number or fraction squares to $7$, so we use the root sign: the square roots of $7$ are $±\\sqrt{7}$.', '제곱하여 $7$이 되는 정수나 분수가 없으므로, 근호를 사용하여 나타내면 $7$의 제곱근은 $±\\sqrt{7}$이다.'],
        ] },
        { kind: 'check', q: ['What is the difference between “the square roots of $16$” and $\\sqrt{16}$?', '“$16$의 제곱근”과 $\\sqrt{16}$은 어떻게 다를까?'], a: [
          ['The square roots of $16$ are $4$ and $-4$, but $\\sqrt{16}$ is only the positive one, $4$.', '$16$의 제곱근은 $4$와 $-4$이지만, $\\sqrt{16}$은 양의 제곱근 $4$뿐이다.'],
        ] },
      ],
    },
    {
      title: ['Properties of square roots, and which is bigger', '제곱근의 성질과 대소 관계'],
      blocks: [
        { kind: 'p', s: [
          ['By its meaning $(\\sqrt{a})^2 = a$, and going the other way, $\\sqrt{3^2} = 3$ and $\\sqrt{(-3)^2} = \\sqrt{9} = 3$ as well.', '제곱근의 뜻에 따라 $(\\sqrt{a})^2 = a$이고, 거꾸로 $\\sqrt{3^2} = 3$, $\\sqrt{(-3)^2} = \\sqrt{9} = 3$이기도 하다.'],
        ] },
        { kind: 'why', s: [
          ['Why is $\\sqrt{(-3)^2}$ equal to $3$ and not $-3$?', '왜 $\\sqrt{(-3)^2}$은 $-3$이 아니라 $3$일까?'],
          ['Squaring throws the sign away, and the root sign always gives back the positive root.', '제곱하면 부호가 사라지고, 근호는 언제나 양의 제곱근을 돌려준다.'],
          ['So $\\sqrt{a^2}$ is $a$ when $a ≥ 0$ and $-a$ when $a < 0$: in both cases it is the absolute value $|a|$.', '그래서 $\\sqrt{a^2}$은 $a ≥ 0$이면 $a$, $a < 0$이면 $-a$이고, 두 경우 모두 절댓값 $|a|$와 같다.'],
        ] },
        { kind: 'math', lines: ['(\\sqrt{a})^2 = a, (-\\sqrt{a})^2 = a (a > 0)', '\\sqrt{a^2} = a (a ≥ 0), \\sqrt{a^2} = -a (a < 0)'] },
        { kind: 'figure', w: 270, h: 132, caption: ['Squares of area $2$, $5$ and $9$: the bigger the area, the longer the side.', '넓이가 $2$, $5$, $9$인 정사각형: 넓이가 클수록 한 변의 길이도 길다.'], svg: `
          <rect class="fill" x="15" y="62.57" width="42.43" height="42.43"/>
          <rect class="ln none" x="15" y="62.57" width="42.43" height="42.43"/>
          <rect class="fill" x="77" y="37.92" width="67.08" height="67.08"/>
          <rect class="ln none" x="77" y="37.92" width="67.08" height="67.08"/>
          <rect class="fill" x="164" y="15" width="90" height="90"/>
          <rect class="ln none" x="164" y="15" width="90" height="90"/>
          <text class="sm" x="36.2" y="88" text-anchor="middle">2</text>
          <text class="sm" x="110.5" y="75.5" text-anchor="middle">5</text>
          <text class="sm" x="209" y="64" text-anchor="middle">9</text>
          <text class="lbl" x="36.2" y="122" text-anchor="middle">√2</text>
          <text class="lbl" x="110.5" y="122" text-anchor="middle">√5</text>
          <text class="lbl" x="209" y="122" text-anchor="middle">3</text>` },
        { kind: 'why', s: [
          ['Think of $\\sqrt{a}$ as the side of a square of area $a$: a bigger square has longer sides, and longer sides make a bigger square.', '$\\sqrt{a}$를 넓이가 $a$인 정사각형의 한 변의 길이로 생각하면, 넓이가 큰 정사각형일수록 변이 길고 변이 길수록 넓이도 크다.'],
          ['So for positive numbers $a$ and $b$, $a < b$ means $\\sqrt{a} < \\sqrt{b}$, and $\\sqrt{2} < \\sqrt{5}$.', '따라서 양수 $a$, $b$에 대하여 $a < b$이면 $\\sqrt{a} < \\sqrt{b}$이고, $\\sqrt{2} < \\sqrt{5}$이다.'],
          ['To compare a root with a whole number, write the number as a root: $3 = \\sqrt{9}$, so $\\sqrt{5} < 3$.', '제곱근과 자연수를 비교할 때는 자연수를 근호를 써서 나타내면 되는데, $3 = \\sqrt{9}$이므로 $\\sqrt{5} < 3$이다.'],
        ] },
        { kind: 'check', q: ['Put $3$, $\\sqrt{8}$ and $\\sqrt{10}$ in order from smallest to largest.', '$3$, $\\sqrt{8}$, $\\sqrt{10}$을 작은 것부터 차례대로 나열하여라.'], a: [
          ['$3 = \\sqrt{9}$ and $8 < 9 < 10$, so $\\sqrt{8} < 3 < \\sqrt{10}$.', '$3 = \\sqrt{9}$이고 $8 < 9 < 10$이므로 $\\sqrt{8} < 3 < \\sqrt{10}$이다.'],
        ] },
        { kind: 'check', q: ['Simplify $\\sqrt{(x - 5)^2}$ when $x < 5$.', '$x < 5$일 때 $\\sqrt{(x - 5)^2}$을 간단히 하여라.'], a: [
          ['Since $x < 5$, the number $x - 5$ is negative, so $\\sqrt{(x - 5)^2} = -(x - 5) = 5 - x$.', '$x < 5$이면 $x - 5$는 음수이므로 $\\sqrt{(x - 5)^2} = -(x - 5) = 5 - x$이다.'],
        ] },
      ],
    },
    {
      title: ['Irrational numbers and real numbers', '무리수와 실수'],
      blocks: [
        { kind: 'p', s: [
          ['Working out $\\sqrt{2}$ digit by digit gives $1.41421356…$, and the digits never end and never repeat.', '$\\sqrt{2}$를 소수로 한 자리씩 구해 보면 $1.41421356…$이 되고, 숫자는 끝나지도 되풀이되지도 않는다.'],
          ['In Chapter 11 we saw that every rational number is a decimal that ends or repeats.', '11단원에서 모든 유리수는 유한소수나 순환소수로 나타내어진다는 것을 보았다.'],
          ['A number that is not rational is called an **irrational number**, and as a decimal it goes on forever without repeating.', '유리수가 아닌 수를 **무리수**라고 하며, 무리수는 순환소수가 아닌 무한소수로 나타내어진다.'],
        ] },
        { kind: 'why', s: [
          ['Why is $\\sqrt{2}$ not a fraction?', '$\\sqrt{2}$는 왜 분수가 아닐까?'],
          ['Suppose $\\sqrt{2} = \\frac{m}{n}$ for whole numbers $m$ and $n$; squaring both sides gives $m^2 = 2n^2$.', '자연수 $m$, $n$에 대하여 $\\sqrt{2} = \\frac{m}{n}$이라고 하면, 양변을 제곱하여 정리한 식은 $m^2 = 2n^2$이다.'],
          ['Each prime factor of $m$ is used twice in $m × m$, so $m^2$ has an even number of $2$s in its prime factorization.', '$m × m$에는 $m$의 소인수가 두 번씩 들어가므로, $m^2$을 소인수분해하면 $2$가 짝수 개 나온다.'],
          ['But $2n^2$ has an odd number of $2$s: the even number from $n^2$, plus one more.', '하지만 $2n^2$에는 $n^2$에 있는 짝수 개의 $2$에 하나가 더해져 $2$가 홀수 개 있다.'],
          ['Chapter 1 showed that a number has only one prime factorization, so $m^2 = 2n^2$ is impossible, and $\\sqrt{2}$ is irrational.', '1단원에서 보았듯이 소인수분해는 한 가지뿐이므로 $m^2 = 2n^2$은 있을 수 없고, $\\sqrt{2}$는 무리수이다.'],
          ['The same counting shows that the square root of a whole number that is not the square of a whole number, like $\\sqrt{3}$ or $\\sqrt{12}$, is irrational.', '같은 방법으로 세어 보면 $\\sqrt{3}$, $\\sqrt{12}$처럼 자연수의 제곱이 아닌 자연수의 제곱근은 무리수임을 알 수 있다.'],
        ] },
        { kind: 'p', s: [
          ['The rational numbers and the irrational numbers together make up the **real numbers**, and each of them has a place on the number line.', '유리수와 무리수를 통틀어 **실수**라고 하며, 실수는 모두 수직선 위에 자리를 가진다.'],
        ] },
        { kind: 'figure', w: 260, h: 132, caption: ['The diagonal of a square with sides of $1$ is $\\sqrt{2}$ long; swing it down onto the line to mark $\\sqrt{2}$.', '한 변의 길이가 $1$인 정사각형의 대각선의 길이는 $\\sqrt{2}$이고, 이것을 수직선 위로 돌려 내리면 $\\sqrt{2}$에 대응하는 점이 된다.'], svg: `
          <rect class="fill" x="40" y="20" width="80" height="80"/>
          <rect class="ln none" x="40" y="20" width="80" height="80"/>
          <line class="ln" x1="10" y1="100" x2="250" y2="100"/>
          <line class="ln" x1="40" y1="95" x2="40" y2="105"/>
          <line class="ln" x1="120" y1="95" x2="120" y2="105"/>
          <line class="ln" x1="200" y1="95" x2="200" y2="105"/>
          <line class="ln acc" x1="40" y1="100" x2="120" y2="20"/>
          <path class="acc dash none" d="M 120 20 A 113.14 113.14 0 0 1 153.14 100"/>
          <circle class="dot acc" cx="153.14" cy="100" r="3"/>
          <text class="sm" x="70" y="54" text-anchor="middle">√2</text>
          <text class="sm" x="30" y="64" text-anchor="middle">1</text>
          <text class="lbl" x="40" y="120" text-anchor="middle">0</text>
          <text class="lbl" x="120" y="120" text-anchor="middle">1</text>
          <text class="lbl" x="200" y="120" text-anchor="middle">2</text>
          <text class="lbl" x="155" y="120" text-anchor="middle">√2</text>` },
        { kind: 'why', s: [
          ['By the Pythagorean theorem from Chapter 19, the diagonal squared is $1^2 + 1^2 = 2$, so the diagonal is $\\sqrt{2}$ long.', '19단원의 피타고라스 정리에 따라 대각선의 길이의 제곱은 $1^2 + 1^2 = 2$이므로, 대각선의 길이는 $\\sqrt{2}$이다.'],
          ['A compass keeps that length as we swing the diagonal down around $0$, so it lands on the point $\\sqrt{2}$.', '컴퍼스로 대각선을 $0$을 중심으로 돌려 내려도 길이는 그대로이므로, 닿는 점이 $\\sqrt{2}$이다.'],
          ['The rational numbers alone would leave a hole there, but the real numbers fill the line with no gaps: each point stands for exactly one real number.', '유리수만으로는 그 자리가 비어 있게 되지만, 실수는 수직선을 빈틈없이 메워서 수직선 위의 각 점은 꼭 하나의 실수에 대응한다.'],
        ] },
        { kind: 'check', q: ['Which of $\\sqrt{16}$, $\\sqrt{12}$, $-\\sqrt{0.04}$ and $\\sqrt{\\frac{4}{9}}$ is irrational?', '$\\sqrt{16}$, $\\sqrt{12}$, $-\\sqrt{0.04}$, $\\sqrt{\\frac{4}{9}}$ 중에서 무리수는 어느 것일까?'], a: [
          ['Only $\\sqrt{12}$: the others are rational, since $\\sqrt{16} = 4$, $-\\sqrt{0.04} = -0.2$ and $\\sqrt{\\frac{4}{9}} = \\frac{2}{3}$.', '$\\sqrt{16} = 4$, $-\\sqrt{0.04} = -0.2$, $\\sqrt{\\frac{4}{9}} = \\frac{2}{3}$이므로 이 셋은 유리수이고, 무리수는 $\\sqrt{12}$뿐이다.'],
        ] },
      ],
    },
    {
      title: ['Multiplying and dividing roots', '근호를 포함한 식의 곱셈과 나눗셈'],
      blocks: [
        { kind: 'why', s: [
          ['To see why $\\sqrt{2} × \\sqrt{3} = \\sqrt{6}$, square the left side: $(\\sqrt{2} × \\sqrt{3})^2 = (\\sqrt{2})^2 × (\\sqrt{3})^2 = 2 × 3 = 6$.', '$\\sqrt{2} × \\sqrt{3} = \\sqrt{6}$인 까닭을 알아보기 위해 좌변을 제곱하면 $(\\sqrt{2} × \\sqrt{3})^2 = (\\sqrt{2})^2 × (\\sqrt{3})^2 = 2 × 3 = 6$이다.'],
          ['So $\\sqrt{2} × \\sqrt{3}$ is a positive number whose square is $6$, and that is exactly what $\\sqrt{6}$ means.', '따라서 $\\sqrt{2} × \\sqrt{3}$은 제곱하여 $6$이 되는 양수이고, 그것이 바로 $\\sqrt{6}$의 뜻이다.'],
          ['Division works the same way, because $(\\frac{\\sqrt{a}}{\\sqrt{b}})^2 = \\frac{a}{b}$.', '$(\\frac{\\sqrt{a}}{\\sqrt{b}})^2 = \\frac{a}{b}$이므로 나눗셈도 같은 방법으로 설명할 수 있다.'],
        ] },
        { kind: 'math', lines: ['\\sqrt{a} × \\sqrt{b} = \\sqrt{ab} (a > 0, b > 0)', '\\sqrt{a} ÷ \\sqrt{b} = \\frac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\frac{a}{b}} (a > 0, b > 0)', '\\sqrt{a^2b} = a\\sqrt{b} (a > 0, b > 0)'] },
        { kind: 'p', s: [
          ['A square factor inside the root sign can be taken out: since $12 = 2^2 × 3$, we get $\\sqrt{12} = \\sqrt{2^2} × \\sqrt{3} = 2\\sqrt{3}$.', '근호 안의 제곱인 인수는 근호 밖으로 꺼낼 수 있는데, $12 = 2^2 × 3$이므로 $\\sqrt{12} = \\sqrt{2^2} × \\sqrt{3} = 2\\sqrt{3}$이다.'],
          ['Here $2\\sqrt{3}$ means $2 × \\sqrt{3}$, and reading it backwards puts the $2$ back inside: $2\\sqrt{3} = \\sqrt{12}$.', '여기서 $2\\sqrt{3}$은 $2 × \\sqrt{3}$을 뜻하고, 거꾸로 읽으면 $2$를 근호 안으로 넣어 $2\\sqrt{3} = \\sqrt{12}$로 쓸 수 있다.'],
          ['Rewriting a fraction so that its denominator has no root sign is called **rationalizing the denominator**.', '분모에 근호가 있을 때 분모를 근호가 없는 수로 고치는 것을 **분모의 유리화**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['We do this because $\\frac{1}{\\sqrt{2}}$ asks you to divide by $1.41421…$, which is hard by hand.', '이렇게 하는 까닭은 $\\frac{1}{\\sqrt{2}}$이 $1.41421…$로 나누라는 뜻이어서 손으로 계산하기 어렵기 때문이다.'],
          ['Multiplying the top and the bottom by $\\sqrt{2}$ multiplies by $\\frac{\\sqrt{2}}{\\sqrt{2}} = 1$, so $\\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2}$, which is just half of $1.41421…$.', '분모와 분자에 $\\sqrt{2}$를 곱하는 것은 $\\frac{\\sqrt{2}}{\\sqrt{2}} = 1$을 곱하는 것이므로 $\\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2}$이고, 이 값은 $1.41421…$의 절반만 구하면 된다.'],
        ] },
        { kind: 'example', q: ['Simplify $\\sqrt{18} × \\sqrt{2}$, and rationalize the denominator of $\\frac{6}{\\sqrt{3}}$.', '$\\sqrt{18} × \\sqrt{2}$를 간단히 하고, $\\frac{6}{\\sqrt{3}}$의 분모를 유리화하여라.'], steps: [
          ['$\\sqrt{18} × \\sqrt{2} = \\sqrt{36} = 6$.', '$\\sqrt{18} × \\sqrt{2} = \\sqrt{36} = 6$.'],
          ['Multiply the top and the bottom by $\\sqrt{3}$: $\\frac{6}{\\sqrt{3}} = \\frac{6\\sqrt{3}}{3} = 2\\sqrt{3}$.', '분모와 분자에 $\\sqrt{3}$을 곱하면 $\\frac{6}{\\sqrt{3}} = \\frac{6\\sqrt{3}}{3} = 2\\sqrt{3}$이다.'],
        ] },
        { kind: 'check', q: ['Which is bigger, $2\\sqrt{3}$ or $3\\sqrt{2}$?', '$2\\sqrt{3}$과 $3\\sqrt{2}$ 중에서 어느 것이 더 클까?'], a: [
          ['Put the whole numbers inside: $2\\sqrt{3} = \\sqrt{12}$ and $3\\sqrt{2} = \\sqrt{18}$, so $3\\sqrt{2}$ is bigger.', '자연수를 근호 안으로 넣으면 $2\\sqrt{3} = \\sqrt{12}$, $3\\sqrt{2} = \\sqrt{18}$이므로 $3\\sqrt{2}$가 더 크다.'],
        ] },
      ],
    },
    {
      title: ['Adding and subtracting roots, and estimating them', '근호를 포함한 식의 덧셈과 뺄셈, 그리고 어림하기'],
      blocks: [
        { kind: 'p', s: [
          ['$2\\sqrt{3} + 4\\sqrt{3}$ works like $2x + 4x$: two of something plus four of it make six of it, so the sum is $6\\sqrt{3}$.', '$2\\sqrt{3} + 4\\sqrt{3}$은 $2x + 4x$와 같은 방식으로, 어떤 것 $2$개와 $4$개를 더하면 $6$개이므로 합은 $6\\sqrt{3}$이다.'],
          ['We add and subtract roots with the same number inside the root sign, just as we combine like terms.', '근호 안의 수가 같은 것끼리는 동류항을 계산하듯이 더하거나 뺀다.'],
        ] },
        { kind: 'math', lines: ['m\\sqrt{a} + n\\sqrt{a} = (m + n)\\sqrt{a}', 'm\\sqrt{a} - n\\sqrt{a} = (m - n)\\sqrt{a}'] },
        { kind: 'why', s: [
          ['Why is $\\sqrt{2} + \\sqrt{3}$ not $\\sqrt{5}$?', '왜 $\\sqrt{2} + \\sqrt{3}$은 $\\sqrt{5}$가 아닐까?'],
          ['Estimate: $\\sqrt{2} ≈ 1.414$ and $\\sqrt{3} ≈ 1.732$, so their sum is about $3.146$, but $\\sqrt{5} ≈ 2.236$.', '어림해 보면 $\\sqrt{2} ≈ 1.414$, $\\sqrt{3} ≈ 1.732$이므로 합은 약 $3.146$인데, $\\sqrt{5} ≈ 2.236$이다.'],
          ['Like $x + y$, the sum $\\sqrt{2} + \\sqrt{3}$ cannot become one term, so we leave it as it is.', '$x + y$처럼 $\\sqrt{2} + \\sqrt{3}$도 하나의 항으로 합칠 수 없으므로 그대로 둔다.'],
        ] },
        { kind: 'example', q: ['Simplify $\\sqrt{27} - \\sqrt{12} + \\frac{6}{\\sqrt{3}}$.', '$\\sqrt{27} - \\sqrt{12} + \\frac{6}{\\sqrt{3}}$을 계산하여라.'], steps: [
          ['First make each term as simple as possible: $\\sqrt{27} = 3\\sqrt{3}$, $\\sqrt{12} = 2\\sqrt{3}$ and $\\frac{6}{\\sqrt{3}} = 2\\sqrt{3}$.', '먼저 각 항을 간단히 하면 $\\sqrt{27} = 3\\sqrt{3}$, $\\sqrt{12} = 2\\sqrt{3}$, $\\frac{6}{\\sqrt{3}} = 2\\sqrt{3}$이다.'],
          ['Now all three have $\\sqrt{3}$, so $3\\sqrt{3} - 2\\sqrt{3} + 2\\sqrt{3} = 3\\sqrt{3}$.', '이제 세 항이 모두 $\\sqrt{3}$을 가지므로 $3\\sqrt{3} - 2\\sqrt{3} + 2\\sqrt{3} = 3\\sqrt{3}$이다.'],
        ] },
        { kind: 'check', q: ['Simplify $\\sqrt{2}(\\sqrt{6} + 3\\sqrt{2})$.', '$\\sqrt{2}(\\sqrt{6} + 3\\sqrt{2})$를 계산하여라.'], a: [
          ['By the distributive law, it is $\\sqrt{12} + 3 × 2 = 2\\sqrt{3} + 6$.', '분배법칙에 따라 $\\sqrt{12} + 3 × 2 = 2\\sqrt{3} + 6$이다.'],
        ] },
        { kind: 'p', s: [
          ['Since $4 < 5 < 9$, the root $\\sqrt{5}$ lies between $\\sqrt{4} = 2$ and $\\sqrt{9} = 3$.', '$4 < 5 < 9$이므로 $\\sqrt{5}$는 $\\sqrt{4} = 2$와 $\\sqrt{9} = 3$ 사이에 있다.'],
          ['So the **integer part** of $\\sqrt{5}$ is $2$, and its **decimal part**, what is left after taking away $2$, is $\\sqrt{5} - 2$.', '따라서 $\\sqrt{5}$의 **정수 부분**은 $2$이고, $2$를 빼고 남은 **소수 부분**은 $\\sqrt{5} - 2$이다.'],
        ] },
        { kind: 'why', s: [
          ['We cannot write the decimal part out in digits, because the digits of $\\sqrt{5} = 2.236…$ never end.', '$\\sqrt{5} = 2.236…$의 소수점 아래 숫자는 끝이 없으므로 소수 부분을 숫자로 모두 적을 수는 없다.'],
          ['Writing $\\sqrt{5} - 2$ keeps the exact value, and it lies between $0$ and $1$, as a decimal part must.', '$\\sqrt{5} - 2$로 쓰면 정확한 값을 그대로 나타낼 수 있고, 소수 부분답게 $0$과 $1$ 사이에 있다.'],
        ] },
        { kind: 'example', q: ['Find the integer part and the decimal part of $5 - \\sqrt{3}$.', '$5 - \\sqrt{3}$의 정수 부분과 소수 부분을 구하여라.'], steps: [
          ['From $1 < 3 < 4$ we get $1 < \\sqrt{3} < 2$.', '$1 < 3 < 4$에서 $1 < \\sqrt{3} < 2$이다.'],
          ['Multiplying each part by $-1$ turns the inequality signs around, $-2 < -\\sqrt{3} < -1$, and adding $5$ gives $3 < 5 - \\sqrt{3} < 4$.', '각 변에 $-1$을 곱하면 부등호의 방향이 바뀌어 $-2 < -\\sqrt{3} < -1$이고, 각 변에 $5$를 더하면 $3 < 5 - \\sqrt{3} < 4$이다.'],
          ['So the integer part is $3$, and the decimal part is $(5 - \\sqrt{3}) - 3 = 2 - \\sqrt{3}$.', '따라서 정수 부분은 $3$이고, 소수 부분은 $(5 - \\sqrt{3}) - 3 = 2 - \\sqrt{3}$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['square root', '제곱근'],
    ['positive square root', '양의 제곱근'],
    ['negative square root', '음의 제곱근'],
    ['root sign', '근호'],
    ['irrational number', '무리수'],
    ['real number', '실수'],
    ['rationalizing the denominator', '분모의 유리화'],
    ['integer part', '정수 부분'],
    ['decimal part', '소수 부분'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 8: Pythagorean Theorem and Irrational Numbers (square roots, irrational numbers, square roots on the number line)', url: 'https://im.kendallhunt.com/MS/students/3/8/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 5.7 Simplify and Use Square Roots', url: 'https://openstax.org/books/prealgebra-2e/pages/5-7-simplify-and-use-square-roots', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 7.1 Rational and Irrational Numbers', url: 'https://openstax.org/books/prealgebra-2e/pages/7-1-rational-and-irrational-numbers', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 9.3 Add and Subtract Square Roots', url: 'https://openstax.org/books/elementary-algebra-2e/pages/9-3-add-and-subtract-square-roots', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 9.4 Multiply Square Roots', url: 'https://openstax.org/books/elementary-algebra-2e/pages/9-4-multiply-square-roots', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 9.5 Divide Square Roots', url: 'https://openstax.org/books/elementary-algebra-2e/pages/9-5-divide-square-roots', licence: 'CC BY-NC-SA 4.0' },
  ],
};
