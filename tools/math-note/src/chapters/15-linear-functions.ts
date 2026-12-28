import type { Chapter } from '../types';

// Written for Math Note. Adapts IM 6–8 Math 8.5 (functions as one output for each input), 8.2 (slope triangles) and
// 8.3 (slope and vertical intercept). Further study: OpenStax Elementary Algebra 2e 4.3–4.6.
export const chapter: Chapter = {
  id: 'linear-functions',
  bigIdea: [
    'A linear function changes $y$ by the same amount each time $x$ grows by $1$, so its graph is a straight line fixed by its slope and its y-intercept.',
    '일차함수는 $x$가 $1$만큼 커질 때마다 $y$가 같은 양만큼 변하므로, 그 그래프는 기울기와 y절편으로 정해지는 직선이다.',
  ],
  sections: [
    {
      title: ['Functions: one input, one output', '함수의 뜻과 함숫값'],
      blocks: [
        { kind: 'p', s: [
          ['A pencil costs $500$ won, so $x$ pencils cost $y = 500x$ won.', '연필 한 자루가 $500$원이면 연필 $x$자루의 값은 $y = 500x$원이다.'],
          ['Once you choose $x$, the value of $y$ is fixed: $3$ pencils always cost $1500$ won.', '$x$의 값을 정하면 $y$의 값이 정해지는데, 예를 들어 연필 $3$자루는 언제나 $1500$원이다.'],
          ['When each value of $x$ fixes exactly one value of $y$, we say that $y$ is a **function** of $x$.', '$x$의 값이 변함에 따라 $y$의 값이 오직 하나씩 정해질 때, $y$를 $x$의 **함수**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['A function is useful because it predicts: know $x$, and you know $y$.', '함수는 $x$를 알면 $y$를 알 수 있게 해 주므로 쓸모가 있다.'],
          ['If one $x$ could give two values of $y$, or none, the rule could not tell you what to expect, so it would not be a function.', '하나의 $x$에 $y$의 값이 두 개이거나 하나도 없다면 무엇이 나올지 알 수 없으므로 함수가 아니다.'],
        ] },
        { kind: 'list', s: [
          ['If $y$ is the number of factors of the natural number $x$, each $x$ gives one $y$ (for $x = 6$, $y = 4$), so $y$ is a function of $x$.', '자연수 $x$의 약수의 개수를 $y$라 하면 $x$마다 $y$가 하나씩 정해지므로($x = 6$이면 $y = 4$) $y$는 $x$의 함수이다.'],
          ['If $y$ is a factor of the natural number $x$, then for $x = 6$, $y$ can be $1$, $2$, $3$ or $6$, so $y$ is not a function of $x$.', '자연수 $x$의 약수를 $y$라 하면 $x = 6$일 때 $y$는 $1$, $2$, $3$, $6$이 될 수 있으므로 $y$는 $x$의 함수가 아니다.'],
        ] },
        { kind: 'p', s: [
          ['When $y$ is a function of $x$, we write $y = f(x)$, read “$f$ of $x$”.', '$y$가 $x$의 함수일 때 이것을 $y = f(x)$로 나타내고, 영어로는 “$f$ of $x$”라고 읽는다.'],
          ['The value of $f(x)$ at a given $x$ is the **function value**: for $f(x) = 500x$, $f(3) = 1500$.', '$x$의 값에 따라 정해지는 $f(x)$의 값을 **함숫값**이라 하며, 예를 들어 $f(x) = 500x$이면 $f(3) = 1500$이다.'],
        ] },
        { kind: 'example', q: ['For $f(x) = -2x + 5$, find $f(3)$ and $f(-1)$.', '$f(x) = -2x + 5$일 때 $f(3)$과 $f(-1)$의 값을 구하여라.'], steps: [
          ['$f(3)$ is not $f$ times $3$: put $3$ in place of $x$, so $f(3) = -2 × 3 + 5 = -1$.', '$f(3)$은 $f$와 $3$의 곱이 아니라 $x$ 자리에 $3$을 넣은 값이므로 $f(3) = -2 × 3 + 5 = -1$이다.'],
          ['$f(-1) = -2 × (-1) + 5 = 7$', '$f(-1) = -2 × (-1) + 5 = 7$'],
        ] },
        { kind: 'check', q: ['For $f(x) = \\frac{12}{x}$, find $f(4) + f(-6)$.', '$f(x) = \\frac{12}{x}$일 때 $f(4) + f(-6)$의 값을 구하여라.'], a: [
          ['$f(4) = 3$ and $f(-6) = -2$, so the sum is $1$.', '$f(4) = 3$, $f(-6) = -2$이므로 그 합은 $1$이다.'],
        ] },
      ],
    },
    {
      title: ['Linear functions and their graphs', '일차함수와 그 그래프'],
      blocks: [
        { kind: 'p', s: [
          ['If $y = ax + b$, where $a$ and $b$ are constants and $a ≠ 0$, then $y$ is a **linear function** of $x$.', '$y = ax + b$ ($a$, $b$는 상수, $a ≠ 0$)일 때 $y$를 $x$의 **일차함수**라고 한다.'],
          ['So $y = 2x + 3$ and $y = -x$ are linear functions, but $y = 5$ and $y = \\frac{1}{x}$ are not.', '따라서 $y = 2x + 3$, $y = -x$는 일차함수이지만 $y = 5$, $y = \\frac{1}{x}$은 일차함수가 아니다.'],
        ] },
        { kind: 'math', lines: ['y = 2x: (-1, -2), (0, 0), (1, 2), (2, 4)', 'y = 2x + 3: (-1, 1), (0, 3), (1, 5), (2, 7)'] },
        { kind: 'why', s: [
          ['For the same $x$, the value of $2x + 3$ is always $3$ more than the value of $2x$.', '같은 $x$의 값에 대하여 $2x + 3$의 값은 언제나 $2x$의 값보다 $3$만큼 크다.'],
          ['So each point of the graph of $y = 2x$ moves straight up $3$ to land on the graph of $y = 2x + 3$.', '그래서 $y = 2x$의 그래프 위의 점을 모두 위로 $3$만큼 옮기면 $y = 2x + 3$의 그래프가 된다.'],
          ['Moving a whole figure the same distance in one direction is called a **translation**, and it keeps a straight line straight.', '한 도형을 일정한 방향으로 일정한 거리만큼 옮기는 것을 **평행이동**이라 하며, 평행이동해도 직선은 그대로 직선이다.'],
          ['The graph of $y = 2x$ is a straight line through the origin, so the graph of $y = 2x + 3$ is a straight line too.', '$y = 2x$의 그래프는 원점을 지나는 직선이므로 $y = 2x + 3$의 그래프도 직선이다.'],
        ] },
        { kind: 'figure', w: 220, h: 230, caption: ['Every point of $y = 2x$ moves up $3$ to give the graph of $y = 2x + 3$.', '$y = 2x$의 그래프 위의 모든 점을 위로 $3$만큼 옮기면 $y = 2x + 3$의 그래프가 된다.'], svg: `
          <path class="soft" d="M20 20V200M40 20V200M60 20V200M80 20V200M120 20V200M140 20V200M160 20V200M180 20V200M20 20H180M20 40H180M20 60H180M20 80H180M20 100H180M20 120H180M20 160H180M20 180H180M20 200H180"/>
          <line class="ln" x1="14" y1="140" x2="192" y2="140"/>
          <line class="ln" x1="100" y1="206" x2="100" y2="16"/>
          <text class="it" x="200" y="144">x</text>
          <text class="it" x="107" y="22">y</text>
          <text class="lbl" x="104" y="154">O</text>
          <line class="ln" x1="70" y1="200" x2="160" y2="20"/>
          <line class="acc" x1="40" y1="200" x2="130" y2="20"/>
          <line class="acc dash" x1="80" y1="178" x2="80" y2="124"/>
          <polyline class="acc none" points="76,129 80,122 84,129"/>
          <line class="acc dash" x1="120" y1="98" x2="120" y2="44"/>
          <polyline class="acc none" points="116,49 120,42 124,49"/>
          <circle class="dot" cx="100" cy="140" r="3"/>
          <circle class="dot acc" cx="100" cy="80" r="3"/>
          <text class="sm" x="92" y="44" text-anchor="end">y = 2x + 3</text>
          <text class="sm" x="128" y="128">y = 2x</text>` },
        { kind: 'p', s: [
          ['The graph of $y = ax + b$ is the graph of $y = ax$ translated by $b$ along the $y$-axis: up if $b > 0$ and down if $b < 0$.', '일차함수 $y = ax + b$의 그래프는 $y = ax$의 그래프를 $y$축의 방향으로 $b$만큼 평행이동한 직선이며, $b > 0$이면 위로, $b < 0$이면 아래로 옮긴 것이다.'],
        ] },
        { kind: 'check', q: ['The graph of $y = -3x$ is translated by $-2$ along the $y$-axis; what is the new function, and is $(1, -5)$ on its graph?', '$y = -3x$의 그래프를 $y$축의 방향으로 $-2$만큼 평행이동한 그래프의 식을 구하고, 점 $(1, -5)$가 그 위에 있는지 알아보아라.'], a: [
          ['It is $y = -3x - 2$, and $(1, -5)$ is on it, since $-3 × 1 - 2 = -5$.', '식은 $y = -3x - 2$이고, $-3 × 1 - 2 = -5$이므로 점 $(1, -5)$는 그 위에 있다.'],
        ] },
      ],
    },
    {
      title: ['Intercepts and slope', 'x절편, y절편과 기울기'],
      blocks: [
        { kind: 'p', s: [
          ['The $x$-coordinate of the point where a graph meets the $x$-axis is its **x-intercept**, and the $y$-coordinate of the point where it meets the $y$-axis is its **y-intercept**.', '그래프가 $x$축과 만나는 점의 $x$좌표를 **x절편**, $y$축과 만나는 점의 $y$좌표를 **y절편**이라고 한다.'],
          ['Points on the $x$-axis have $y = 0$, so put $y = 0$ to find the x-intercept; likewise put $x = 0$ for the y-intercept.', '$x$축 위의 점은 $y = 0$이므로 x절편은 $y = 0$을 대입하여 구하고, 마찬가지로 y절편은 $x = 0$을 대입하여 구한다.'],
          ['For $y = 2x - 6$, $0 = 2x - 6$ gives the x-intercept $3$, and the y-intercept is $-6$; for $y = ax + b$ it is always $b$.', '$y = 2x - 6$에서 $0 = 2x - 6$을 풀면 x절편은 $3$이고 y절편은 $-6$이며, $y = ax + b$의 y절편은 언제나 $b$이다.'],
        ] },
        { kind: 'p', s: [
          ['On the graph of $y = 2x + 1$, as $x$ goes from $1$ to $4$, $y$ goes from $3$ to $9$.', '$y = 2x + 1$의 그래프에서 $x$의 값이 $1$에서 $4$까지 변하면 $y$의 값은 $3$에서 $9$까지 변한다.'],
          ['The **slope** of a line is the change in $y$ divided by the change in $x$.', '$x$의 값의 증가량에 대한 $y$의 값의 증가량의 비율을 그 직선의 **기울기**라고 한다.'],
        ] },
        { kind: 'math', lines: ['\\text{slope} = \\frac{\\text{change in } y}{\\text{change in } x} = \\frac{9 - 3}{4 - 1} = 2'] },
        { kind: 'why', s: [
          ['In $y = ax + b$, when $x$ grows by $1$, $ax$ grows by $a$ and $b$ stays put, so $y$ grows by exactly $a$.', '$y = ax + b$에서 $x$가 $1$만큼 커지면 $ax$는 $a$만큼 커지고 $b$는 그대로이므로, $y$는 정확히 $a$만큼 커진다.'],
          ['If $x$ grows by $n$, $y$ grows by $n × a$, so the ratio is $\\frac{n × a}{n} = a$ wherever you start.', '$x$가 $n$만큼 커지면 $y$는 $n × a$만큼 커지므로, 어디서 시작하든 그 비율은 $\\frac{n × a}{n} = a$이다.'],
          ['In the picture, the big triangle is the small one enlarged three times, so the ratio of up to across stays the same.', '그림에서 큰 직각삼각형은 작은 것을 세 배로 확대한 것이므로 세로 길이와 가로 길이의 비가 같다.'],
          ['So between any two points of the graph of $y = ax + b$, the slope is $a$, the coefficient of $x$.', '따라서 $y = ax + b$의 그래프에서는 어느 두 점 사이에서나 기울기가 $x$의 계수 $a$이다.'],
        ] },
        { kind: 'figure', w: 200, h: 230, caption: ['On a line of slope $2$, the ratio of up to across is $\\frac{2}{1} = \\frac{6}{3} = 2$ in both triangles.', '기울기가 $2$인 직선 위의 작은 직각삼각형과 큰 직각삼각형에서 세로와 가로의 비는 모두 $\\frac{2}{1} = \\frac{6}{3} = 2$이다.'], svg: `
          <line class="ln" x1="54" y1="216" x2="150" y2="24"/>
          <polygon class="acc none" points="66,192 82,192 82,160"/>
          <polygon class="acc none" points="98,128 146,128 146,32"/>
          <polyline class="soft none" points="76,192 76,186 82,186"/>
          <polyline class="soft none" points="140,128 140,122 146,122"/>
          <text class="sm" x="74" y="207" text-anchor="middle">1</text>
          <text class="sm" x="88" y="180">2</text>
          <text class="sm" x="122" y="143" text-anchor="middle">3</text>
          <text class="sm" x="152" y="84">6</text>` },
        { kind: 'example', q: ['Find the slope of the line through $(-1, 4)$ and $(3, -4)$.', '두 점 $(-1, 4)$, $(3, -4)$를 지나는 직선의 기울기를 구하여라.'], steps: [
          ['The change in $x$ is $3 - (-1) = 4$, and the change in $y$ is $-4 - 4 = -8$.', '$x$의 값의 증가량은 $3 - (-1) = 4$이고, $y$의 값의 증가량은 $-4 - 4 = -8$이다.'],
          ['So the slope is $\\frac{-8}{4} = -2$; subtract in the same order on top and bottom.', '따라서 기울기는 $\\frac{-8}{4} = -2$이며, 분자와 분모에서 빼는 순서를 같게 해야 한다.'],
        ] },
        { kind: 'check', q: ['For $y = -\\frac{2}{3}x + 4$, find the slope, the x-intercept and the y-intercept.', '$y = -\\frac{2}{3}x + 4$의 그래프의 기울기, x절편, y절편을 구하여라.'], a: [
          ['The slope is $-\\frac{2}{3}$ and the y-intercept is $4$, and $0 = -\\frac{2}{3}x + 4$ gives the x-intercept $6$.', '기울기는 $-\\frac{2}{3}$, y절편은 $4$이고, $0 = -\\frac{2}{3}x + 4$에서 x절편은 $6$이다.'],
        ] },
      ],
    },
    {
      title: ['Drawing the graph and reading its shape', '일차함수의 그래프 그리기와 성질'],
      blocks: [
        { kind: 'p', s: [
          ['Two points fix a straight line, so you can draw the graph from any two points, from the two intercepts, or from the y-intercept and the slope.', '두 점이 직선 하나를 정하므로, 그래프는 아무 두 점이나 x절편과 y절편, 또는 y절편과 기울기를 이용하여 그릴 수 있다.'],
        ] },
        { kind: 'example', q: ['Draw the graph of $y = \\frac{2}{3}x - 2$.', '$y = \\frac{2}{3}x - 2$의 그래프를 그려라.'], steps: [
          ['The y-intercept is $-2$, so start at $(0, -2)$; the slope $\\frac{2}{3}$ means $3$ right and $2$ up, reaching $(3, 0)$.', 'y절편이 $-2$이므로 점 $(0, -2)$에서 시작하고, 기울기가 $\\frac{2}{3}$이므로 오른쪽으로 $3$, 위로 $2$만큼 가면 점 $(3, 0)$에 이른다.'],
          ['Draw the line through the two points; $(3, 0)$ also shows that the x-intercept is $3$.', '두 점을 지나는 직선을 그리면 되고, 점 $(3, 0)$에서 x절편이 $3$임도 알 수 있다.'],
        ] },
        { kind: 'figure', w: 200, h: 190, caption: ['From the y-intercept $-2$, go $3$ right and $2$ up to reach the x-intercept $3$.', 'y절편 $-2$에서 오른쪽으로 $3$, 위로 $2$만큼 가면 x절편 $3$에 이른다.'], svg: `
          <path class="soft" d="M20 30V170M40 30V170M80 30V170M100 30V170M120 30V170M140 30V170M160 30V170M20 30H160M20 50H160M20 70H160M20 110H160M20 130H160M20 150H160M20 170H160"/>
          <line class="ln" x1="14" y1="90" x2="172" y2="90"/>
          <line class="ln" x1="60" y1="178" x2="60" y2="22"/>
          <text class="it" x="180" y="94">x</text>
          <text class="it" x="66" y="24">y</text>
          <text class="lbl" x="54" y="104" text-anchor="end">O</text>
          <line class="acc" x1="30" y1="150" x2="150" y2="70"/>
          <line class="ln dash" x1="60" y1="130" x2="120" y2="130"/>
          <line class="ln dash" x1="120" y1="130" x2="120" y2="90"/>
          <circle class="dot" cx="60" cy="130" r="3"/>
          <circle class="dot" cx="120" cy="90" r="3"/>
          <text class="sm" x="90" y="145" text-anchor="middle">3</text>
          <text class="sm" x="126" y="114">2</text>
          <text class="sm" x="54" y="127" text-anchor="end">−2</text>
          <text class="sm" x="116" y="84" text-anchor="end">3</text>` },
        { kind: 'list', s: [
          ['If $a > 0$, the line rises to the right, and if $a < 0$, it falls to the right.', '$a > 0$이면 오른쪽 위로 향하는 직선이고, $a < 0$이면 오른쪽 아래로 향하는 직선이다.'],
          ['The larger $|a|$ is, the steeper the line, and the closer it lies to the $y$-axis.', '$|a|$가 클수록 직선이 가팔라져 $y$축에 가까워진다.'],
          ['If $b > 0$, the line meets the $y$-axis above the origin, and if $b < 0$, below it.', '$b > 0$이면 $y$축과 원점의 위쪽에서 만나고, $b < 0$이면 아래쪽에서 만난다.'],
        ] },
        { kind: 'why', s: [
          ['The slope is how much $y$ changes when $x$ grows by $1$: a positive change rises, a negative one falls, and a bigger change, ignoring its sign, is steeper.', '기울기는 $x$가 $1$만큼 커질 때 $y$가 변하는 양이므로, 양수이면 올라가고 음수이면 내려가며 그 절댓값이 클수록 가파르다.'],
          ['Two lines with the same slope change by the same amount each time $x$ grows by $1$, so the vertical gap between them never changes.', '기울기가 같은 두 직선은 $x$가 $1$만큼 커질 때마다 똑같이 변하므로, 두 직선 사이의 세로 간격이 변하지 않는다.'],
          ['So they are **parallel**, or the same line if their y-intercepts are also equal.', '따라서 두 직선은 서로 **평행**하거나, y절편까지 같으면 일치한다.'],
        ] },
        { kind: 'check', q: ['Which two of $y = 3x - 1$, $y = -3x + 2$ and $y = 3x + 5$ have parallel graphs?', '$y = 3x - 1$, $y = -3x + 2$, $y = 3x + 5$ 중에서 그래프가 서로 평행한 두 일차함수는 어느 것일까?'], a: [
          ['$y = 3x - 1$ and $y = 3x + 5$, with the same slope $3$ and different y-intercepts.', '기울기가 $3$으로 같고 y절편이 다른 $y = 3x - 1$과 $y = 3x + 5$이다.'],
        ] },
      ],
    },
    {
      title: ['Finding the equation of a line', '일차함수의 식 구하기'],
      blocks: [
        { kind: 'p', s: [
          ['To write $y = ax + b$ from the slope and one point, put the slope in for $a$ and the point in for $x$ and $y$, then solve for $b$.', '기울기와 한 점을 알 때 $y = ax + b$의 식을 구하려면, $a$에 기울기를, $x$, $y$에 그 점의 좌표를 대입하여 $b$를 구한다.'],
          ['For slope $3$ through $(2, 1)$, $1 = 3 × 2 + b$ gives $b = -5$, so $y = 3x - 5$.', '기울기가 $3$이고 점 $(2, 1)$을 지나면 $1 = 3 × 2 + b$에서 $b = -5$이므로 $y = 3x - 5$이다.'],
        ] },
        { kind: 'why', s: [
          ['Every point on the line makes $y = ax + b$ true, so its coordinates turn the equation into one with only $b$ unknown.', '직선 위의 점은 모두 $y = ax + b$를 참이 되게 하므로, 그 좌표를 대입하면 $b$만 모르는 방정식이 된다.'],
          ['If you know two points instead, first find the slope from them, and you are back to a slope and one point.', '두 점을 알 때는 먼저 두 점으로 기울기를 구하면, 기울기와 한 점을 아는 경우가 된다.'],
        ] },
        { kind: 'example', q: ['Find the linear function whose graph passes through $(1, 5)$ and $(3, 1)$.', '그래프가 두 점 $(1, 5)$, $(3, 1)$을 지나는 일차함수의 식을 구하여라.'], steps: [
          ['The slope is $\\frac{1 - 5}{3 - 1} = -2$, so $y = -2x + b$.', '기울기는 $\\frac{1 - 5}{3 - 1} = -2$이므로 $y = -2x + b$이다.'],
          ['Putting in $(1, 5)$ gives $5 = -2 + b$, so $b = 7$ and $y = -2x + 7$.', '$(1, 5)$를 대입하면 $5 = -2 + b$이므로 $b = 7$이고, $y = -2x + 7$이다.'],
          ['Check with the other point: $-2 × 3 + 7 = 1$.', '다른 점으로 확인하면 $-2 × 3 + 7 = 1$이다.'],
        ] },
        { kind: 'check', q: ['Find the linear function whose graph has x-intercept $4$ and y-intercept $-2$.', 'x절편이 $4$이고 y절편이 $-2$인 일차함수의 식을 구하여라.'], a: [
          ['The graph passes through $(4, 0)$ and $(0, -2)$, so the slope is $\\frac{-2 - 0}{0 - 4} = \\frac{1}{2}$ and $y = \\frac{1}{2}x - 2$.', '그래프가 두 점 $(4, 0)$, $(0, -2)$를 지나므로 기울기는 $\\frac{-2 - 0}{0 - 4} = \\frac{1}{2}$이고 $y = \\frac{1}{2}x - 2$이다.'],
        ] },
      ],
    },
    {
      title: ['Linear functions in real life', '일차함수의 활용'],
      blocks: [
        { kind: 'p', s: [
          ['When one amount changes by the same step each time another grows by $1$, a linear function describes it: the starting amount is $b$ and the step is the slope $a$.', '한 양이 $1$만큼 늘 때마다 다른 양이 일정하게 변하면 일차함수로 나타낼 수 있고, 처음의 양이 $b$, 일정하게 변하는 양이 기울기 $a$이다.'],
        ] },
        { kind: 'why', s: [
          ['A change that is the same for every step of $1$ is exactly what a slope is, so the graph must be a straight line.', '$1$만큼씩 늘 때마다 같은 양만큼 변한다는 것이 바로 기울기의 뜻이므로, 그래프는 직선이 될 수밖에 없다.'],
          ['Words like “each”, “every” and “per” in a story often point to the slope.', '문제 속의 “~마다”, “~씩” 같은 말은 흔히 기울기를 알려 준다.'],
        ] },
        { kind: 'example', q: ['The ground is at $20$°C, and the air gets $6$°C colder for every $1$ km up; find the temperature $2.5$ km up, and the height where it is $-4$°C.', '지면의 기온이 $20$°C이고 $1$ km 높아질 때마다 $6$°C씩 내려갈 때, 높이 $2.5$ km에서의 기온과 기온이 $-4$°C인 곳의 높이를 구하여라.'], steps: [
          ['At $x$ km up the temperature is $y$°C, where $y = -6x + 20$.', '높이가 $x$ km인 곳의 기온을 $y$°C라 하면 $y = -6x + 20$이다.'],
          ['At $x = 2.5$, $y = -15 + 20 = 5$, so it is $5$°C.', '$x = 2.5$이면 $y = -15 + 20 = 5$이므로 기온은 $5$°C이다.'],
          ['For $y = -4$, $-6x + 20 = -4$ gives $x = 4$, so it is $4$ km up.', '$y = -4$이면 $-6x + 20 = -4$에서 $x = 4$이므로 높이는 $4$ km이다.'],
        ] },
        { kind: 'check', q: ['A candle $30$ cm tall burns down $0.4$ cm a minute; how tall is it after $20$ minutes, and when is it $10$ cm tall?', '길이가 $30$ cm인 양초가 1분마다 $0.4$ cm씩 짧아질 때, $20$분 후의 길이와 길이가 $10$ cm가 되는 때를 구하여라.'], a: [
          ['After $x$ minutes it is $30 - 0.4x$ cm, so $22$ cm after $20$ minutes, and $30 - 0.4x = 10$ gives $x = 50$ minutes.', '$x$분 후의 길이는 $30 - 0.4x$ cm이므로 $20$분 후에는 $22$ cm이고, $30 - 0.4x = 10$에서 $x = 50$, 즉 $50$분 후에 $10$ cm가 된다.'],
        ] },
        { kind: 'check', q: ['A phone plan costs $15000$ won a month plus $100$ won for each minute of calls; what is the bill for $120$ minutes?', '한 달 기본요금이 $15000$원이고 통화 1분마다 $100$원이 더해지는 요금제에서 $120$분 통화했을 때의 요금을 구하여라.'], a: [
          ['For $x$ minutes the bill is $y = 100x + 15000$ won, so it is $100 × 120 + 15000 = 27000$ won.', '$x$분 통화했을 때의 요금을 $y$원이라 하면 $y = 100x + 15000$이므로 $100 × 120 + 15000 = 27000$원이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['function', '함수'],
    ['function value', '함숫값'],
    ['linear function', '일차함수'],
    ['translation', '평행이동'],
    ['x-intercept', 'x절편'],
    ['y-intercept', 'y절편'],
    ['slope', '기울기'],
    ['parallel', '평행'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 5: Functions and Volume', url: 'https://im.kendallhunt.com/MS/students/3/5/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 2: Dilations, Similarity, and Introducing Slope', url: 'https://im.kendallhunt.com/MS/students/3/2/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 3: Linear Relationships', url: 'https://im.kendallhunt.com/MS/students/3/3/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 4.3 Graph with Intercepts', url: 'https://openstax.org/books/elementary-algebra-2e/pages/4-3-graph-with-intercepts', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 4.4 Understand Slope of a Line', url: 'https://openstax.org/books/elementary-algebra-2e/pages/4-4-understand-slope-of-a-line', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 4.5 Use the Slope-Intercept Form of an Equation of a Line', url: 'https://openstax.org/books/elementary-algebra-2e/pages/4-5-use-the-slope-intercept-form-of-an-equation-of-a-line', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 4.6 Find the Equation of a Line', url: 'https://openstax.org/books/elementary-algebra-2e/pages/4-6-find-the-equation-of-a-line', licence: 'CC BY-NC-SA 4.0' },
  ],
};
