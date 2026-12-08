import type { Chapter } from '../types';

// Written for Math Note. Adapted from IM 9–12 Math, Algebra 1, Unit 6 (the growing steps of square numbers, how a, p and q
// move and stretch the graph, why the vertex form shows the vertex). Further study: OpenStax Elementary Algebra 2e 10.5.
export const chapter: Chapter = {
  id: 'quadratic-functions',
  bigIdea: [
    'Every quadratic function draws the same curve, a parabola, only moved, flipped or stretched, and its formula tells you exactly how.',
    '모든 이차함수의 그래프는 포물선이라는 같은 모양의 곡선을 옮기거나 뒤집거나 늘인 것이고, 그 식을 보면 어떻게 바뀌었는지 정확히 알 수 있다.',
  ],
  sections: [
    {
      title: ['What a quadratic function is', '이차함수의 뜻'],
      blocks: [
        { kind: 'p', s: [
          ['A square with side $x$ has area $y = x^2$, and a stone dropped from a cliff falls about $y = 5x^2$ metres in $x$ seconds.', '한 변의 길이가 $x$인 정사각형의 넓이는 $y = x^2$이고, 절벽에서 떨어뜨린 돌은 $x$초 동안 약 $y = 5x^2$ m만큼 떨어진다.'],
          ['A rectangle with perimeter $20$ and width $x$ has length $10 - x$, so its area is $y = x(10 - x) = -x^2 + 10x$.', '둘레의 길이가 $20$이고 가로의 길이가 $x$인 직사각형은 세로의 길이가 $10 - x$이므로 넓이는 $y = x(10 - x) = -x^2 + 10x$이다.'],
          ['A function that can be written as $y = ax^2 + bx + c$, where $a$, $b$, $c$ are constants and $a ≠ 0$, is called a **quadratic function** of $x$.', '$a$, $b$, $c$가 상수이고 $a ≠ 0$일 때 $y = ax^2 + bx + c$로 나타낼 수 있는 함수를 $x$에 대한 **이차함수**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Why must $a$ not be $0$?', '왜 $a$는 $0$이 아니어야 할까?'],
          ['If $a = 0$, the $x^2$ term is gone and $y = bx + c$ is a linear function, whose graph is a straight line.', '$a = 0$이면 $x^2$항이 없어져서 $y = bx + c$는 일차함수가 되고, 그 그래프는 직선이다.'],
          ['The $x^2$ term is what bends the graph: in $y = x^2$ the values $0, 1, 4, 9, 16$ rise by $1, 3, 5, 7$, so the steps themselves keep growing.', '$x^2$항이 그래프를 휘게 하는데, $y = x^2$에서 $0, 1, 4, 9, 16$은 $1, 3, 5, 7$씩 늘어나서 늘어나는 양 자체가 점점 커진다.'],
        ] },
        { kind: 'example', q: ['Which of $y = 3x^2 - 1$, $y = 2x + 5$ and $y = x(x + 1) - x^2$ are quadratic functions?', '$y = 3x^2 - 1$, $y = 2x + 5$, $y = x(x + 1) - x^2$ 중에서 이차함수는 어느 것일까?'], steps: [
          ['$y = 3x^2 - 1$ is quadratic, with $a = 3$, $b = 0$ and $c = -1$, while $y = 2x + 5$ has no $x^2$ term and is linear.', '$y = 3x^2 - 1$은 $a = 3$, $b = 0$, $c = -1$인 이차함수이고, $y = 2x + 5$는 $x^2$항이 없으므로 일차함수이다.'],
          ['Expand the last one first: $x(x + 1) - x^2 = x$, so it is linear too, even though it looked quadratic.', '마지막 식을 먼저 전개하면 $x(x + 1) - x^2 = x$이므로, 이차식처럼 보여도 일차함수이다.'],
        ] },
        { kind: 'check', q: ['For $f(x) = x^2 - 3x + 2$, find $f(-1)$.', '$f(x) = x^2 - 3x + 2$일 때, $f(-1)$의 값을 구하여라.'], a: [
          ['$f(-1) = (-1)^2 - 3 × (-1) + 2 = 1 + 3 + 2 = 6$.', '$f(-1) = (-1)^2 - 3 × (-1) + 2 = 1 + 3 + 2 = 6$.'],
        ] },
      ],
    },
    {
      title: ['The graph of $y = x^2$', '이차함수 $y = x^2$의 그래프'],
      blocks: [
        { kind: 'p', s: [
          ['In $y = x^2$, the inputs $-3, -2, -1, 0, 1, 2, 3$ give $9, 4, 1, 0, 1, 4, 9$; plot the points and join them with a smooth curve.', '$y = x^2$에서 $x$의 값 $-3, -2, -1, 0, 1, 2, 3$에 대한 $y$의 값은 $9, 4, 1, 0, 1, 4, 9$이고, 이 점들을 좌표평면 위에 나타내어 매끄러운 곡선으로 잇는다.'],
        ] },
        { kind: 'figure', w: 260, h: 232, caption: ['The graph of $y = x^2$: each point has a partner reflected across the $y$-axis.', '$y = x^2$의 그래프: 각 점마다 $y$축에 대하여 대칭인 짝이 있다.'], svg: `
          <line class="ln" x1="20" y1="205" x2="236" y2="205"/>
          <line class="ln" x1="130" y1="222" x2="130" y2="12"/>
          <text class="it" x="241" y="209">x</text>
          <text class="it" x="137" y="20">y</text>
          <line class="soft dash" x1="70" y1="25" x2="190" y2="25"/>
          <line class="soft dash" x1="90" y1="125" x2="170" y2="125"/>
          <line class="soft dash" x1="110" y1="185" x2="150" y2="185"/>
          <path class="ln acc none" d="M70 25 Q130 385 190 25"/>
          <circle class="dot" cx="70" cy="25" r="3"/>
          <circle class="dot" cx="90" cy="125" r="3"/>
          <circle class="dot" cx="110" cy="185" r="3"/>
          <circle class="dot acc" cx="130" cy="205" r="3"/>
          <circle class="dot" cx="150" cy="185" r="3"/>
          <circle class="dot" cx="170" cy="125" r="3"/>
          <circle class="dot" cx="190" cy="25" r="3"/>
          <text class="sm" x="64" y="29" text-anchor="end">(−3, 9)</text>
          <text class="sm" x="196" y="29">(3, 9)</text>
          <text class="sm" x="84" y="129" text-anchor="end">(−2, 4)</text>
          <text class="sm" x="176" y="129">(2, 4)</text>
          <text class="sm" x="101" y="189" text-anchor="end">(−1, 1)</text>
          <text class="sm" x="157" y="189">(1, 1)</text>
          <text class="sm" x="136" y="221">vertex (0, 0)</text>` },
        { kind: 'why', s: [
          ['Why is the graph symmetric about the $y$-axis?', '이 그래프는 왜 $y$축에 대하여 대칭일까?'],
          ['A number and its opposite have the same square, $(-x)^2 = x^2$, so $(x, y)$ and $(-x, y)$ are on the graph together.', '어떤 수와 그 수의 부호를 바꾼 수는 제곱이 같아서 $(-x)^2 = x^2$이므로, 점 $(x, y)$와 점 $(-x, y)$는 함께 그래프 위에 있다.'],
          ['Also $x^2$ is never negative, so the graph never dips below the $x$-axis, and its lowest point is $(0, 0)$.', '또 $x^2$은 음수가 될 수 없으므로 그래프는 $x$축 아래로 내려가지 않고, 가장 낮은 점은 $(0, 0)$이다.'],
        ] },
        { kind: 'p', s: [
          ['A curve with this shape is called a **parabola**; a thrown ball flies along one.', '이런 모양의 곡선을 **포물선**이라고 하며, 던진 공이 날아가는 길도 포물선이다.'],
          ['The line of symmetry of a parabola is its **axis**, and the point where the parabola meets its axis is its **vertex**.', '포물선의 대칭축을 포물선의 **축**이라 하고, 포물선과 축의 교점을 포물선의 **꼭짓점**이라고 한다.'],
          ['For $y = x^2$, the vertex is the origin and the axis is the $y$-axis, that is, the line $x = 0$.', '$y = x^2$의 그래프에서 꼭짓점은 원점이고, 축은 $y$축, 즉 직선 $x = 0$이다.'],
          ['The graph **opens upward**: for $x < 0$, $y$ falls as $x$ grows, and for $x > 0$, $y$ rises as $x$ grows.', '이 그래프는 **아래로 볼록**한 모양으로, $x < 0$일 때는 $x$의 값이 증가하면 $y$의 값은 감소하고, $x > 0$일 때는 $x$의 값이 증가하면 $y$의 값도 증가한다.'],
        ] },
        { kind: 'check', q: ['Is the point $(-4, 16)$ on the graph of $y = x^2$, and which point is its mirror image across the $y$-axis?', '점 $(-4, 16)$이 $y = x^2$의 그래프 위에 있는지 알아보고, $y$축에 대하여 이 점과 대칭인 점을 구하여라.'], a: [
          ['Yes, because $(-4)^2 = 16$, and its mirror image $(4, 16)$ is on the graph too.', '$(-4)^2 = 16$이므로 그래프 위에 있고, $y$축에 대하여 대칭인 점 $(4, 16)$도 그래프 위에 있다.'],
        ] },
      ],
    },
    {
      title: ['The graph of $y = ax^2$', '이차함수 $y = ax^2$의 그래프'],
      blocks: [
        { kind: 'p', s: [
          ['At $x = 1, 2, 3$, the function $y = 2x^2$ gives $2, 8, 18$, twice the values $1, 4, 9$ of $y = x^2$.', '$x = 1, 2, 3$일 때 $y = 2x^2$의 값은 $2, 8, 18$로, $y = x^2$의 값 $1, 4, 9$의 두 배이다.'],
          ['So its graph climbs twice as fast and looks narrower, while $y = \\frac{1}{2}x^2$ climbs half as fast and looks wider.', '그래서 그 그래프는 두 배로 빠르게 올라가 폭이 좁아 보이고, $y = \\frac{1}{2}x^2$의 그래프는 절반의 빠르기로 올라가 폭이 넓어 보인다.'],
          ['Every graph of $y = ax^2$ is a parabola with vertex $(0, 0)$ and axis $x = 0$.', '$y = ax^2$의 그래프는 모두 꼭짓점이 $(0, 0)$이고 축의 방정식이 $x = 0$인 포물선이다.'],
        ] },
        { kind: 'figure', w: 300, h: 280, caption: ['The graphs of $y = ax^2$ for $a = 2$, $1$, $\\frac{1}{2}$ and $-1$, drawn on one grid.', '$a = 2$, $1$, $\\frac{1}{2}$, $-1$일 때의 $y = ax^2$의 그래프를 한 좌표평면 위에 그린 것이다.'], svg: `
          <line class="ln" x1="12" y1="140" x2="278" y2="140"/>
          <line class="ln" x1="150" y1="266" x2="150" y2="12"/>
          <text class="it" x="283" y="144">x</text>
          <text class="it" x="157" y="20">y</text>
          <path class="ln none" d="M112.5 27.5 Q150 252.5 187.5 27.5"/>
          <path class="ln none" d="M100 40 Q150 240 200 40"/>
          <path class="ln none" d="M85 55.5 Q150 224.5 215 55.5"/>
          <path class="ln acc none" d="M100 240 Q150 40 200 240"/>
          <circle class="dot" cx="150" cy="140" r="3"/>
          <text class="sm" x="192" y="31">a = 2</text>
          <text class="sm" x="205" y="44">a = 1</text>
          <text class="sm" x="220" y="59">a = 1/2</text>
          <text class="sm" x="205" y="244">a = −1</text>` },
        { kind: 'why', s: [
          ['Why does a negative $a$ turn the parabola upside down?', '$a$가 음수이면 왜 포물선이 뒤집힐까?'],
          ['Each value of $-x^2$ is the opposite of the value of $x^2$, so the point $(x, y)$ on $y = x^2$ becomes $(x, -y)$ on $y = -x^2$.', '$-x^2$의 값은 $x^2$의 값과 부호만 반대이므로, $y = x^2$ 위의 점 $(x, y)$는 $y = -x^2$ 위의 점 $(x, -y)$가 된다.'],
          ['That is a reflection across the $x$-axis, so $y = -x^2$ **opens downward** and its vertex is the highest point.', '즉 두 그래프는 $x$축에 대하여 서로 대칭이므로, $y = -x^2$의 그래프는 **위로 볼록**하고 꼭짓점이 가장 높은 점이 된다.'],
        ] },
        { kind: 'list', s: [
          ['If $a > 0$ the graph opens upward, and if $a < 0$ it opens downward.', '$a > 0$이면 그래프는 아래로 볼록하고, $a < 0$이면 위로 볼록하다.'],
          ['The larger the absolute value of $a$, the narrower the graph.', '$a$의 절댓값이 클수록 그래프의 폭이 좁아진다.'],
        ] },
        { kind: 'check', q: ['Which has the narrowest graph: $y = -3x^2$, $y = 2x^2$ or $y = \\frac{1}{2}x^2$?', '$y = -3x^2$, $y = 2x^2$, $y = \\frac{1}{2}x^2$ 중에서 그래프의 폭이 가장 좁은 것은 어느 것일까?'], a: [
          ['It is $y = -3x^2$, because $-3$ has the largest absolute value; the minus sign only makes it open downward.', '$x^2$의 계수 $-3$의 절댓값이 가장 크므로 $y = -3x^2$이고, 음의 부호는 그래프를 위로 볼록하게 할 뿐이다.'],
        ] },
      ],
    },
    {
      title: ['Moving the graph', '이차함수의 그래프의 평행이동'],
      blocks: [
        { kind: 'p', s: [
          ['For every $x$, the value of $x^2 + 2$ is exactly $2$ more than $x^2$, so the whole graph of $y = x^2$ slides up $2$ without changing shape.', '모든 $x$에 대하여 $x^2 + 2$의 값은 $x^2$보다 꼭 $2$만큼 크므로, $y = x^2$의 그래프 전체가 모양을 그대로 유지한 채 위로 $2$만큼 옮겨진다.'],
          ['Sliding a figure a fixed distance in one direction is a **translation**.', '한 도형을 일정한 방향으로 일정한 거리만큼 옮기는 것을 **평행이동**이라고 한다.'],
          ['In general, $y = ax^2 + q$ is $y = ax^2$ translated by $q$ in the direction of the $y$-axis, with vertex $(0, q)$.', '일반적으로 $y = ax^2 + q$의 그래프는 $y = ax^2$의 그래프를 $y$축의 방향으로 $q$만큼 평행이동한 것이고, 꼭짓점은 $(0, q)$이다.'],
        ] },
        { kind: 'why', s: [
          ['Why does $y = (x - 2)^2$ move to the right, not to the left?', '$y = (x - 2)^2$의 그래프는 왜 왼쪽이 아니라 오른쪽으로 옮겨질까?'],
          ['$x^2$ is $0$ at $x = 0$, but $(x - 2)^2$ is $0$ only when $x - 2 = 0$, that is, at $x = 2$.', '$x^2$은 $x = 0$일 때 $0$이지만, $(x - 2)^2$은 $x - 2 = 0$, 즉 $x = 2$일 때에만 $0$이다.'],
          ['In the same way, $(x - 2)^2$ at $x = t + 2$ gives $t^2$, exactly what $x^2$ gives at $x = t$.', '마찬가지로 $(x - 2)^2$에 $x = t + 2$를 넣으면 $t^2$이 되어, $x^2$에 $x = t$를 넣은 값과 같다.'],
          ['The input must always be $2$ bigger to give the same output, so every point, and the whole graph, moves $2$ to the right.', '같은 값이 나오려면 $x$가 언제나 $2$만큼 커야 하므로, 모든 점이, 즉 그래프 전체가 오른쪽으로 $2$만큼 옮겨진다.'],
        ] },
        { kind: 'p', s: [
          ['So $y = a(x - p)^2$ is $y = ax^2$ translated by $p$ in the direction of the $x$-axis, with vertex $(p, 0)$ and axis $x = p$.', '따라서 $y = a(x - p)^2$의 그래프는 $y = ax^2$의 그래프를 $x$축의 방향으로 $p$만큼 평행이동한 것이고, 꼭짓점은 $(p, 0)$, 축의 방정식은 $x = p$이다.'],
          ['Doing both moves at once moves the vertex to $(p, q)$.', '두 평행이동을 한꺼번에 하면 꼭짓점은 $(p, q)$로 옮겨진다.'],
        ] },
        { kind: 'math', lines: ['y = a(x - p)^2 + q', '\\text{vertex } (p, q), \\text{ axis } x = p'] },
        { kind: 'figure', w: 260, h: 240, caption: ['$y = x^2$ (dashed) moved $2$ to the right and $1$ up is $y = (x - 2)^2 + 1$, whose vertex is $(2, 1)$.', '$y = x^2$의 그래프(점선)를 오른쪽으로 $2$만큼, 위로 $1$만큼 평행이동하면 꼭짓점이 $(2, 1)$인 $y = (x - 2)^2 + 1$의 그래프가 된다.'], svg: `
          <line class="ln" x1="12" y1="200" x2="236" y2="200"/>
          <line class="ln" x1="80" y1="218" x2="80" y2="14"/>
          <text class="it" x="241" y="204">x</text>
          <text class="it" x="87" y="22">y</text>
          <line class="soft dash" x1="130" y1="214" x2="130" y2="18"/>
          <path class="ln dash none" d="M20 56 Q80 344 140 56"/>
          <path class="ln acc none" d="M70 31 Q130 319 190 31"/>
          <circle class="dot" cx="80" cy="200" r="3"/>
          <circle class="dot acc" cx="130" cy="175" r="3"/>
          <text class="sm" x="86" y="214">(0, 0)</text>
          <text class="sm" x="136" y="190">(2, 1)</text>
          <text class="sm" x="136" y="30">x = 2</text>` },
        { kind: 'example', q: ['Find the vertex and the axis of $y = -2(x + 1)^2 + 3$.', '$y = -2(x + 1)^2 + 3$의 그래프의 꼭짓점의 좌표와 축의 방정식을 구하여라.'], steps: [
          ['Write $x + 1$ as $x - (-1)$: then $p = -1$ and $q = 3$.', '$x + 1 = x - (-1)$이므로 $p = -1$, $q = 3$이다.'],
          ['The vertex is $(-1, 3)$ and the axis is $x = -1$, and since $a = -2 < 0$ the graph opens downward.', '꼭짓점의 좌표는 $(-1, 3)$, 축의 방정식은 $x = -1$이고, $a = -2 < 0$이므로 그래프는 위로 볼록하다.'],
        ] },
        { kind: 'check', q: ['Find the vertex and the axis of $y = 3(x - 4)^2 - 5$.', '$y = 3(x - 4)^2 - 5$의 그래프의 꼭짓점의 좌표와 축의 방정식을 구하여라.'], a: [
          ['The vertex is $(4, -5)$ and the axis is $x = 4$.', '꼭짓점의 좌표는 $(4, -5)$이고 축의 방정식은 $x = 4$이다.'],
        ] },
      ],
    },
    {
      title: ['The graph of $y = ax^2 + bx + c$', '이차함수 $y = ax^2 + bx + c$의 그래프'],
      blocks: [
        { kind: 'p', s: [
          ['The form $y = a(x - p)^2 + q$ shows the vertex at a glance, but functions often come as $y = ax^2 + bx + c$.', '$y = a(x - p)^2 + q$ 꼴에서는 꼭짓점이 한눈에 보이지만, 이차함수는 흔히 $y = ax^2 + bx + c$ 꼴로 주어진다.'],
          ['To change the form, complete the square, just as you did to solve quadratic equations in Chapter 23.', '꼴을 바꾸려면 23단원에서 이차방정식을 풀 때처럼 완전제곱식을 만든다.'],
        ] },
        { kind: 'why', s: [
          ['Why add and subtract the square of half the coefficient of $x$?', '왜 $x$의 계수의 절반을 제곱한 수를 더하고 빼는 것일까?'],
          ['Since $(x + k)^2 = x^2 + 2kx + k^2$, adding $k^2$ to $x^2 + 2kx$ makes a perfect square.', '$(x + k)^2 = x^2 + 2kx + k^2$이므로 $x^2 + 2kx$에 $k^2$을 더하면 완전제곱식이 된다.'],
          ['Subtracting the same $k^2$ right away leaves the function unchanged.', '곧바로 같은 $k^2$을 빼 주면 함수는 달라지지 않는다.'],
          ['Also, at $x = 0$ every term with $x$ vanishes, so the graph crosses the $y$-axis at $(0, c)$: the **y-intercept** is $c$.', '또 $x = 0$이면 $x$가 있는 항이 모두 $0$이 되어 그래프는 $y$축과 점 $(0, c)$에서 만나므로 **$y$절편**은 $c$이다.'],
        ] },
        { kind: 'example', q: ['Find the vertex of $y = 2x^2 - 8x + 5$ and sketch its graph.', '$y = 2x^2 - 8x + 5$의 그래프의 꼭짓점을 구하고, 그래프를 그려라.'], steps: [
          ['Take $2$ out of the $x$ terms, then add and subtract $4$ inside the brackets: $y = 2(x^2 - 4x + 4 - 4) + 5$.', '$x$가 있는 항을 $2$로 묶고 괄호 안에 $4$를 더하고 빼면 $y = 2(x^2 - 4x + 4 - 4) + 5$이다.'],
          ['The $-4$ is inside the brackets, so it comes out as $2 × (-4) = -8$: $y = 2(x - 2)^2 - 8 + 5 = 2(x - 2)^2 - 3$.', '괄호 안의 $-4$는 괄호 밖으로 나오면 $2 × (-4) = -8$이 되므로 $y = 2(x - 2)^2 - 8 + 5 = 2(x - 2)^2 - 3$이다.'],
          ['The vertex is $(2, -3)$, the axis is $x = 2$, and the graph opens upward since $a = 2 > 0$.', '꼭짓점의 좌표는 $(2, -3)$, 축의 방정식은 $x = 2$이고, $a = 2 > 0$이므로 그래프는 아래로 볼록하다.'],
          ['It crosses the $y$-axis at $(0, 5)$, and by symmetry about $x = 2$ it also passes through $(4, 5)$; draw the parabola through these three points.', '그래프는 $y$축과 점 $(0, 5)$에서 만나고, 축 $x = 2$에 대하여 이 점과 대칭인 점 $(4, 5)$도 지나므로 꼭짓점과 이 두 점을 지나는 포물선을 그리면 된다.'],
        ] },
        { kind: 'check', q: ['Find the vertex and the $y$-intercept of $y = -x^2 + 4x - 1$.', '$y = -x^2 + 4x - 1$의 그래프의 꼭짓점의 좌표와 $y$절편을 구하여라.'], a: [
          ['$y = -(x^2 - 4x + 4 - 4) - 1 = -(x - 2)^2 + 3$, so the vertex is $(2, 3)$, and the $y$-intercept is the constant term, $-1$.', '$y = -(x^2 - 4x + 4 - 4) - 1 = -(x - 2)^2 + 3$이므로 꼭짓점의 좌표는 $(2, 3)$이고, $y$절편은 상수항인 $-1$이다.'],
        ] },
      ],
    },
    {
      title: ['Reading the signs, and finding the function', '그래프로 부호 알기와 이차함수의 식 구하기'],
      blocks: [
        { kind: 'list', s: [
          ['$a$ is positive if the graph opens upward and negative if it opens downward.', '그래프가 아래로 볼록하면 $a$는 양수, 위로 볼록하면 음수이다.'],
          ['$c$ is positive if the graph crosses the $y$-axis above the origin and negative if below.', '그래프가 $y$축과 원점보다 위에서 만나면 $c$는 양수, 아래에서 만나면 음수이다.'],
          ['$a$ and $b$ have the same sign if the axis is left of the $y$-axis, and opposite signs if it is to the right.', '축이 $y$축의 왼쪽에 있으면 $a$와 $b$는 같은 부호, 오른쪽에 있으면 다른 부호이다.'],
        ] },
        { kind: 'why', s: [
          ['Why does the axis show the sign of $b$?', '왜 축의 위치로 $b$의 부호를 알 수 있을까?'],
          ['Completing the square in general gives $y = a(x + \\frac{b}{2a})^2 + c - \\frac{b^2}{4a}$, so the axis is $x = -\\frac{b}{2a}$.', '일반적으로 완전제곱식으로 고치면 $y = a(x + \\frac{b}{2a})^2 + c - \\frac{b^2}{4a}$이므로 축의 방정식은 $x = -\\frac{b}{2a}$이다.'],
          ['If $a$ and $b$ have the same sign, $-\\frac{b}{2a}$ is negative and the axis lies left of the $y$-axis; if not, it lies to the right.', '$a$와 $b$의 부호가 같으면 $-\\frac{b}{2a}$가 음수이므로 축은 $y$축의 왼쪽에 있고, 다르면 오른쪽에 있다.'],
        ] },
        { kind: 'p', s: [
          ['To find a function from its graph, start from the vertex $(p, q)$ with $y = a(x - p)^2 + q$; one more point then fixes $a$.', '그래프에서 이차함수의 식을 구할 때는 꼭짓점 $(p, q)$를 이용하여 $y = a(x - p)^2 + q$로 놓고, 다른 한 점으로 $a$를 정한다.'],
        ] },
        { kind: 'example', q: ['Find the quadratic function whose graph has vertex $(1, -2)$ and passes through $(3, 6)$.', '꼭짓점의 좌표가 $(1, -2)$이고 점 $(3, 6)$을 지나는 포물선을 그래프로 하는 이차함수의 식을 구하여라.'], steps: [
          ['The vertex gives $y = a(x - 1)^2 - 2$, and putting in $(3, 6)$ gives $6 = a × 2^2 - 2$, so $4a = 8$ and $a = 2$.', '꼭짓점이 $(1, -2)$이므로 $y = a(x - 1)^2 - 2$로 놓고 $(3, 6)$을 대입하면 $6 = a × 2^2 - 2$이므로 $4a = 8$, $a = 2$이다.'],
          ['So $y = 2(x - 1)^2 - 2$, which expands to $y = 2x^2 - 4x$.', '따라서 $y = 2(x - 1)^2 - 2$이고, 전개하면 $y = 2x^2 - 4x$이다.'],
        ] },
        { kind: 'check', q: ['A parabola opens downward, its axis is left of the $y$-axis, and it crosses the $y$-axis above the origin; find the signs of $a$, $b$ and $c$.', '포물선이 위로 볼록하고, 축이 $y$축의 왼쪽에 있으며, $y$축과 원점보다 위에서 만날 때 $a$, $b$, $c$의 부호를 구하여라.'], a: [
          ['$a < 0$ and $c > 0$, and $b < 0$ because $b$ has the same sign as $a$.', '$a < 0$, $c > 0$이고, $b$는 $a$와 부호가 같으므로 $b < 0$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['quadratic function', '이차함수'],
    ['parabola', '포물선'],
    ['axis', '축'],
    ['vertex', '꼭짓점'],
    ['opens upward', '아래로 볼록'],
    ['opens downward', '위로 볼록'],
    ['translation', '평행이동'],
    ['y-intercept', 'y절편'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 9–12 Math, Algebra 1, Unit 6: Introduction to Quadratic Functions', url: 'https://im.kendallhunt.com/HS/students/1/6/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 10.5 Graphing Quadratic Equations in Two Variables', url: 'https://openstax.org/books/elementary-algebra-2e/pages/10-5-graphing-quadratic-equations-in-two-variables', licence: 'CC BY-NC-SA 4.0' },
  ],
};
