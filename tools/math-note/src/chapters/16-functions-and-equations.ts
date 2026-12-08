import type { Chapter } from '../types';

// Written for Math Note. Adapts IM 6–8 Math 8.4 (points on one line or on both, the number of solutions of a system)
// and 8.3 (solutions of an equation as points of its graph). Further study: OpenStax Elementary Algebra 2e 4.2, 5.1.
export const chapter: Chapter = {
  id: 'functions-and-equations',
  bigIdea: [
    'Every linear equation in two unknowns draws a straight line, so solving a system of two equations means finding where two lines meet.',
    '미지수가 2개인 일차방정식의 그래프는 직선이므로, 연립방정식을 푸는 것은 두 직선이 만나는 점을 찾는 것이다.',
  ],
  sections: [
    {
      title: ['The graph of a linear equation', '일차방정식의 그래프'],
      blocks: [
        { kind: 'p', s: [
          ['The **linear equation in two unknowns** $2x + y = 4$ has solutions such as $(0, 4)$, $(1, 2)$, $(2, 0)$ and $(3, -2)$.', '**미지수가 2개인 일차방정식** $2x + y = 4$의 해에는 $(0, 4)$, $(1, 2)$, $(2, 0)$, $(3, -2)$ 등이 있다.'],
          ['When $x$ and $y$ may be any numbers, there are infinitely many solutions, and plotting them all gives a straight line.', '$x$, $y$의 값의 범위가 수 전체일 때 해는 무수히 많고, 이 해를 모두 좌표평면 위에 나타내면 직선이 된다.'],
          ['This line is the graph of the equation, and the equation is called an **equation of a line**.', '이 직선을 그 일차방정식의 그래프라 하고, 그 일차방정식을 **직선의 방정식**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Why is the graph always a straight line?', '왜 그래프는 언제나 직선일까?'],
          ['If $b ≠ 0$, we can solve $ax + by + c = 0$ for $y$ and get $y = -\\frac{a}{b}x - \\frac{c}{b}$, with exactly the same solutions.', '$b ≠ 0$이면 $ax + by + c = 0$을 $y$에 대하여 풀어 해가 똑같은 식 $y = -\\frac{a}{b}x - \\frac{c}{b}$를 얻는다.'],
          ['When $a ≠ 0$, this is a linear function with **slope** $-\\frac{a}{b}$ and **y-intercept** $-\\frac{c}{b}$.', '$a ≠ 0$이면 이것은 **기울기**가 $-\\frac{a}{b}$, **y절편**이 $-\\frac{c}{b}$인 일차함수이다.'],
          ['Same solutions mean the same points, so the equation and the function draw the same straight line.', '해가 같으면 점도 같으므로, 일차방정식과 일차함수는 같은 직선을 그린다.'],
        ] },
        { kind: 'math', lines: ['2x + y = 4 → y = -2x + 4'] },
        { kind: 'p', s: [
          ['A point on the line is a solution, and a point off the line is not.', '직선 위의 점은 해이고, 직선 밖의 점은 해가 아니다.'],
          ['For example, $(1, 3)$ is not on the graph of $2x + y = 4$, because $2 × 1 + 3 = 5$, not $4$.', '예를 들어 $2 × 1 + 3 = 5$이고 $4$가 아니므로, 점 $(1, 3)$은 $2x + y = 4$의 그래프 위에 있지 않다.'],
        ] },
        { kind: 'check', q: ['Find the slope, the x-intercept and the y-intercept of the graph of $3x - 2y = 6$.', '일차방정식 $3x - 2y = 6$의 그래프의 기울기, x절편, y절편을 구하여라.'], a: [
          ['Solving for $y$ gives $y = \\frac{3}{2}x - 3$, so the slope is $\\frac{3}{2}$, the y-intercept is $-3$ and the x-intercept is $2$.', '$y$에 대하여 풀면 $y = \\frac{3}{2}x - 3$이므로 기울기는 $\\frac{3}{2}$, y절편은 $-3$, x절편은 $2$이다.'],
        ] },
      ],
    },
    {
      title: ['Lines parallel to the axes', '좌표축에 평행한 직선'],
      blocks: [
        { kind: 'p', s: [
          ['The equation $y = 2$ is $0 × x + y = 2$, so any $x$ works as long as $y = 2$.', '방정식 $y = 2$는 $0 × x + y = 2$이므로, $y = 2$이기만 하면 $x$는 어떤 값이어도 된다.'],
          ['Its graph is the horizontal line through $(0, 2)$, **parallel** to the $x$-axis.', '그 그래프는 점 $(0, 2)$를 지나고 $x$축에 **평행**한 직선이다.'],
          ['Likewise, $x = 3$ holds at every point whose $x$-coordinate is $3$, so its graph is the vertical line through $(3, 0)$, parallel to the $y$-axis.', '마찬가지로 $x = 3$은 $x$좌표가 $3$인 모든 점에서 성립하므로, 그 그래프는 점 $(3, 0)$을 지나고 $y$축에 평행한 직선이다.'],
        ] },
        { kind: 'figure', w: 200, h: 170, caption: ['The line $y = 2$ lies flat and the line $x = 3$ stands upright; the dots on $x = 3$ share one $x$ but have different $y$.', '직선 $y = 2$는 가로로 놓이고 직선 $x = 3$은 세로로 서 있으며, $x = 3$ 위의 점들은 $x$좌표는 같지만 $y$좌표는 다르다.'], svg: `
          <path class="soft" d="M20 30V150M40 30V150M80 30V150M100 30V150M120 30V150M140 30V150M160 30V150M20 30H160M20 50H160M20 70H160M20 90H160M20 130H160M20 150H160"/>
          <line class="ln" x1="14" y1="110" x2="172" y2="110"/>
          <line class="ln" x1="60" y1="158" x2="60" y2="20"/>
          <text class="it" x="180" y="114">x</text>
          <text class="it" x="66" y="24">y</text>
          <text class="lbl" x="54" y="124" text-anchor="end">O</text>
          <line class="ln" x1="14" y1="70" x2="172" y2="70"/>
          <line class="acc" x1="120" y1="20" x2="120" y2="158"/>
          <circle class="dot acc" cx="120" cy="130" r="3"/>
          <circle class="dot acc" cx="120" cy="110" r="3"/>
          <circle class="dot acc" cx="120" cy="90" r="3"/>
          <circle class="dot acc" cx="120" cy="70" r="3"/>
          <circle class="dot acc" cx="120" cy="50" r="3"/>
          <text class="sm" x="54" y="66" text-anchor="end">2</text>
          <text class="sm" x="168" y="64" text-anchor="end">y = 2</text>
          <text class="sm" x="126" y="146">x = 3</text>` },
        { kind: 'why', s: [
          ['Why is $y$ not a **function** of $x$ on the line $x = 3$?', '직선 $x = 3$에서 $y$는 왜 $x$의 **함수**가 아닐까?'],
          ['At $x = 3$ every $y$ works, as in $(3, -1)$, $(3, 0)$ and $(3, 2)$, so one value of $x$ has many values of $y$.', '$x = 3$일 때 $(3, -1)$, $(3, 0)$, $(3, 2)$처럼 $y$는 어떤 값이든 되므로, $x$의 값 하나에 $y$의 값이 여러 개이다.'],
          ['On the line $y = 2$, each $x$ has exactly one $y$, namely $2$, so it is a function, though not a linear one.', '그러나 직선 $y = 2$에서는 $x$의 값마다 $y$의 값이 $2$ 하나로 정해지므로 함수이지만, 일차함수는 아니다.'],
        ] },
        { kind: 'check', q: ['Write the equation of the line through $(-2, 5)$ and $(-2, -1)$.', '두 점 $(-2, 5)$, $(-2, -1)$을 지나는 직선의 방정식을 구하여라.'], a: [
          ['Both points have $x$-coordinate $-2$, so the line is $x = -2$, parallel to the $y$-axis.', '두 점의 $x$좌표가 모두 $-2$이므로 직선의 방정식은 $x = -2$이고, $y$축에 평행하다.'],
        ] },
      ],
    },
    {
      title: ['Solving a system with graphs', '연립방정식의 해와 그래프'],
      blocks: [
        { kind: 'p', s: [
          ['Draw the graphs of both equations of the **system of equations** $x + y = 5$, $2x - y = 1$ on one coordinate plane.', '**연립방정식** $x + y = 5$, $2x - y = 1$에서 두 일차방정식의 그래프를 한 좌표평면 위에 그려 보자.'],
          ['The two lines cross at a single point, $(2, 3)$.', '두 직선은 한 점 $(2, 3)$에서 만난다.'],
          ['The point where two lines cross is their **point of intersection**.', '두 직선이 만나는 점을 두 직선의 **교점**이라고 한다.'],
        ] },
        { kind: 'figure', w: 200, h: 210, caption: ['The lines $x + y = 5$ and $2x - y = 1$ meet at $(2, 3)$, the solution of the system.', '두 직선 $x + y = 5$, $2x - y = 1$은 연립방정식의 해인 점 $(2, 3)$에서 만난다.'], svg: `
          <path class="soft" d="M20 30V190M60 30V190M80 30V190M100 30V190M120 30V190M140 30V190M160 30V190M20 30H160M20 50H160M20 70H160M20 90H160M20 110H160M20 130H160M20 170H160M20 190H160"/>
          <line class="ln" x1="14" y1="150" x2="172" y2="150"/>
          <line class="ln" x1="40" y1="198" x2="40" y2="20"/>
          <text class="it" x="180" y="154">x</text>
          <text class="it" x="46" y="24">y</text>
          <text class="lbl" x="34" y="164" text-anchor="end">O</text>
          <line class="ln" x1="20" y1="30" x2="160" y2="170"/>
          <line class="ln" x1="30" y1="190" x2="110" y2="30"/>
          <line class="acc dash" x1="80" y1="90" x2="80" y2="150"/>
          <line class="acc dash" x1="80" y1="90" x2="40" y2="90"/>
          <circle class="dot acc" cx="80" cy="90" r="3"/>
          <text class="sm" x="80" y="164" text-anchor="middle">2</text>
          <text class="sm" x="34" y="94" text-anchor="end">3</text>
          <text class="sm" x="88" y="95">(2, 3)</text>
          <text class="sm" x="126" y="128">x + y = 5</text>
          <text class="sm" x="114" y="44">2x − y = 1</text>` },
        { kind: 'why', s: [
          ['Every point on the first line solves the first equation, and every point on the second line solves the second.', '첫째 직선 위의 점은 모두 첫째 방정식의 해이고, 둘째 직선 위의 점은 모두 둘째 방정식의 해이다.'],
          ['The solution of the system must solve both, so it must lie on both lines at once.', '연립방정식의 해는 두 방정식을 모두 만족해야 하므로 두 직선 위에 동시에 있어야 한다.'],
          ['The only such point is where the lines cross, so the point of intersection and the solution are the same thing.', '그런 점은 두 직선이 만나는 점뿐이므로, 교점의 좌표가 곧 연립방정식의 해이다.'],
        ] },
        { kind: 'math', lines: ['x + y = 5, 2x - y = 1 → x = 2, y = 3'] },
        { kind: 'example', q: ['Solve the system $x - y = 1$, $x + 2y = 7$ with graphs, and check by algebra.', '연립방정식 $x - y = 1$, $x + 2y = 7$을 그래프를 그려서 풀고, 식으로 확인하여라.'], steps: [
          ['The first line passes through $(1, 0)$ and $(3, 2)$, and the second through $(7, 0)$ and $(1, 3)$.', '첫째 직선은 두 점 $(1, 0)$, $(3, 2)$를, 둘째 직선은 두 점 $(7, 0)$, $(1, 3)$을 지난다.'],
          ['Drawn on one coordinate plane, the lines meet at $(3, 2)$.', '한 좌표평면 위에 그리면 두 직선은 점 $(3, 2)$에서 만난다.'],
          ['By algebra, subtracting the first equation from the second gives $3y = 6$, so $y = 2$ and $x = 3$.', '식으로 풀면 둘째 식에서 첫째 식을 빼서 $3y = 6$이므로 $y = 2$, $x = 3$이다.'],
        ] },
        { kind: 'p', s: [
          ['A drawing shows a crossing only roughly, so when it is not on the grid, use algebra to find it exactly.', '그림으로는 교점을 대강만 알 수 있으므로, 교점이 눈금 위에 있지 않으면 식으로 정확히 구한다.'],
        ] },
      ],
    },
    {
      title: ['How many solutions?', '연립방정식의 해의 개수와 그래프'],
      blocks: [
        { kind: 'p', s: [
          ['Two lines in a plane can meet at one point, never meet, or lie on top of each other.', '평면 위의 두 직선은 한 점에서 만나거나, 만나지 않거나, 완전히 겹친다.'],
          ['Look at $y = 2x + 1$ and $y = 2x - 3$, which have the same slope $2$ but different y-intercepts.', '$y = 2x + 1$과 $y = 2x - 3$은 기울기가 $2$로 같지만 y절편이 다르다.'],
        ] },
        { kind: 'figure', w: 220, h: 225, caption: ['$y = 2x + 1$ and $y = 2x - 3$ have the same slope, so the gap between them stays $4$ and they never meet.', '$y = 2x + 1$과 $y = 2x - 3$은 기울기가 같아서 두 직선 사이의 세로 간격이 늘 $4$이고, 서로 만나지 않는다.'], svg: `
          <path class="soft" d="M30 25V205M50 25V205M70 25V205M110 25V205M130 25V205M150 25V205M170 25V205M30 25H170M30 45H170M30 65H170M30 85H170M30 105H170M30 145H170M30 165H170M30 185H170M30 205H170"/>
          <line class="ln" x1="24" y1="125" x2="182" y2="125"/>
          <line class="ln" x1="90" y1="212" x2="90" y2="18"/>
          <text class="it" x="190" y="129">x</text>
          <text class="it" x="96" y="22">y</text>
          <text class="lbl" x="94" y="139">O</text>
          <line class="ln" x1="40" y1="205" x2="130" y2="25"/>
          <line class="ln" x1="80" y1="205" x2="170" y2="25"/>
          <line class="acc dash" x1="110" y1="65" x2="110" y2="145"/>
          <circle class="dot" cx="90" cy="105" r="3"/>
          <circle class="dot" cx="90" cy="185" r="3"/>
          <text class="sm" x="116" y="109">4</text>
          <text class="sm" x="84" y="64" text-anchor="end">y = 2x + 1</text>
          <text class="sm" x="122" y="178">y = 2x − 3</text>` },
        { kind: 'why', s: [
          ['Lines with the same slope change by the same amount as $x$ grows, so the gap between them stays $4$ and they never meet.', '기울기가 같은 두 직선은 $x$가 커질 때 똑같이 변하므로 간격이 늘 $4$이고 만나지 않는다.'],
          ['So no point is on both lines, and the system has no solution.', '그래서 두 직선 위에 동시에 있는 점이 없으므로 연립방정식의 해가 없다.'],
          ['Algebra agrees: $2x + 1 = 2x - 3$ leads to $1 = -3$, which is never true.', '식으로 풀어도 $2x + 1 = 2x - 3$에서 항상 거짓인 $1 = -3$이 나온다.'],
        ] },
        { kind: 'why', s: [
          ['On the other hand, $x + 2y = 4$ and $2x + 4y = 8$ both become $y = -\\frac{1}{2}x + 2$, so they draw the same line.', '한편 $x + 2y = 4$와 $2x + 4y = 8$은 모두 $y = -\\frac{1}{2}x + 2$가 되므로 같은 직선을 그린다.'],
          ['Every point on that line solves both, so that system has infinitely many solutions.', '그 직선 위의 모든 점이 두 방정식의 해이므로 이 연립방정식의 해는 무수히 많다.'],
          ['If the slopes differ, as in $y = ax + b$ and $y = cx + d$ with $a ≠ c$, the lines meet exactly once.', '$y = ax + b$, $y = cx + d$에서 $a ≠ c$처럼 기울기가 다르면 두 직선은 꼭 한 번 만난다.'],
          ['Setting $ax + b = cx + d$ gives $(a - c)x = d - b$, and dividing by $a - c$, which is not $0$, gives one $x$.', '$ax + b = cx + d$로 놓으면 $(a - c)x = d - b$이고, $0$이 아닌 $a - c$로 나누면 $x$의 값이 하나 나온다.'],
        ] },
        { kind: 'list', s: [
          ['Different slopes: the lines meet once, so there is exactly one solution.', '기울기가 다르면 한 점에서 만나므로 해가 하나이다.'],
          ['Same slope, different y-intercepts: the lines are parallel, so there is no solution.', '기울기가 같고 y절편이 다르면 평행하므로 해가 없다.'],
          ['Same slope and same y-intercept: the lines are the same, so there are infinitely many solutions.', '기울기와 y절편이 모두 같으면 일치하므로 해가 무수히 많다.'],
        ] },
        { kind: 'example', q: ['How many solutions does the system $3x - y = 2$, $6x - 2y = 5$ have?', '연립방정식 $3x - y = 2$, $6x - 2y = 5$의 해는 몇 개일까?'], steps: [
          ['Solving each for $y$ gives $y = 3x - 2$ and $y = 3x - \\frac{5}{2}$.', '각각 $y$에 대하여 풀면 $y = 3x - 2$, $y = 3x - \\frac{5}{2}$이다.'],
          ['The slopes are equal but the y-intercepts differ, so the lines are parallel and there is no solution.', '기울기는 같고 y절편은 다르므로 두 직선은 평행하고, 해가 없다.'],
        ] },
        { kind: 'check', q: ['For which $k$ does the system $2x + y = 3$, $4x + 2y = k$ have infinitely many solutions, and for which $k$ none?', '연립방정식 $2x + y = 3$, $4x + 2y = k$의 해가 무수히 많은 $k$의 값과 해가 없는 $k$의 값을 구하여라.'], a: [
          ['Both lines have slope $-2$, with y-intercepts $3$ and $\\frac{k}{2}$.', '두 직선은 기울기가 모두 $-2$이고 y절편은 각각 $3$, $\\frac{k}{2}$이다.'],
          ['So $k = 6$ gives the same line and infinitely many solutions, and $k ≠ 6$ gives parallel lines and no solution.', '따라서 $k = 6$이면 같은 직선이어서 해가 무수히 많고, $k ≠ 6$이면 평행하여 해가 없다.'],
        ] },
      ],
    },
    {
      title: ['Using graphs to solve problems', '그래프를 이용한 문제 해결'],
      blocks: [
        { kind: 'p', s: [
          ['Graphs show where two changing amounts become equal, and which one is bigger before and after.', '그래프를 그리면 변하는 두 양이 같아지는 때와 그 전후에 어느 쪽이 더 큰지를 한눈에 볼 수 있다.'],
        ] },
        { kind: 'example', q: ['Pool A charges $30000$ won to join plus $5000$ won a visit, and pool B charges $8000$ won a visit with no joining fee; when do they cost the same?', 'A 수영장은 가입비가 $30000$원이고 1회 이용료가 $5000$원, B 수영장은 가입비 없이 1회 이용료가 $8000$원일 때, 두 곳의 요금이 같아지는 것은 몇 번 이용할 때일까?'], steps: [
          ['For $x$ visits, A costs $y = 5000x + 30000$ won and B costs $y = 8000x$ won.', '$x$번 이용할 때의 요금을 $y$원이라 하면 A는 $y = 5000x + 30000$, B는 $y = 8000x$이다.'],
          ['The lines meet where $8000x = 5000x + 30000$, that is, $3000x = 30000$, so at $x = 10$, $y = 80000$.', '두 직선은 $8000x = 5000x + 30000$, 즉 $3000x = 30000$인 곳에서 만나므로 교점은 $x = 10$, $y = 80000$이다.'],
          ['Both cost $80000$ won for $10$ visits, and for more visits the line of A is lower, so A is cheaper.', '$10$번 이용하면 두 곳 모두 $80000$원이고, 그보다 많이 이용하면 A의 직선이 아래에 있으므로 A가 더 싸다.'],
        ] },
        { kind: 'why', s: [
          ['At the point of intersection the two amounts are equal.', '교점에서는 두 양이 같다.'],
          ['On one side of it one line is higher, and on the other side the other line is, so the intersection is where the answer to “which is bigger?” changes.', '교점의 한쪽에서는 한 직선이, 다른 쪽에서는 다른 직선이 위에 있으므로, 교점은 “어느 쪽이 더 큰가?”의 답이 바뀌는 곳이다.'],
        ] },
        { kind: 'check', q: ['The lines $ax + y = 7$ and $x - by = 1$ meet at $(2, 1)$; find $a$ and $b$.', '두 직선 $ax + y = 7$, $x - by = 1$의 교점이 $(2, 1)$일 때, $a$와 $b$의 값을 구하여라.'], a: [
          ['$(2, 1)$ is on both lines, so $2a + 1 = 7$ and $2 - b = 1$, which give $a = 3$ and $b = 1$.', '점 $(2, 1)$은 두 직선 위에 있으므로 $2a + 1 = 7$, $2 - b = 1$이고, $a = 3$, $b = 1$이다.'],
        ] },
        { kind: 'check', q: ['Find the area of the triangle formed by the lines $y = x + 1$, $y = -x + 5$ and the $x$-axis.', '두 직선 $y = x + 1$, $y = -x + 5$와 $x$축으로 둘러싸인 삼각형의 넓이를 구하여라.'], a: [
          ['The lines meet at $(2, 3)$ and cross the $x$-axis at $-1$ and $5$.', '두 직선의 교점은 $(2, 3)$이고, $x$축과는 각각 $-1$, $5$에서 만난다.'],
          ['So the base is $5 - (-1) = 6$, the height is $3$, and the area is $\\frac{1}{2} × 6 × 3 = 9$.', '따라서 밑변은 $5 - (-1) = 6$, 높이는 $3$이므로 넓이는 $\\frac{1}{2} × 6 × 3 = 9$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['linear equation in two unknowns', '미지수가 2개인 일차방정식'],
    ['equation of a line', '직선의 방정식'],
    ['slope', '기울기'],
    ['y-intercept', 'y절편'],
    ['parallel', '평행'],
    ['function', '함수'],
    ['system of equations', '연립방정식'],
    ['point of intersection', '교점'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 4: Linear Equations and Linear Systems', url: 'https://im.kendallhunt.com/MS/students/3/4/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 3: Linear Relationships', url: 'https://im.kendallhunt.com/MS/students/3/3/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 4.2 Graph Linear Equations in Two Variables', url: 'https://openstax.org/books/elementary-algebra-2e/pages/4-2-graph-linear-equations-in-two-variables', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 5.1 Solve Systems of Equations by Graphing', url: 'https://openstax.org/books/elementary-algebra-2e/pages/5-1-solve-systems-of-equations-by-graphing', licence: 'CC BY-NC-SA 4.0' },
  ],
};
