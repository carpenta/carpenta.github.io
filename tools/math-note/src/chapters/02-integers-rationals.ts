import type { Chapter } from '../types';

// Written for Math Note. Distance from zero, arrows on the number line, subtraction as the missing addend, the sign
// pattern and the distributive-law reason for negative × negative, and division as a missing factor are adapted from
// IM 6–8 Math, Grade 6, Unit 7 and Grade 7, Unit 5 (CC BY 4.0). Further study: OpenStax Prealgebra 2e 3.1–3.4.
export const chapter: Chapter = {
  id: 'integers-rationals',
  bigIdea: [
    'Negative numbers fill the other side of zero, and every rule for calculating with them is chosen so that the old rules keep working.',
    '음수는 0의 반대쪽을 채우는 수이고, 음수를 계산하는 규칙은 모두 원래 알던 규칙이 계속 성립하도록 정해진 것이다.',
  ],
  sections: [
    {
      title: ['Positive and negative numbers, integers and rational numbers', '양수와 음수, 정수와 유리수'],
      blocks: [
        { kind: 'p', s: [
          ['For amounts with two opposite directions we use $+$ and $-$, so $5$ degrees above zero is $+5$ °C and $3$ degrees below zero is $-3$ °C.', '서로 반대 방향을 가진 양은 $+$와 $-$로 나타내므로, 영상 $5$도는 $+5$ °C, 영하 $3$도는 $-3$ °C이다.'],
          ['A number greater than $0$, like $+5$, is a **positive number**, and a number less than $0$, like $-3$, is a **negative number**.', '$+5$처럼 $0$보다 큰 수를 **양수**, $-3$처럼 $0$보다 작은 수를 **음수**라고 한다.'],
          ['The marks $+$ and $-$ are **signs**; $0$ is neither positive nor negative, and the sign $+$ is often left out, so $+5 = 5$.', '$+$와 $-$를 **부호**라고 하며, $0$은 양수도 음수도 아니고, 양의 부호 $+$는 흔히 생략하므로 $+5 = 5$이다.'],
        ] },
        { kind: 'p', s: [
          ['The counting numbers $1, 2, 3, …$ are the **natural numbers**, and they are the same as the **positive integers** $+1, +2, +3, …$.', '수를 셀 때 쓰는 $1, 2, 3, …$을 **자연수**라고 하며, 이는 **양의 정수** $+1, +2, +3, …$과 같다.'],
          ['The positive integers, $0$ and the **negative integers** $-1, -2, -3, …$ together make up the **integers**.', '양의 정수, $0$, **음의 정수** $-1, -2, -3, …$을 통틀어 **정수**라고 한다.'],
          ['A number that can be written as $\\frac{a}{b}$, where $a$ and $b$ are integers and $b ≠ 0$, is a **rational number**, like $\\frac{2}{3}$ or $-0.5 = -\\frac{1}{2}$.', '$a$, $b$가 정수이고 $b ≠ 0$일 때 $\\frac{a}{b}$ 꼴로 나타낼 수 있는 수를 **유리수**라고 하며, $\\frac{2}{3}$, $-0.5 = -\\frac{1}{2}$이 그 예이다.'],
        ] },
        { kind: 'why', s: [
          ['With natural numbers alone, $5 - 3$ has an answer but $3 - 5$ does not, and $2 ÷ 3$ has no whole-number answer either.', '자연수만으로는 $5 - 3$의 답은 있지만 $3 - 5$의 답은 없고, $2 ÷ 3$의 답도 자연수로 나오지 않는다.'],
          ['Negative numbers and fractions fill these gaps: $3 - 5 = -2$ and $2 ÷ 3 = \\frac{2}{3}$.', '음수와 분수가 이 빈자리를 채워서 $3 - 5 = -2$, $2 ÷ 3 = \\frac{2}{3}$가 된다.'],
          ['Every integer is rational as well, since $-4 = -\\frac{4}{1}$, so the rational numbers are the integers together with the fractions between them.', '$-4 = -\\frac{4}{1}$처럼 정수도 모두 유리수이므로, 유리수는 정수와 그 사이의 분수를 모두 합친 것이다.'],
        ] },
        { kind: 'check', q: ['Which of $-3$, $\\frac{8}{2}$, $0$, $-1.5$ and $\\frac{1}{3}$ are integers?', '$-3$, $\\frac{8}{2}$, $0$, $-1.5$, $\\frac{1}{3}$ 중에서 정수를 모두 찾아라.'], a: [
          ['$-3$, $0$ and $\\frac{8}{2} = 4$ are integers, while $-1.5$ and $\\frac{1}{3}$ are rational numbers that are not integers.', '$-3$, $0$, $\\frac{8}{2} = 4$는 정수이고, $-1.5$와 $\\frac{1}{3}$은 정수가 아닌 유리수이다.'],
        ] },
      ],
    },
    {
      title: ['The number line, absolute value and order', '수직선, 절댓값, 수의 대소 관계'],
      blocks: [
        { kind: 'p', s: [
          ['A **number line** marks $0$ on a line, with the positive numbers evenly spaced to its right and the negative numbers to its left.', '직선 위에 $0$을 정하고 그 오른쪽에 양수, 왼쪽에 음수를 같은 간격으로 나타낸 직선을 **수직선**이라고 한다.'],
          ['Every rational number has its own point: $\\frac{1}{2}$ is halfway from $0$ to $1$, and $-2.5$ is halfway from $-3$ to $-2$.', '유리수는 모두 수직선 위의 한 점으로 나타나며, $\\frac{1}{2}$은 $0$과 $1$의 한가운데에, $-2.5$는 $-3$과 $-2$의 한가운데에 있다.'],
          ['The **absolute value** of a number is its distance from $0$ on the number line, written with two bars, as in $|-3| = 3$.', '수직선 위에서 어떤 수를 나타내는 점과 $0$ 사이의 거리를 그 수의 **절댓값**이라 하고, $|-3| = 3$처럼 기호 | |로 나타낸다.'],
        ] },
        { kind: 'figure', w: 320, h: 84, caption: ['$-3$ and $3$ are both $3$ units from $0$, so $|-3| = |3| = 3$.', '$-3$과 $3$은 모두 $0$에서 $3$만큼 떨어져 있으므로 $|-3| = |3| = 3$이다.'], svg: `
          <line class="ln" x1="10" y1="50" x2="310" y2="50"/>
          <line class="ln" x1="24" y1="45" x2="24" y2="55"/><text class="sm" x="24" y="72" text-anchor="middle">−4</text>
          <line class="ln" x1="58" y1="45" x2="58" y2="55"/><text class="lbl" x="58" y="72" text-anchor="middle">−3</text>
          <line class="ln" x1="92" y1="45" x2="92" y2="55"/><text class="sm" x="92" y="72" text-anchor="middle">−2</text>
          <line class="ln" x1="126" y1="45" x2="126" y2="55"/><text class="sm" x="126" y="72" text-anchor="middle">−1</text>
          <line class="ln" x1="160" y1="45" x2="160" y2="55"/><text class="lbl" x="160" y="72" text-anchor="middle">0</text>
          <line class="ln" x1="194" y1="45" x2="194" y2="55"/><text class="sm" x="194" y="72" text-anchor="middle">1</text>
          <line class="ln" x1="228" y1="45" x2="228" y2="55"/><text class="sm" x="228" y="72" text-anchor="middle">2</text>
          <line class="ln" x1="262" y1="45" x2="262" y2="55"/><text class="lbl" x="262" y="72" text-anchor="middle">3</text>
          <line class="ln" x1="296" y1="45" x2="296" y2="55"/><text class="sm" x="296" y="72" text-anchor="middle">4</text>
          <circle class="dot acc" cx="58" cy="50" r="3"/>
          <circle class="dot acc" cx="262" cy="50" r="3"/>
          <line class="acc" x1="58" y1="30" x2="160" y2="30"/>
          <line class="acc" x1="160" y1="30" x2="262" y2="30"/>
          <line class="acc" x1="58" y1="25" x2="58" y2="35"/>
          <line class="acc" x1="160" y1="25" x2="160" y2="35"/>
          <line class="acc" x1="262" y1="25" x2="262" y2="35"/>
          <text class="sm" x="109" y="21" text-anchor="middle">|−3| = 3</text>
          <text class="sm" x="211" y="21" text-anchor="middle">|3| = 3</text>` },
        { kind: 'why', s: [
          ['An absolute value is a distance, so it is never negative, and only $0$ has absolute value $0$.', '절댓값은 거리이므로 음수가 될 수 없고, 절댓값이 $0$인 수는 $0$뿐이다.'],
          ['Two numbers with opposite signs, like $-3$ and $3$, are the same distance from $0$ on opposite sides, so the absolute value simply drops the sign: $|-\\frac{2}{5}| = \\frac{2}{5}$.', '$-3$과 $3$처럼 부호만 다른 두 수는 $0$의 양쪽에 같은 거리만큼 떨어져 있으므로, 절댓값은 부호를 떼어 낸 수와 같아서 $|-\\frac{2}{5}| = \\frac{2}{5}$이다.'],
        ] },
        { kind: 'p', s: [
          ['On a number line the number further right is the greater one, so a positive number is greater than $0$, and $0$ is greater than any negative number.', '수직선에서는 오른쪽에 있는 수가 더 크므로, 양수는 $0$보다 크고 $0$은 어떤 음수보다도 크다.'],
          ['We show the order with the **inequality signs** $<$, $>$, $≤$ and $≥$, and each one opens toward the greater side.', '수의 대소는 **부등호** $<$, $>$, $≤$, $≥$를 써서 나타내며, 부등호는 큰 쪽을 향해 벌어진다.'],
        ] },
        { kind: 'why', s: [
          ['Why is $-5$ less than $-2$, when $5$ is greater than $2$?', '$5$는 $2$보다 큰데 왜 $-5$는 $-2$보다 작을까?'],
          ['On the number line $-5$ is $5$ units left of $0$, while $-2$ is only $2$ units left, just as $-5$ °C is colder than $-2$ °C.', '수직선에서 $-5$는 $0$의 왼쪽으로 $5$만큼, $-2$는 $2$만큼만 떨어져 있으니, $-5$ °C가 $-2$ °C보다 더 추운 것과 같다.'],
          ['So of two negative numbers, the one with the larger absolute value is further left, and therefore smaller.', '그래서 두 음수 중에서는 절댓값이 큰 수가 더 왼쪽에 있으므로 더 작다.'],
        ] },
        { kind: 'list', s: [
          ['$x ≥ 2$: $x$ is greater than or equal to $2$, that is, at least $2$, or not less than $2$.', '$x ≥ 2$: $x$는 $2$보다 크거나 같다, $2$ 이상이다, $2$보다 작지 않다.'],
          ['$x ≤ 2$: $x$ is less than or equal to $2$, that is, at most $2$, or not greater than $2$.', '$x ≤ 2$: $x$는 $2$보다 작거나 같다, $2$ 이하이다, $2$보다 크지 않다.'],
        ] },
        { kind: 'check', q: ['Write “$x$ is greater than $-2$ and at most $3$” with inequality signs, and list the integers $x$ can be.', '“$x$는 $-2$보다 크고 $3$ 이하이다”를 부등호로 나타내고, $x$가 될 수 있는 정수를 모두 구하여라.'], a: [
          ['It is $-2 < x ≤ 3$, so $x$ can be $-1, 0, 1, 2$ or $3$: $3$ is included, but $-2$ is not.', '$-2 < x ≤ 3$이므로 $x$는 $-1, 0, 1, 2, 3$이 될 수 있고, $3$은 들어가지만 $-2$는 들어가지 않는다.'],
        ] },
      ],
    },
    {
      title: ['Adding and subtracting', '덧셈과 뺄셈'],
      blocks: [
        { kind: 'p', s: [
          ['Think of each number as a move on the number line: right if it is positive, left if it is negative.', '수를 수직선 위의 이동으로 생각하면, 양수는 오른쪽으로, 음수는 왼쪽으로 움직이는 것이다.'],
          ['To add two numbers, start at $0$ and make one move after the other.', '두 수를 더할 때는 $0$에서 출발하여 두 이동을 이어서 한다.'],
        ] },
        { kind: 'figure', w: 320, h: 116, caption: ['$(+3) + (-5)$: go $3$ right, then $5$ left, and you stop at $-2$.', '$(+3) + (-5)$: 오른쪽으로 $3$만큼 간 다음 왼쪽으로 $5$만큼 가면 $-2$에 멈춘다.'], svg: `
          <line class="ln" x1="10" y1="84" x2="310" y2="84"/>
          <line class="ln" x1="24" y1="79" x2="24" y2="89"/><text class="sm" x="24" y="106" text-anchor="middle">−4</text>
          <line class="ln" x1="58" y1="79" x2="58" y2="89"/><text class="sm" x="58" y="106" text-anchor="middle">−3</text>
          <line class="ln" x1="92" y1="79" x2="92" y2="89"/><text class="lbl" x="92" y="106" text-anchor="middle">−2</text>
          <line class="ln" x1="126" y1="79" x2="126" y2="89"/><text class="sm" x="126" y="106" text-anchor="middle">−1</text>
          <line class="ln" x1="160" y1="79" x2="160" y2="89"/><text class="lbl" x="160" y="106" text-anchor="middle">0</text>
          <line class="ln" x1="194" y1="79" x2="194" y2="89"/><text class="sm" x="194" y="106" text-anchor="middle">1</text>
          <line class="ln" x1="228" y1="79" x2="228" y2="89"/><text class="sm" x="228" y="106" text-anchor="middle">2</text>
          <line class="ln" x1="262" y1="79" x2="262" y2="89"/><text class="sm" x="262" y="106" text-anchor="middle">3</text>
          <line class="ln" x1="296" y1="79" x2="296" y2="89"/><text class="sm" x="296" y="106" text-anchor="middle">4</text>
          <line class="soft dash" x1="160" y1="62" x2="160" y2="79"/>
          <line class="soft dash" x1="262" y1="34" x2="262" y2="79"/>
          <line class="acc dash" x1="92" y1="34" x2="92" y2="79"/>
          <line class="ln" x1="160" y1="58" x2="262" y2="58"/>
          <polyline class="ln none" points="255,53 262,58 255,63"/>
          <text class="sm" x="211" y="50" text-anchor="middle">+3</text>
          <line class="acc" x1="262" y1="30" x2="92" y2="30"/>
          <polyline class="acc none" points="99,25 92,30 99,35"/>
          <text class="sm" x="177" y="22" text-anchor="middle">−5</text>
          <circle class="dot acc" cx="92" cy="84" r="3"/>` },
        { kind: 'why', s: [
          ['When both moves go the same way, their lengths add up, so $(-2) + (-4) = -6$.', '두 이동의 방향이 같으면 거리가 더해지므로 $(-2) + (-4) = -6$이다.'],
          ['When they go opposite ways, they cancel in part, and the longer move wins by the difference, so $(+3) + (-5) = -2$.', '두 이동의 방향이 반대이면 일부가 서로 상쇄되어 더 긴 쪽이 그 차만큼 남으므로 $(+3) + (-5) = -2$이다.'],
        ] },
        { kind: 'list', s: [
          ['Same signs: add the absolute values and keep the common sign.', '부호가 같은 두 수의 합: 두 수의 절댓값의 합에 공통인 부호를 붙인다.'],
          ['Different signs: subtract the smaller absolute value from the larger, and use the sign of the number with the larger absolute value.', '부호가 다른 두 수의 합: 두 수의 절댓값의 차에 절댓값이 큰 수의 부호를 붙인다.'],
        ] },
        { kind: 'p', s: [
          ['Subtraction undoes addition: $a - b$ is the number you add to $b$ to reach $a$.', '뺄셈은 덧셈을 되돌리는 계산이므로, $a - b$는 $b$에 더해서 $a$가 되는 수이다.'],
        ] },
        { kind: 'why', s: [
          ['So what is $5 - (-2)$?', '그렇다면 $5 - (-2)$는 얼마일까?'],
          ['To get from $-2$ to $5$ on the number line, you move $2$ steps to reach $0$ and $5$ more, which is $7$ steps to the right.', '수직선에서 $-2$부터 $5$까지 가려면 $0$까지 $2$칸, 다시 $5$칸을 더 가야 하므로 오른쪽으로 $7$칸이다.'],
          ['So $5 - (-2) = 7 = 5 + (+2)$, and the same thinking works for any numbers: subtracting a number is adding the number with the opposite sign.', '따라서 $5 - (-2) = 7 = 5 + (+2)$이고, 어떤 수든 마찬가지이므로 어떤 수를 빼는 것은 그 수의 부호를 바꾸어 더하는 것과 같다.'],
        ] },
        { kind: 'math', lines: ['a - b = a + (-b)', '(-4) - (+6) = (-4) + (-6) = -10', '(+2) - (-7) = (+2) + (+7) = 9'] },
        { kind: 'example', q: ['Calculate $(-7) - (-10)$.', '$(-7) - (-10)$을 계산하여라.'], steps: [
          ['Change the sign of the number being subtracted, and add: $(-7) - (-10) = (-7) + (+10)$.', '빼는 수의 부호를 바꾸어 더하면 $(-7) - (-10) = (-7) + (+10)$이다.'],
          ['The signs are different, so take $10 - 7 = 3$ with the sign of $+10$: the answer is $+3$, and adding $3$ to $-10$ gives back $-7$.', '부호가 다르므로 $10 - 7 = 3$에 $+10$의 부호를 붙이면 답은 $+3$이고, $-10$에 $3$을 더하면 다시 $-7$이 된다.'],
        ] },
      ],
    },
    {
      title: ['Multiplying and dividing', '곱셈과 나눗셈'],
      blocks: [
        { kind: 'p', s: [
          ['Multiplying by a positive integer is repeated addition, so $3 × (-2) = (-2) + (-2) + (-2) = -6$.', '양의 정수를 곱하는 것은 같은 수를 거듭 더하는 것이므로 $3 × (-2) = (-2) + (-2) + (-2) = -6$이다.'],
          ['The order of the factors does not change a product, so $(-2) × 3 = -6$ as well, but what is $(-2) × (-3)$?', '곱하는 순서를 바꾸어도 곱은 같으므로 $(-2) × 3 = -6$인데, 그렇다면 $(-2) × (-3)$은 얼마일까?'],
        ] },
        { kind: 'math', lines: ['(-2) × 2 = -4', '(-2) × 1 = -2', '(-2) × 0 = 0', '(-2) × (-1) = 2', '(-2) × (-2) = 4'] },
        { kind: 'why', s: [
          ['Read the table from the top: each time the second factor goes down by $1$, the product goes up by $2$.', '위에서부터 읽으면 곱하는 수가 $1$씩 작아질 때마다 곱은 $2$씩 커진다.'],
          ['To keep the pattern going past $0$, we need $(-2) × (-1) = 2$ and $(-2) × (-2) = 4$.', '이 규칙이 $0$을 지나서도 이어지려면 $(-2) × (-1) = 2$, $(-2) × (-2) = 4$여야 한다.'],
        ] },
        { kind: 'why', s: [
          ['The **distributive law** $a × (b + c) = a × b + a × c$ gives a second reason, if we want it to stay true for negative numbers.', '**분배법칙** $a × (b + c) = a × b + a × c$가 음수에서도 성립하기를 바란다면, 이것이 두 번째 이유가 된다.'],
          ['Since $3 + (-3) = 0$, it says $(-2) × 3 + (-2) × (-3) = (-2) × 0 = 0$, that is, $-6 + (-2) × (-3) = 0$.', '$3 + (-3) = 0$이므로 분배법칙에 따라 $(-2) × 3 + (-2) × (-3) = (-2) × 0 = 0$, 즉 $-6 + (-2) × (-3) = 0$이다.'],
          ['So $(-2) × (-3)$ must be $6$, the number that cancels $-6$.', '따라서 $(-2) × (-3)$은 $-6$을 상쇄하는 수인 $6$이어야 한다.'],
        ] },
        { kind: 'list', s: [
          ['Same signs: multiply the absolute values and give the product the sign $+$.', '부호가 같은 두 수의 곱: 두 수의 절댓값의 곱에 양의 부호 $+$를 붙인다.'],
          ['Different signs: multiply the absolute values and give the product the sign $-$.', '부호가 다른 두 수의 곱: 두 수의 절댓값의 곱에 음의 부호 $-$를 붙인다.'],
          ['With more factors, none of them $0$, each pair of negatives makes a positive, so the product is $-$ when the number of negative factors is odd and $+$ when it is even.', '$0$이 아닌 여러 수를 곱할 때는 음수 두 개의 곱이 양수가 되므로, 음수가 홀수 개이면 곱의 부호는 $-$, 짝수 개이면 $+$이다.'],
        ] },
        { kind: 'p', s: [
          ['Dividing undoes multiplying, so $(-12) ÷ 3 = -4$ because $3 × (-4) = -12$, and division follows the same sign rules.', '나눗셈은 곱셈을 되돌리는 계산이므로 $3 × (-4) = -12$에서 $(-12) ÷ 3 = -4$이고, 나눗셈의 부호도 곱셈과 같은 규칙을 따른다.'],
          ['Two numbers whose product is $1$ are **reciprocals** of each other, like $\\frac{2}{3}$ and $\\frac{3}{2}$, or $-4$ and $-\\frac{1}{4}$.', '두 수의 곱이 $1$일 때 한 수를 다른 수의 **역수**라고 하며, $\\frac{2}{3}$와 $\\frac{3}{2}$, $-4$와 $-\\frac{1}{4}$이 그 예이다.'],
        ] },
        { kind: 'why', s: [
          ['Why is dividing by a number the same as multiplying by its reciprocal?', '왜 어떤 수로 나누는 것은 그 수의 역수를 곱하는 것과 같을까?'],
          ['The number $a ÷ b$ gives $a$ when you multiply it by $b$, and so does $a × \\frac{1}{b}$, since $a × \\frac{1}{b} × b = a × 1 = a$.', '$a ÷ b$는 $b$를 곱하면 $a$가 되는 수인데, $a × \\frac{1}{b} × b = a × 1 = a$이므로 $a × \\frac{1}{b}$도 그런 수이다.'],
          ['So $a ÷ b = a × \\frac{1}{b}$, but $0$ has no reciprocal, because $0$ times any number is $0$, never $1$: that is why we cannot divide by $0$.', '따라서 $a ÷ b = a × \\frac{1}{b}$이지만, $0$에 어떤 수를 곱해도 $1$이 아닌 $0$이 되므로 $0$의 역수는 없고, 그래서 $0$으로는 나눌 수 없다.'],
        ] },
        { kind: 'example', q: ['Calculate $\\frac{5}{6} ÷ (-\\frac{10}{3})$.', '$\\frac{5}{6} ÷ (-\\frac{10}{3})$을 계산하여라.'], steps: [
          ['The reciprocal of $-\\frac{10}{3}$ is $-\\frac{3}{10}$, so we multiply by it instead of dividing.', '$-\\frac{10}{3}$의 역수는 $-\\frac{3}{10}$이므로 나누는 대신 이 수를 곱한다.'],
          ['$\\frac{5}{6} × (-\\frac{3}{10}) = -\\frac{5 × 3}{6 × 10} = -\\frac{15}{60} = -\\frac{1}{4}$', '$\\frac{5}{6} × (-\\frac{3}{10}) = -\\frac{5 × 3}{6 × 10} = -\\frac{15}{60} = -\\frac{1}{4}$'],
        ] },
        { kind: 'check', q: ['Calculate $(-2) × (-3) × (-5)$ and $(-24) ÷ (-\\frac{3}{2})$.', '$(-2) × (-3) × (-5)$와 $(-24) ÷ (-\\frac{3}{2})$을 계산하여라.'], a: [
          ['Three negative factors, an odd number, give $(-2) × (-3) × (-5) = -30$, and $(-24) ÷ (-\\frac{3}{2}) = (-24) × (-\\frac{2}{3}) = 16$.', '음수가 세 개로 홀수 개이므로 $(-2) × (-3) × (-5) = -30$이고, $(-24) ÷ (-\\frac{3}{2}) = (-24) × (-\\frac{2}{3}) = 16$이다.'],
        ] },
      ],
    },
    {
      title: ['The laws of calculation and mixed calculations', '계산 법칙과 혼합 계산'],
      blocks: [
        { kind: 'p', s: [
          ['For all rational numbers, addition and multiplication obey the **commutative law** and the **associative law**, and the distributive law links the two.', '모든 유리수에서 덧셈과 곱셈에 대한 **교환법칙**과 **결합법칙**이 성립하고, 분배법칙이 두 계산을 이어 준다.'],
        ] },
        { kind: 'math', lines: ['a + b = b + a,  a × b = b × a', '(a + b) + c = a + (b + c),  (a × b) × c = a × (b × c)', 'a × (b + c) = a × b + a × c'] },
        { kind: 'why', s: [
          ['The sign rules for multiplying were chosen to keep these laws true, as we saw with $(-2) × (-3) = 6$.', '곱셈의 부호 규칙은 이 법칙들이 계속 성립하도록 정한 것으로, $(-2) × (-3) = 6$에서 이미 보았다.'],
          ['Subtraction is not commutative, since $5 - 2 ≠ 2 - 5$, so change each subtraction into an addition before you rearrange.', '$5 - 2 ≠ 2 - 5$처럼 뺄셈에서는 교환법칙이 성립하지 않으므로, 순서를 바꾸기 전에 뺄셈을 먼저 덧셈으로 고친다.'],
        ] },
        { kind: 'list', s: [
          ['First, work out powers.', '먼저 거듭제곱을 계산한다.'],
          ['Next, work inside brackets, from the inside out: ( ), then { }, then [ ].', '다음으로 괄호 안을 소괄호 ( ), 중괄호 { }, 대괄호 [ ]의 순서로 계산한다.'],
          ['Then multiply and divide, and last add and subtract, each from left to right.', '그다음 곱셈과 나눗셈을, 마지막으로 덧셈과 뺄셈을 각각 왼쪽부터 차례로 계산한다.'],
        ] },
        { kind: 'why', s: [
          ['A product is short for a sum, so $2 + 3 × 4$ means $2 + 4 + 4 + 4 = 14$, not $5 × 4 = 20$.', '곱은 덧셈을 줄여 쓴 것이므로 $2 + 3 × 4$는 $2 + 4 + 4 + 4 = 14$이지 $5 × 4 = 20$이 아니다.'],
          ['In the same way a power is short for a product, so it is worked out even before multiplying.', '마찬가지로 거듭제곱은 곱셈을 줄여 쓴 것이므로 곱셈보다도 먼저 계산한다.'],
          ['Watch the brackets, though: $(-3)^2 = (-3) × (-3) = 9$, but in $-3^2 = -9$ the exponent belongs only to the $3$.', '다만 괄호에 주의해야 하는데, $(-3)^2 = (-3) × (-3) = 9$이지만 $-3^2 = -9$에서 지수는 $3$에만 붙어 있다.'],
        ] },
        { kind: 'example', q: ['Calculate $(-2)^3 ÷ 4 - 3 × [1 - (-2)^2]$.', '$(-2)^3 ÷ 4 - 3 × [1 - (-2)^2]$을 계산하여라.'], steps: [
          ['Powers first, $(-2)^3 = -8$ and $(-2)^2 = 4$, and then the bracket, $1 - 4 = -3$.', '먼저 거듭제곱 $(-2)^3 = -8$, $(-2)^2 = 4$를 계산하고, 다음으로 괄호 안을 계산하면 $1 - 4 = -3$이다.'],
          ['Then $(-8) ÷ 4 = -2$ and $3 × (-3) = -9$, so the answer is $(-2) - (-9) = (-2) + (+9) = 7$.', '그다음 $(-8) ÷ 4 = -2$, $3 × (-3) = -9$이므로 답은 $(-2) - (-9) = (-2) + (+9) = 7$이다.'],
        ] },
        { kind: 'check', q: ['Calculate $-2^4 ÷ (-8) + (-1)^5$.', '$-2^4 ÷ (-8) + (-1)^5$을 계산하여라.'], a: [
          ['$-2^4 = -16$ and $(-1)^5 = -1$, so the value is $(-16) ÷ (-8) + (-1) = 2 + (-1) = 1$.', '$-2^4 = -16$, $(-1)^5 = -1$이므로 $(-16) ÷ (-8) + (-1) = 2 + (-1) = 1$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['positive number', '양수'],
    ['negative number', '음수'],
    ['sign', '부호'],
    ['natural number', '자연수'],
    ['positive integer', '양의 정수'],
    ['negative integer', '음의 정수'],
    ['integer', '정수'],
    ['rational number', '유리수'],
    ['number line', '수직선'],
    ['absolute value', '절댓값'],
    ['inequality sign', '부등호'],
    ['distributive law', '분배법칙'],
    ['reciprocal', '역수'],
    ['commutative law', '교환법칙'],
    ['associative law', '결합법칙'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 6, Unit 7: Rational Numbers', url: 'https://im.kendallhunt.com/MS/students/1/7/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 5: Rational Number Arithmetic', url: 'https://im.kendallhunt.com/MS/students/2/5/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 3.1 Introduction to Integers', url: 'https://openstax.org/books/prealgebra-2e/pages/3-1-introduction-to-integers', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 3.2 Add Integers', url: 'https://openstax.org/books/prealgebra-2e/pages/3-2-add-integers', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 3.3 Subtract Integers', url: 'https://openstax.org/books/prealgebra-2e/pages/3-3-subtract-integers', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 3.4 Multiply and Divide Integers', url: 'https://openstax.org/books/prealgebra-2e/pages/3-4-multiply-and-divide-integers', licence: 'CC BY-NC-SA 4.0' },
  ],
};
