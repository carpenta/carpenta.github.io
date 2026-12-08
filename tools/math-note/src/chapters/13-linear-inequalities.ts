import type { Chapter } from '../types';

// Written for Math Note. The “at least” sign, solutions as a range on the number line and answers limited to whole
// numbers in context are adapted from IM 6–8 Math, Grade 7, Unit 6 (CC BY 4.0).
// Further study: IM 9–12 Math, Algebra 1, Unit 2; OpenStax Elementary Algebra 2e 2.7, 3.6.
export const chapter: Chapter = {
  id: 'linear-inequalities',
  bigIdea: [
    'An inequality describes a whole range of numbers; you solve it like an equation, but multiplying or dividing by a negative number turns the sign around.',
    '부등식은 수의 범위 전체를 나타내고, 방정식과 거의 같은 방법으로 풀지만 음수를 곱하거나 음수로 나누면 부등호의 방향이 바뀐다.',
  ],
  sections: [
    {
      title: ['Inequalities and their solutions', '부등식과 그 해'],
      blocks: [
        { kind: 'p', s: [
          ['A sign at a ride says riders must be at least $140$ cm tall, so a height of $x$ cm must satisfy $x ≥ 140$.', '놀이 기구 앞에 키가 $140$ cm 이상이어야 탈 수 있다고 적혀 있다. 키를 $x$ cm라 하면 $x ≥ 140$이어야 한다.'],
          ['The signs $<$, $>$, $≤$ and $≥$ are called **inequality signs**.', '$<$, $>$, $≤$, $≥$와 같은 기호를 **부등호**라고 한다.'],
          ['A statement that compares two numbers or expressions with an inequality sign is an **inequality**.', '부등호를 사용하여 수나 식의 대소 관계를 나타낸 식을 **부등식**이라고 한다.'],
        ] },
        { kind: 'list', s: [
          ['$x > 3$: $x$ is greater than $3$, or more than $3$.', '$x > 3$: $x$는 $3$보다 크다, $x$는 $3$ 초과이다.'],
          ['$x < 3$: $x$ is less than $3$, or fewer than $3$ when we count things.', '$x < 3$: $x$는 $3$보다 작다, $x$는 $3$ 미만이다.'],
          ['$x ≥ 3$: $x$ is greater than or equal to $3$, at least $3$, or not less than $3$.', '$x ≥ 3$: $x$는 $3$보다 크거나 같다, $x$는 $3$ 이상이다, $x$는 $3$보다 작지 않다.'],
          ['$x ≤ 3$: $x$ is less than or equal to $3$, at most $3$, or no more than $3$.', '$x ≤ 3$: $x$는 $3$보다 작거나 같다, $x$는 $3$ 이하이다, $x$는 $3$보다 크지 않다.'],
        ] },
        { kind: 'why', s: [
          ['The sign $≥$ joins two cases with “or”: $x ≥ 3$ is true when $x > 3$ and also when $x = 3$.', '$≥$에는 두 경우가 “또는”으로 묶여 있다. $x ≥ 3$은 $x > 3$일 때도, $x = 3$일 때도 참이다.'],
          ['That is why “at least $3$” and “not less than $3$” mean the same: both let $3$ itself in.', '그래서 “$3$ 이상”과 “$3$보다 작지 않다”는 같은 뜻이다. 둘 다 $3$ 자신을 포함한다.'],
        ] },
        { kind: 'p', s: [
          ['A value of $x$ that makes an inequality true is one of its **solutions**.', '$x$의 값 중에서 부등식을 참이 되게 하는 값을 그 **부등식의 해**라고 한다.'],
          ['The equation $x + 2 = 5$ has one solution, but $x + 2 > 5$ has infinitely many, such as $3.5$, $4$ and $100$.', '방정식 $x + 2 = 5$의 해는 하나이지만, 부등식 $x + 2 > 5$의 해는 $3.5$, $4$, $100$처럼 무수히 많다.'],
        ] },
        { kind: 'example', q: ['When $x$ can be $-1, 0, 1, 2$ or $3$, which values are solutions of $2x - 1 ≤ 3$?', '$x$의 값이 $-1, 0, 1, 2, 3$일 때, 부등식 $2x - 1 ≤ 3$의 해를 모두 구하여라.'], steps: [
          ['Put each value in: $x = 2$ gives $3 ≤ 3$, which is true, but $x = 3$ gives $5 ≤ 3$, which is false.', '각 값을 대입하면 $x = 2$일 때 $3 ≤ 3$이므로 참이지만, $x = 3$일 때는 $5 ≤ 3$이므로 거짓이다.'],
          ['The smaller values give $1$, $-1$ and $-3$ on the left, all at most $3$, so the solutions are $-1, 0, 1$ and $2$.', '더 작은 값을 대입하면 좌변이 $1$, $-1$, $-3$으로 모두 $3$ 이하이므로 해는 $-1, 0, 1, 2$이다.'],
        ] },
        { kind: 'check', q: ['Write “$x$ apples at $800$ won each cost at most $5000$ won” as an inequality.', '“한 개에 $800$원인 사과 $x$개의 값은 $5000$원 이하이다.”를 부등식으로 나타내어라.'], a: [
          ['$800x ≤ 5000$, because “at most” lets $5000$ itself in.', '“이하”는 $5000$도 포함하므로 $800x ≤ 5000$이다.'],
        ] },
      ],
    },
    {
      title: ['Properties of inequalities', '부등식의 성질'],
      blocks: [
        { kind: 'p', s: [
          ['Start with $2 < 5$: adding $3$ to both sides gives $5 < 8$, and multiplying both sides by $3$ gives $6 < 15$.', '$2 < 5$에서 시작하자. 양변에 $3$을 더하면 $5 < 8$이고, 양변에 $3$을 곱하면 $6 < 15$이다.'],
          ['But multiplying both sides by $-1$ gives $-2$ and $-5$, and $-2 > -5$: the sign has turned around.', '하지만 양변에 $-1$을 곱하면 $-2$와 $-5$가 되는데 $-2 > -5$이다. 부등호의 방향이 바뀌었다.'],
        ] },
        { kind: 'why', s: [
          ['Adding or subtracting the same number slides both numbers the same distance along the number line, so their order stays.', '같은 수를 더하거나 빼면 두 수가 수직선 위에서 같은 거리만큼 움직이므로 순서가 그대로이다.'],
          ['Multiplying by a positive number only stretches or shrinks the line around $0$, which keeps the order too.', '양수를 곱하면 수직선이 $0$을 중심으로 늘어나거나 줄어들 뿐이므로 순서가 역시 그대로이다.'],
          ['Multiplying by $-1$ flips the line over $0$, so a number that was on the right lands on the left.', '$-1$을 곱하면 수직선이 $0$을 기준으로 뒤집히므로 오른쪽에 있던 수가 왼쪽으로 간다.'],
          ['Every negative number is $-1$ times a positive one, so multiplying or dividing by a negative always reverses the sign.', '음수는 모두 $-1$에 양수를 곱한 것이므로, 음수를 곱하거나 음수로 나누면 언제나 부등호의 방향이 바뀐다.'],
        ] },
        { kind: 'figure', w: 320, h: 94, caption: ['Multiplying by $-1$ flips the number line over $0$, so $2 < 5$ becomes $-2 > -5$.', '$-1$을 곱하면 수직선이 $0$을 기준으로 뒤집히므로 $2 < 5$가 $-2 > -5$로 바뀐다.'], svg: `
          <line class="ln" x1="20" y1="60" x2="300" y2="60"/>
          <line class="ln" x1="28" y1="55" x2="28" y2="65"/><line class="ln" x1="50" y1="55" x2="50" y2="65"/>
          <line class="ln" x1="72" y1="55" x2="72" y2="65"/><line class="ln" x1="94" y1="55" x2="94" y2="65"/>
          <line class="ln" x1="116" y1="55" x2="116" y2="65"/><line class="ln" x1="138" y1="55" x2="138" y2="65"/>
          <line class="ln" x1="160" y1="55" x2="160" y2="65"/><line class="ln" x1="182" y1="55" x2="182" y2="65"/>
          <line class="ln" x1="204" y1="55" x2="204" y2="65"/><line class="ln" x1="226" y1="55" x2="226" y2="65"/>
          <line class="ln" x1="248" y1="55" x2="248" y2="65"/><line class="ln" x1="270" y1="55" x2="270" y2="65"/>
          <line class="ln" x1="292" y1="55" x2="292" y2="65"/>
          <path class="ln dash none" d="M 204 54 Q 160 24 116 54"/>
          <path class="ln dash none" d="M 270 54 Q 160 -4 50 54"/>
          <circle class="dot" cx="204" cy="60" r="3"/><circle class="dot" cx="270" cy="60" r="3"/>
          <circle class="dot acc" cx="116" cy="60" r="3"/><circle class="dot acc" cx="50" cy="60" r="3"/>
          <text class="lbl" x="50" y="80" text-anchor="middle">−5</text>
          <text class="lbl" x="116" y="80" text-anchor="middle">−2</text>
          <text class="lbl" x="160" y="80" text-anchor="middle">0</text>
          <text class="lbl" x="204" y="80" text-anchor="middle">2</text>
          <text class="lbl" x="270" y="80" text-anchor="middle">5</text>
          <text class="sm" x="270" y="20" text-anchor="middle">2 &lt; 5</text>
          <text class="sm acc" x="50" y="20" text-anchor="middle">−2 &gt; −5</text>` },
        { kind: 'math', lines: ['a < b → a + c < b + c, a - c < b - c', 'a < b, c > 0 → ac < bc, \\frac{a}{c} < \\frac{b}{c}', 'a < b, c < 0 → ac > bc, \\frac{a}{c} > \\frac{b}{c}'] },
        { kind: 'p', s: [
          ['These are the **properties of inequalities**, and they hold for $≤$ and $≥$ as well.', '이것을 **부등식의 성질**이라고 하며, $≤$, $≥$에 대해서도 마찬가지로 성립한다.'],
        ] },
        { kind: 'example', q: ['If $a < b$, compare $-3a + 1$ and $-3b + 1$.', '$a < b$일 때, $-3a + 1$과 $-3b + 1$의 대소를 비교하여라.'], steps: [
          ['Multiplying both sides by $-3$ reverses the sign: $-3a > -3b$.', '양변에 $-3$을 곱하면 부등호의 방향이 바뀌어 $-3a > -3b$이다.'],
          ['Adding $1$ to both sides keeps it: $-3a + 1 > -3b + 1$.', '양변에 $1$을 더해도 방향은 그대로이므로 $-3a + 1 > -3b + 1$이다.'],
        ] },
        { kind: 'check', q: ['If $x > y$, which is bigger, $5 - 2x$ or $5 - 2y$?', '$x > y$일 때, $5 - 2x$와 $5 - 2y$ 중 어느 것이 더 클까?'], a: [
          ['$-2x < -2y$, so $5 - 2x < 5 - 2y$: $5 - 2y$ is bigger.', '$-2x < -2y$이므로 $5 - 2x < 5 - 2y$이다. 즉 $5 - 2y$가 더 크다.'],
        ] },
      ],
    },
    {
      title: ['Solving linear inequalities', '일차부등식의 풀이'],
      blocks: [
        { kind: 'p', s: [
          ['Moving a term to the other side and changing its sign, called **transposition**, works for inequalities just as for equations.', '등식에서처럼 부등식에서도 한 변에 있는 항을 부호를 바꾸어 다른 변으로 옮길 수 있는데, 이것을 **이항**이라고 한다.'],
          ['An inequality that becomes $ax + b > 0$ (or the same with $<$, $≥$ or $≤$) after transposing, with $a ≠ 0$, is a **linear inequality**.', '모든 항을 좌변으로 이항하여 정리했을 때 $ax + b > 0$ ($a ≠ 0$)이나 부등호만 $<$, $≥$, $≤$로 바뀐 꼴이 되는 부등식을 **일차부등식**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Transposing the $+3$ in $x + 3 > 7$ is really subtracting $3$ from both sides, which keeps the sign.', '$x + 3 > 7$에서 $+3$을 이항하는 것은 사실 양변에서 $3$을 빼는 것이므로 부등호의 방향은 그대로이다.'],
          ['So we gather the $x$ terms on one side and the numbers on the other, as in an equation.', '그래서 방정식에서처럼 $x$가 있는 항은 한쪽에, 수는 다른 쪽에 모은다.'],
          ['Only the last step needs care: dividing by the coefficient of $x$ turns the sign around if that coefficient is negative.', '마지막 단계만 조심하면 된다. $x$의 계수로 나눌 때 그 계수가 음수이면 부등호의 방향이 바뀐다.'],
        ] },
        { kind: 'example', q: ['Solve $3x - 5 ≥ 5x + 3$.', '일차부등식 $3x - 5 ≥ 5x + 3$을 풀어라.'], steps: [
          ['Transpose: $3x - 5x ≥ 3 + 5$, so $-2x ≥ 8$.', '이항하면 $3x - 5x ≥ 3 + 5$이므로 $-2x ≥ 8$이다.'],
          ['Divide both sides by $-2$ and turn the sign around: $x ≤ -4$.', '양변을 $-2$로 나누면 부등호의 방향이 바뀌어 $x ≤ -4$이다.'],
          ['Check with $x = -5$: the left side is $-20$, the right side is $-22$, and $-20 ≥ -22$ is true.', '$x = -5$로 확인하면 좌변은 $-20$, 우변은 $-22$이고 $-20 ≥ -22$는 참이다.'],
        ] },
        { kind: 'p', s: [
          ['We show the solutions on a number line: a filled dot means the number itself is a solution, and an open dot means it is not.', '해는 수직선 위에 나타낸다. 그 수가 해에 포함되면 속이 찬 점으로, 포함되지 않으면 속이 빈 점으로 나타낸다.'],
          ['So $≤$ and $≥$ get a filled dot, while $<$ and $>$ get an open dot.', '그래서 $≤$, $≥$에는 속이 찬 점을, $<$, $>$에는 속이 빈 점을 쓴다.'],
        ] },
        { kind: 'figure', w: 320, h: 122, caption: ['$x ≤ -4$ takes a filled dot at $-4$, and $x > 1$ takes an open dot at $1$.', '$x ≤ -4$는 $-4$에 속이 찬 점을, $x > 1$은 $1$에 속이 빈 점을 찍는다.'], svg: `
          <line class="ln" x1="20" y1="35" x2="300" y2="35"/>
          <line class="ln" x1="56" y1="30" x2="56" y2="40"/><line class="ln" x1="82" y1="30" x2="82" y2="40"/>
          <line class="ln" x1="108" y1="30" x2="108" y2="40"/><line class="ln" x1="134" y1="30" x2="134" y2="40"/>
          <line class="ln" x1="160" y1="30" x2="160" y2="40"/><line class="ln" x1="186" y1="30" x2="186" y2="40"/>
          <line class="ln" x1="212" y1="30" x2="212" y2="40"/><line class="ln" x1="238" y1="30" x2="238" y2="40"/>
          <line class="ln" x1="264" y1="30" x2="264" y2="40"/>
          <line class="ln acc" x1="82" y1="35" x2="21" y2="35"/>
          <polyline class="ln acc none" points="28,30 20,35 28,40"/>
          <circle class="dot acc" cx="82" cy="35" r="3"/>
          <text class="lbl" x="82" y="54" text-anchor="middle">−4</text>
          <text class="lbl" x="186" y="54" text-anchor="middle">0</text>
          <text class="sm it" x="290" y="20" text-anchor="end">x ≤ −4</text>
          <line class="ln" x1="20" y1="90" x2="300" y2="90"/>
          <line class="ln" x1="56" y1="85" x2="56" y2="95"/><line class="ln" x1="82" y1="85" x2="82" y2="95"/>
          <line class="ln" x1="108" y1="85" x2="108" y2="95"/><line class="ln" x1="134" y1="85" x2="134" y2="95"/>
          <line class="ln" x1="160" y1="85" x2="160" y2="95"/><line class="ln" x1="186" y1="85" x2="186" y2="95"/>
          <line class="ln" x1="238" y1="85" x2="238" y2="95"/><line class="ln" x1="264" y1="85" x2="264" y2="95"/>
          <line class="ln acc" x1="216" y1="90" x2="299" y2="90"/>
          <polyline class="ln acc none" points="292,85 300,90 292,95"/>
          <circle class="ln acc open" cx="212" cy="90" r="4"/>
          <text class="lbl" x="186" y="109" text-anchor="middle">0</text>
          <text class="lbl" x="212" y="109" text-anchor="middle">1</text>
          <text class="sm it" x="30" y="75">x &gt; 1</text>` },
        { kind: 'check', q: ['Solve $7 - 2x < 1$ and show the solutions on a number line.', '$7 - 2x < 1$을 풀고 해를 수직선 위에 나타내어라.'], a: [
          ['$-2x < -6$, and dividing by $-2$ turns the sign around: $x > 3$.', '$-2x < -6$이고, 양변을 $-2$로 나누면 부등호의 방향이 바뀌어 $x > 3$이다.'],
          ['On the number line, draw an open dot at $3$ and mark everything to its right.', '수직선 위의 $3$에 속이 빈 점을 찍고 그 오른쪽을 모두 표시한다.'],
        ] },
      ],
    },
    {
      title: ['Brackets, decimals and fractions', '괄호, 소수, 분수가 있는 일차부등식'],
      blocks: [
        { kind: 'p', s: [
          ['If there are brackets, first expand them with the distributive law.', '괄호가 있으면 먼저 분배법칙을 이용하여 괄호를 푼다.'],
          ['To clear decimals or fractions, multiply both sides by a power of $10$ or by the least common multiple of the denominators.', '계수가 소수이면 양변에 $10$의 거듭제곱을, 분수이면 분모의 최소공배수를 곱하여 계수를 모두 정수로 고친다.'],
        ] },
        { kind: 'why', s: [
          ['Multiplying by $10$ or by a least common multiple is multiplying by a positive number, so the sign keeps its direction.', '$10$이나 최소공배수를 곱하는 것은 양수를 곱하는 것이므로 부등호의 방향이 바뀌지 않는다.'],
          ['Multiply every term, including the ones with no decimal or fraction, or the two sides stop being balanced.', '소수나 분수가 없는 항까지 모든 항에 곱해야 한다. 그렇지 않으면 양변에 같은 수를 곱한 것이 아니게 된다.'],
        ] },
        { kind: 'example', q: ['Solve $0.3x - 1 > 0.5x + 0.2$.', '$0.3x - 1 > 0.5x + 0.2$를 풀어라.'], steps: [
          ['Multiply both sides by $10$: $3x - 10 > 5x + 2$.', '양변에 $10$을 곱하면 $3x - 10 > 5x + 2$이다.'],
          ['Then $-2x > 12$, and dividing by $-2$ gives $x < -6$.', '그러면 $-2x > 12$이고, 양변을 $-2$로 나누면 $x < -6$이다.'],
        ] },
        { kind: 'example', q: ['Solve $\\frac{x - 1}{2} ≤ \\frac{x}{3} + 1$.', '$\\frac{x - 1}{2} ≤ \\frac{x}{3} + 1$을 풀어라.'], steps: [
          ['Multiply both sides by $6$, the least common multiple of $2$ and $3$: $3(x - 1) ≤ 2x + 6$.', '양변에 $2$와 $3$의 최소공배수 $6$을 곱하면 $3(x - 1) ≤ 2x + 6$이다.'],
          ['Expand the brackets: $3x - 3 ≤ 2x + 6$, so $x ≤ 9$.', '괄호를 풀면 $3x - 3 ≤ 2x + 6$이므로 $x ≤ 9$이다.'],
        ] },
        { kind: 'check', q: ['Solve $2(x - 3) > 5x + 6$.', '$2(x - 3) > 5x + 6$을 풀어라.'], a: [
          ['$2x - 6 > 5x + 6$, so $-3x > 12$ and $x < -4$.', '$2x - 6 > 5x + 6$이므로 $-3x > 12$이고 $x < -4$이다.'],
        ] },
      ],
    },
    {
      title: ['Word problems', '일차부등식의 활용'],
      blocks: [
        { kind: 'p', s: [
          ['To solve a word problem, call the unknown $x$, turn words like “at least” and “at most” into a sign, solve, and check that the answer makes sense.', '활용 문제는 구하는 것을 $x$로 놓고, “이상”, “이하” 같은 말을 부등호로 바꾸어 부등식을 세운 뒤 풀고, 답이 문제의 뜻에 맞는지 확인한다.'],
        ] },
        { kind: 'why', s: [
          ['An inequality gives a range, but a problem often counts things, so only natural numbers in that range can be answers.', '부등식의 해는 범위이지만 문제에서는 대개 개수를 세므로, 그 범위 안의 자연수만 답이 될 수 있다.'],
          ['If the solution is $x ≤ 7.5$ and $x$ counts pens, you can buy at most $7$, because nobody sells half a pen.', '해가 $x ≤ 7.5$이고 $x$가 펜의 개수라면, 펜을 반 개만 살 수는 없으므로 최대 $7$개를 살 수 있다.'],
          ['That is why the answer is usually the largest or the smallest natural number in the solution.', '그래서 답은 흔히 해의 범위에서 가장 큰 자연수나 가장 작은 자연수가 된다.'],
        ] },
        { kind: 'example', q: ['A gift box costs $2000$ won and apples cost $1300$ won each; with $20000$ won, at most how many apples can you buy with the box?', '선물 상자 하나는 $2000$원이고 사과는 한 개에 $1300$원이다. $20000$원으로 상자 하나와 사과를 살 때, 사과는 최대 몇 개까지 살 수 있을까?'], steps: [
          ['For $x$ apples the total is at most $20000$ won, so $2000 + 1300x ≤ 20000$.', '사과를 $x$개 산다고 하면 전체 금액이 $20000$원 이하이므로 $2000 + 1300x ≤ 20000$이다.'],
          ['Then $1300x ≤ 18000$, so $x ≤ \\frac{180}{13}$, which is about $13.8$.', '그러면 $1300x ≤ 18000$이므로 $x ≤ \\frac{180}{13}$이고, 이는 약 $13.8$이다.'],
          ['The number of apples is a natural number, so you can buy at most $13$ apples.', '사과의 개수는 자연수이므로 사과는 최대 $13$개까지 살 수 있다.'],
        ] },
        { kind: 'example', q: ['Plan A costs $15000$ won a month plus $100$ won a minute, and plan B $27000$ won plus $40$ won a minute; from how many minutes is B cheaper?', '휴대 전화 요금제 A는 한 달 기본요금이 $15000$원이고 1분마다 $100$원, 요금제 B는 기본요금이 $27000$원이고 1분마다 $40$원이다. 통화 시간이 몇 분부터 B가 더 쌀까?'], steps: [
          ['For $x$ minutes, plan A costs $15000 + 100x$ won and plan B costs $27000 + 40x$ won.', '$x$분 통화하면 요금제 A는 $15000 + 100x$원, 요금제 B는 $27000 + 40x$원이다.'],
          ['B is cheaper when $27000 + 40x < 15000 + 100x$, that is, $12000 < 60x$, so $x > 200$.', 'B가 더 싸려면 $27000 + 40x < 15000 + 100x$, 즉 $12000 < 60x$여야 하므로 $x > 200$이다.'],
          ['At exactly $200$ minutes the two plans cost the same, so B is cheaper from $201$ minutes.', '정확히 $200$분이면 두 요금이 같으므로 B는 $201$분부터 더 싸다.'],
        ] },
        { kind: 'check', q: ['An elevator can carry at most $600$ kg; if a $70$ kg worker rides with boxes of $40$ kg each, how many boxes can go up at once?', '엘리베이터는 최대 $600$ kg까지 실을 수 있다. 몸무게가 $70$ kg인 사람이 한 개에 $40$ kg인 상자를 싣고 함께 탄다면, 상자는 한 번에 최대 몇 개까지 실을 수 있을까?'], a: [
          ['$70 + 40x ≤ 600$ gives $40x ≤ 530$, so $x ≤ 13.25$.', '$70 + 40x ≤ 600$에서 $40x ≤ 530$이므로 $x ≤ 13.25$이다.'],
          ['Boxes come whole, so at most $13$ boxes can go up: $70 + 40 × 13 = 590$.', '상자의 개수는 자연수이므로 최대 $13$개까지 실을 수 있다. $70 + 40 × 13 = 590$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['inequality sign', '부등호'],
    ['inequality', '부등식'],
    ['solution', '부등식의 해'],
    ['properties of inequalities', '부등식의 성질'],
    ['transposition', '이항'],
    ['linear inequality', '일차부등식'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 6: Expressions, Equations, and Inequalities', url: 'https://im.kendallhunt.com/MS/students/2/6/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'IM 9–12 Math, Algebra 1, Unit 2: Linear Equations, Inequalities, and Systems', url: 'https://im.kendallhunt.com/HS/students/1/2/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 2.7 Solve Linear Inequalities', url: 'https://openstax.org/books/elementary-algebra-2e/pages/2-7-solve-linear-inequalities', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 3.6 Solve Applications with Linear Inequalities', url: 'https://openstax.org/books/elementary-algebra-2e/pages/3-6-solve-applications-with-linear-inequalities', licence: 'CC BY-NC-SA 4.0' },
  ],
};
