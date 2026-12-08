import type { Chapter } from '../types';

// Written for Math Note. The zero product property, perfect squares, completing the square, the derivation of the
// quadratic formula and rejecting roots that make no sense adapted from IM 9–12 Math, Algebra 1, Unit 7.
// Further study: OpenStax Elementary Algebra 2e 7.6, 10.1–10.3.
export const chapter: Chapter = {
  id: 'quadratic-equations',
  bigIdea: [
    'A quadratic equation is solved by turning it into a product that equals $0$ or a square that equals a number.',
    '이차방정식은 곱이 $0$인 꼴이나 제곱이 어떤 수와 같은 꼴로 바꾸어 푼다.',
  ],
  sections: [
    {
      title: ['What a quadratic equation is', '이차방정식의 뜻'],
      blocks: [
        { kind: 'p', s: [
          ['If moving every term to the left side gives (an expression of degree $2$ in $x$) $= 0$, the equation is a **quadratic equation** in $x$.', '등식의 모든 항을 좌변으로 이항하여 정리했을 때 ($x$에 대한 이차식) $= 0$의 꼴이 되는 방정식을 $x$에 대한 **이차방정식**이라고 한다.'],
          ['It can always be written as $ax^2 + bx + c = 0$, where $a$, $b$ and $c$ are numbers and $a ≠ 0$.', '이차방정식은 언제나 $ax^2 + bx + c = 0$ ($a$, $b$, $c$는 상수, $a ≠ 0$)의 꼴로 나타낼 수 있다.'],
          ['A value of $x$ that makes the equation true is a **solution** or a **root** of it, and finding all of them is called solving the equation.', '이차방정식을 참이 되게 하는 $x$의 값을 그 이차방정식의 **해** 또는 **근**이라 하고, 해를 모두 구하는 것을 이차방정식을 푼다고 한다.'],
        ] },
        { kind: 'why', s: [
          ['If $a$ were $0$, the $x^2$ term would vanish, and $bx + c = 0$ would be a linear equation, which we already know how to solve.', '$a = 0$이면 $x^2$의 항이 사라져 $bx + c = 0$이라는 일차방정식이 되는데, 이것은 이미 풀 줄 안다.'],
          ['So look at the equation after moving its terms: $x^2 + 3x = x^2 - 1$ looks quadratic, but it becomes $3x + 1 = 0$, which is linear.', '그래서 이항하여 정리한 꼴을 보아야 하는데, $x^2 + 3x = x^2 - 1$은 이차방정식처럼 보이지만 정리하면 $3x + 1 = 0$이므로 일차방정식이다.'],
        ] },
        { kind: 'example', q: ['Which of $-1$, $2$ and $3$ are solutions of $x^2 - x - 2 = 0$?', '$-1$, $2$, $3$ 중에서 $x^2 - x - 2 = 0$의 해는 어느 것일까?'], steps: [
          ['For $x = -1$: $(-1)^2 - (-1) - 2 = 0$, so $-1$ is a solution.', '$x = -1$이면 $(-1)^2 - (-1) - 2 = 0$이므로 $-1$은 해이다.'],
          ['For $x = 2$: $4 - 2 - 2 = 0$, so $2$ is a solution.', '$x = 2$이면 $4 - 2 - 2 = 0$이므로 $2$는 해이다.'],
          ['For $x = 3$: $9 - 3 - 2 = 4 ≠ 0$, so $3$ is not.', '$x = 3$이면 $9 - 3 - 2 = 4 ≠ 0$이므로 $3$은 해가 아니다.'],
        ] },
      ],
    },
    {
      title: ['Solving by factoring', '인수분해를 이용한 풀이'],
      blocks: [
        { kind: 'p', s: [
          ['For two numbers $A$ and $B$, if $AB = 0$, then $A = 0$ or $B = 0$.', '두 수 $A$, $B$에 대하여 $AB = 0$이면 $A = 0$ 또는 $B = 0$이다.'],
        ] },
        { kind: 'why', s: [
          ['If neither $A$ nor $B$ were $0$, their product could not be $0$, since two numbers that are not $0$ never multiply to $0$.', '$A$와 $B$가 모두 $0$이 아니라면, $0$이 아닌 두 수의 곱은 $0$이 될 수 없으므로 $AB$도 $0$이 아니다.'],
          ['Other numbers give no such clue: $AB = 6$ could be $2 × 3$, $1 × 6$, $12 × 0.5$ and endless more.', '다른 수로는 이런 단서를 얻을 수 없는데, $AB = 6$이면 $2 × 3$, $1 × 6$, $12 × 0.5$ 등 끝없이 많은 경우가 있기 때문이다.'],
          ['So we first move every term to one side, so that the other side is $0$, and then factor.', '그래서 먼저 모든 항을 한쪽으로 이항하여 다른 쪽을 $0$으로 만든 다음 인수분해한다.'],
        ] },
        { kind: 'example', q: ['Solve $x^2 = 3x + 10$.', '이차방정식 $x^2 = 3x + 10$을 풀어라.'], steps: [
          ['Moving the terms gives $x^2 - 3x - 10 = 0$, and factoring gives $(x + 2)(x - 5) = 0$.', '이항하면 $x^2 - 3x - 10 = 0$이고, 인수분해하면 $(x + 2)(x - 5) = 0$이다.'],
          ['So $x + 2 = 0$ or $x - 5 = 0$, which gives $x = -2$ or $x = 5$.', '따라서 $x + 2 = 0$ 또는 $x - 5 = 0$이므로 $x = -2$ 또는 $x = 5$이다.'],
          ['Check: $(-2)^2 = 4 = 3 × (-2) + 10$ and $5^2 = 25 = 3 × 5 + 10$.', '확인: $(-2)^2 = 4 = 3 × (-2) + 10$, $5^2 = 25 = 3 × 5 + 10$.'],
        ] },
        { kind: 'p', s: [
          ['In $x^2 - 6x + 9 = 0$, the left side is the **perfect square** $(x - 3)^2$.', '$x^2 - 6x + 9 = 0$에서 좌변은 **완전제곱식** $(x - 3)^2$이다.'],
          ['Then $x - 3 = 0$ is the only choice, so the two solutions are the same number, $x = 3$.', '그러면 $x - 3 = 0$일 수밖에 없으므로 두 해는 같은 수 $x = 3$이다.'],
          ['When the two solutions of a quadratic equation are the same, that solution is called a **double root**.', '이와 같이 이차방정식의 두 해가 중복되어 서로 같을 때, 이 해를 **중근**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['$(x - 3)^2 = (x - 3)(x - 3)$ has two equal factors, so setting either one to $0$ gives the same $x = 3$.', '$(x - 3)^2 = (x - 3)(x - 3)$은 두 인수가 같으므로, 어느 쪽을 $0$으로 놓아도 똑같이 $x = 3$이 나온다.'],
          ['So a quadratic equation has a double root when the side that is not $0$ is a perfect square.', '따라서 (이차식) $= 0$에서 이차식이 완전제곱식이면 이차방정식은 중근을 가진다.'],
        ] },
        { kind: 'check', q: ['Solve $4x^2 + 4x + 1 = 0$ and $x^2 - 5x = 0$.', '$4x^2 + 4x + 1 = 0$과 $x^2 - 5x = 0$을 각각 풀어라.'], a: [
          ['$(2x + 1)^2 = 0$, so $x = -\\frac{1}{2}$, a double root.', '$(2x + 1)^2 = 0$이므로 $x = -\\frac{1}{2}$ (중근)이다.'],
          ['$x(x - 5) = 0$, so $x = 0$ or $x = 5$; dividing both sides by $x$ would have lost the solution $0$.', '$x(x - 5) = 0$이므로 $x = 0$ 또는 $x = 5$이고, 양변을 $x$로 나누었다면 해 $0$을 잃었을 것이다.'],
        ] },
      ],
    },
    {
      title: ['Square roots and completing the square', '제곱근과 완전제곱식을 이용한 풀이'],
      blocks: [
        { kind: 'p', s: [
          ['An equation like $x^2 = 7$ asks for the square roots of $7$, so $x = ±\\sqrt{7}$.', '$x^2 = 7$ 같은 방정식은 $7$의 제곱근을 묻는 것이므로 $x = ±\\sqrt{7}$이다.'],
          ['In the same way, $(x - 2)^2 = 5$ says that $x - 2$ is a square root of $5$.', '마찬가지로 $(x - 2)^2 = 5$는 $x - 2$가 $5$의 제곱근이라는 뜻이다.'],
          ['So $x - 2 = ±\\sqrt{5}$, and $x = 2 ± \\sqrt{5}$.', '따라서 $x - 2 = ±\\sqrt{5}$이고 $x = 2 ± \\sqrt{5}$이다.'],
        ] },
        { kind: 'why', s: [
          ['Both $\\sqrt{5}$ and $-\\sqrt{5}$ square to $5$, so leaving out the $±$ would lose a solution.', '$\\sqrt{5}$와 $-\\sqrt{5}$는 모두 제곱하면 $5$이므로, $±$를 빠뜨리면 해 하나를 잃는다.'],
          ['If the right side is negative, as in $(x - 2)^2 = -5$, there is no solution among the real numbers, because no square is negative.', '$(x - 2)^2 = -5$처럼 우변이 음수이면, 제곱한 값은 음수가 될 수 없으므로 실수의 범위에서 해가 없다.'],
        ] },
        { kind: 'math', lines: ['x^2 = q (q > 0) → x = ±\\sqrt{q}', '(x - p)^2 = q (q > 0) → x = p ± \\sqrt{q}'] },
        { kind: 'p', s: [
          ['Any quadratic equation can be put in this form by making one side a perfect square, which is called **completing the square**.', '모든 이차방정식은 한쪽을 완전제곱식으로 만들어 이 꼴로 바꿀 수 있는데, 이것이 **완전제곱식을 이용한 풀이**이다.'],
        ] },
        { kind: 'figure', w: 190, h: 186, caption: ['$x^2 + 6x$ is a square with a corner missing, and adding $3^2 = 9$ completes it to $(x + 3)^2$.', '$x^2 + 6x$는 한 귀퉁이가 빠진 정사각형이고, $3^2 = 9$를 더하면 $(x + 3)^2$인 정사각형이 완성된다.'], svg: `
          <rect class="fill" x="30" y="29" width="145" height="100"/>
          <rect class="fill" x="30" y="129" width="100" height="45"/>
          <rect class="ln none" x="30" y="29" width="100" height="100"/>
          <rect class="ln none" x="130" y="29" width="45" height="100"/>
          <rect class="ln none" x="30" y="129" width="100" height="45"/>
          <rect class="acc dash none" x="130" y="129" width="45" height="45"/>
          <text class="it" x="80" y="21" text-anchor="middle">x</text>
          <text class="lbl" x="152.5" y="21" text-anchor="middle">3</text>
          <text class="it" x="20" y="83" text-anchor="middle">x</text>
          <text class="lbl" x="20" y="156" text-anchor="middle">3</text>
          <text class="it" x="77" y="83" text-anchor="middle">x</text>
          <text class="sm" x="81" y="76">2</text>
          <text class="lbl" x="152.5" y="83" text-anchor="end">3</text><text class="it" x="152.5" y="83">x</text>
          <text class="lbl" x="80" y="156" text-anchor="end">3</text><text class="it" x="80" y="156">x</text>
          <text class="lbl acc" x="152.5" y="156" text-anchor="middle">9</text>` },
        { kind: 'why', s: [
          ['Split $6x$ into two strips of $3x$ and attach them to two sides of the $x$ by $x$ square.', '$6x$를 $3x$인 띠 두 개로 나누어 한 변이 $x$인 정사각형의 두 변에 붙여 보자.'],
          ['The shape is a square with side $x + 3$, except that a $3$ by $3$ corner is missing.', '그러면 한 변이 $x + 3$인 정사각형에서 가로와 세로가 $3$인 귀퉁이만 빠진 모양이 된다.'],
          ['Adding $3^2 = 9$ fills the corner, and $3$ is half of $6$, the coefficient of $x$: that is why we add the square of half the coefficient.', '$3^2 = 9$를 더하면 귀퉁이가 채워지는데, $3$은 $x$의 계수 $6$의 절반이므로 $x$의 계수의 절반을 제곱하여 더하는 것이다.'],
        ] },
        { kind: 'example', q: ['Solve $x^2 + 6x - 1 = 0$ by completing the square.', '완전제곱식을 이용하여 $x^2 + 6x - 1 = 0$을 풀어라.'], steps: [
          ['Move the constant term: $x^2 + 6x = 1$.', '상수항을 이항하면 $x^2 + 6x = 1$이다.'],
          ['Add $(\\frac{6}{2})^2 = 9$ to both sides: $x^2 + 6x + 9 = 10$, so $(x + 3)^2 = 10$.', '양변에 $(\\frac{6}{2})^2 = 9$를 더하면 $x^2 + 6x + 9 = 10$이므로 $(x + 3)^2 = 10$이다.'],
          ['Then $x + 3 = ±\\sqrt{10}$, so $x = -3 ± \\sqrt{10}$.', '따라서 $x + 3 = ±\\sqrt{10}$이므로 $x = -3 ± \\sqrt{10}$이다.'],
        ] },
        { kind: 'check', q: ['Solve $2x^2 - 8x + 3 = 0$ by completing the square.', '완전제곱식을 이용하여 $2x^2 - 8x + 3 = 0$을 풀어라.'], a: [
          ['Divide by $2$ and move the constant term: $x^2 - 4x = -\\frac{3}{2}$, and adding $4$ gives $(x - 2)^2 = \\frac{5}{2}$.', '양변을 $2$로 나누고 상수항을 이항하면 $x^2 - 4x = -\\frac{3}{2}$이고, 양변에 $4$를 더하면 $(x - 2)^2 = \\frac{5}{2}$이다.'],
          ['So $x - 2 = ±\\sqrt{\\frac{5}{2}} = ±\\frac{\\sqrt{10}}{2}$, and $x = \\frac{4 ± \\sqrt{10}}{2}$.', '따라서 $x - 2 = ±\\sqrt{\\frac{5}{2}} = ±\\frac{\\sqrt{10}}{2}$이므로 $x = \\frac{4 ± \\sqrt{10}}{2}$이다.'],
        ] },
      ],
    },
    {
      title: ['The quadratic formula', '근의 공식'],
      blocks: [
        { kind: 'p', s: [
          ['Completing the square works for every quadratic equation, so we can do it once and for all for $ax^2 + bx + c = 0$.', '완전제곱식을 이용한 풀이는 모든 이차방정식에 쓸 수 있으므로, $ax^2 + bx + c = 0$에 대해 한 번 풀어 두면 된다.'],
          ['The result is the **quadratic formula**.', '그 결과가 **근의 공식**이다.'],
        ] },
        { kind: 'why', s: [
          ['Divide both sides by $a$ and move the constant term: $x^2 + \\frac{b}{a}x = -\\frac{c}{a}$.', '양변을 $a$로 나누고 상수항을 이항하면 $x^2 + \\frac{b}{a}x = -\\frac{c}{a}$이다.'],
          ['Add $(\\frac{b}{2a})^2$, the square of half the coefficient of $x$, to both sides: $(x + \\frac{b}{2a})^2 = \\frac{b^2 - 4ac}{4a^2}$.', '양변에 $x$의 계수의 절반의 제곱인 $(\\frac{b}{2a})^2$을 더하면 $(x + \\frac{b}{2a})^2 = \\frac{b^2 - 4ac}{4a^2}$이다.'],
          ['When $b^2 - 4ac ≥ 0$, taking square roots gives $x + \\frac{b}{2a} = ±\\frac{\\sqrt{b^2 - 4ac}}{2a}$.', '$b^2 - 4ac ≥ 0$일 때 제곱근을 구하면 $x + \\frac{b}{2a} = ±\\frac{\\sqrt{b^2 - 4ac}}{2a}$이다.'],
          ['Subtracting $\\frac{b}{2a}$ from both sides gives the formula.', '양변에서 $\\frac{b}{2a}$를 빼면 근의 공식을 얻는다.'],
        ] },
        { kind: 'math', lines: ['x = \\frac{-b ± \\sqrt{b^2 - 4ac}}{2a} (b^2 - 4ac ≥ 0)'] },
        { kind: 'example', q: ['Solve $2x^2 - 5x + 1 = 0$.', '$2x^2 - 5x + 1 = 0$을 풀어라.'], steps: [
          ['Here $a = 2$, $b = -5$ and $c = 1$.', '여기서 $a = 2$, $b = -5$, $c = 1$이다.'],
          ['$x = \\frac{-(-5) ± \\sqrt{(-5)^2 - 4 × 2 × 1}}{2 × 2} = \\frac{5 ± \\sqrt{17}}{4}$.', '$x = \\frac{-(-5) ± \\sqrt{(-5)^2 - 4 × 2 × 1}}{2 × 2} = \\frac{5 ± \\sqrt{17}}{4}$.'],
        ] },
        { kind: 'p', s: [
          ['The number $b^2 - 4ac$ under the root sign tells us how many solutions there are.', '근호 안의 수 $b^2 - 4ac$를 보면 근이 몇 개인지 알 수 있다.'],
        ] },
        { kind: 'list', s: [
          ['If $b^2 - 4ac > 0$, the $±$ gives two different solutions.', '$b^2 - 4ac > 0$이면 $±$ 때문에 서로 다른 두 근이 생긴다.'],
          ['If $b^2 - 4ac = 0$, adding and subtracting $0$ give the same number, so there is one solution, a double root.', '$b^2 - 4ac = 0$이면 $0$을 더하나 빼나 같은 수가 되므로 근은 한 개, 즉 중근이다.'],
          ['If $b^2 - 4ac < 0$, there is no solution among the real numbers, because no real number squares to a negative number.', '$b^2 - 4ac < 0$이면 제곱하여 음수가 되는 실수는 없으므로 실수의 범위에서 근이 없다.'],
        ] },
        { kind: 'check', q: ['How many solutions does $x^2 - 4x + 5 = 0$ have?', '이차방정식 $x^2 - 4x + 5 = 0$의 근은 몇 개일까?'], a: [
          ['$b^2 - 4ac = (-4)^2 - 4 × 1 × 5 = -4 < 0$, so it has no solution among the real numbers.', '$b^2 - 4ac = (-4)^2 - 4 × 1 × 5 = -4 < 0$이므로 실수의 범위에서 근이 없다.'],
        ] },
        { kind: 'check', q: ['Solve $x^2 + 3x - 1 = 0$ with the quadratic formula.', '근의 공식을 이용하여 $x^2 + 3x - 1 = 0$을 풀어라.'], a: [
          ['$x = \\frac{-3 ± \\sqrt{3^2 - 4 × 1 × (-1)}}{2 × 1} = \\frac{-3 ± \\sqrt{13}}{2}$.', '$x = \\frac{-3 ± \\sqrt{3^2 - 4 × 1 × (-1)}}{2 × 1} = \\frac{-3 ± \\sqrt{13}}{2}$.'],
        ] },
      ],
    },
    {
      title: ['Using quadratic equations', '이차방정식의 활용'],
      blocks: [
        { kind: 'p', s: [
          ['To solve a word problem, name the unknown, write an equation, solve it, and then check that each answer makes sense.', '활용 문제는 미지수를 정하고, 방정식을 세워 풀고, 그 해가 문제의 뜻에 맞는지 확인하는 순서로 푼다.'],
        ] },
        { kind: 'why', s: [
          ['The equation knows only numbers, not the story, so it may give a negative length, a negative time or a fraction of a person.', '방정식은 수만 알 뿐 문제의 상황은 모르므로, 음수인 길이나 시간, 분수인 사람 수 같은 해가 나올 수도 있다.'],
          ['Such a root solves the equation but does not answer the problem, so we reject it.', '그런 근은 방정식의 해이기는 하지만 문제의 답은 아니므로 버린다.'],
        ] },
        { kind: 'example', q: ['The product of two consecutive whole numbers is $132$; what are they?', '연속하는 두 자연수의 곱이 $132$일 때, 두 수를 구하여라.'], steps: [
          ['Call them $x$ and $x + 1$; then $x(x + 1) = 132$, so $x^2 + x - 132 = 0$.', '두 수를 $x$, $x + 1$이라고 하면 $x(x + 1) = 132$이므로 $x^2 + x - 132 = 0$이다.'],
          ['Factoring gives $(x + 12)(x - 11) = 0$, so $x = -12$ or $x = 11$.', '인수분해하면 $(x + 12)(x - 11) = 0$이므로 $x = -12$ 또는 $x = 11$이다.'],
          ['$x$ must be a whole number, so $x = 11$, and the numbers are $11$ and $12$.', '$x$는 자연수이므로 $x = 11$이고, 두 수는 $11$과 $12$이다.'],
        ] },
        { kind: 'example', q: ['A ball is thrown straight up, and after $t$ seconds its height is $(30t - 5t^2)$ m; when is it $40$ m high?', '위로 똑바로 던진 공의 $t$초 후의 높이가 $(30t - 5t^2)$ m일 때, 공의 높이가 $40$ m가 되는 것은 몇 초 후일까?'], steps: [
          ['Set $30t - 5t^2 = 40$; then $5t^2 - 30t + 40 = 0$, and dividing by $5$ gives $t^2 - 6t + 8 = 0$.', '$30t - 5t^2 = 40$에서 $5t^2 - 30t + 40 = 0$이고, 양변을 $5$로 나누면 $t^2 - 6t + 8 = 0$이다.'],
          ['$(t - 2)(t - 4) = 0$, so $t = 2$ or $t = 4$.', '$(t - 2)(t - 4) = 0$이므로 $t = 2$ 또는 $t = 4$이다.'],
          ['Both make sense: the ball passes $40$ m on the way up after $2$ seconds and on the way down after $4$ seconds.', '공은 올라가면서 $2$초 후에, 내려오면서 $4$초 후에 높이 $40$ m를 지나므로 두 해가 모두 알맞다.'],
        ] },
        { kind: 'figure', w: 324, h: 158, caption: ['The height $30t - 5t^2$ reaches $40$ twice: at $t = 2$ on the way up and at $t = 4$ on the way down.', '높이 $30t - 5t^2$은 올라갈 때 $t = 2$에서, 내려올 때 $t = 4$에서 두 번 $40$이 된다.'], svg: `
          <line class="ln" x1="40" y1="130" x2="300" y2="130"/>
          <line class="ln" x1="40" y1="130" x2="40" y2="26"/>
          <line class="soft dash" x1="40" y1="50" x2="280" y2="50"/>
          <line class="soft" x1="120" y1="50" x2="120" y2="130"/>
          <line class="soft" x1="200" y1="50" x2="200" y2="130"/>
          <path class="ln acc none" d="M 40 130 Q 160 -50 280 130"/>
          <circle class="dot acc" cx="120" cy="50" r="3"/>
          <circle class="dot acc" cx="200" cy="50" r="3"/>
          <text class="lbl" x="34" y="54" text-anchor="end">40</text>
          <text class="lbl" x="34" y="146" text-anchor="end">O</text>
          <text class="lbl" x="120" y="146" text-anchor="middle">2</text>
          <text class="lbl" x="200" y="146" text-anchor="middle">4</text>
          <text class="lbl" x="280" y="146" text-anchor="middle">6</text>
          <text class="it" x="306" y="134">t</text>
          <text class="it" x="48" y="30">h</text>` },
        { kind: 'check', q: ['A rectangle is $3$ cm longer than it is wide, and its area is $40\\text{ cm}^2$; how wide is it?', '세로의 길이가 가로의 길이보다 $3$ cm 더 긴 직사각형의 넓이가 $40\\text{ cm}^2$일 때, 가로의 길이를 구하여라.'], a: [
          ['If it is $x$ cm wide, then $x(x + 3) = 40$, so $x^2 + 3x - 40 = (x + 8)(x - 5) = 0$.', '가로의 길이를 $x$ cm라고 하면 $x(x + 3) = 40$이므로 $x^2 + 3x - 40 = (x + 8)(x - 5) = 0$이다.'],
          ['A length cannot be negative, so $x = 5$: the rectangle is $5$ cm wide and $8$ cm long.', '길이는 음수가 될 수 없으므로 $x = 5$이고, 가로의 길이는 $5$ cm, 세로의 길이는 $8$ cm이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['quadratic equation', '이차방정식'],
    ['solution', '해'],
    ['root', '근'],
    ['perfect square', '완전제곱식'],
    ['double root', '중근'],
    ['completing the square', '완전제곱식을 이용한 풀이'],
    ['quadratic formula', '근의 공식'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 9–12 Math, Algebra 1, Unit 7: Quadratic Equations', url: 'https://im.kendallhunt.com/HS/students/1/7/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 7.6 Quadratic Equations', url: 'https://openstax.org/books/elementary-algebra-2e/pages/7-6-quadratic-equations', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 10.1 Solve Quadratic Equations Using the Square Root Property', url: 'https://openstax.org/books/elementary-algebra-2e/pages/10-1-solve-quadratic-equations-using-the-square-root-property', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 10.2 Solve Quadratic Equations by Completing the Square', url: 'https://openstax.org/books/elementary-algebra-2e/pages/10-2-solve-quadratic-equations-by-completing-the-square', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 10.3 Solve Quadratic Equations Using the Quadratic Formula', url: 'https://openstax.org/books/elementary-algebra-2e/pages/10-3-solve-quadratic-equations-using-the-quadratic-formula', licence: 'CC BY-NC-SA 4.0' },
  ],
};
