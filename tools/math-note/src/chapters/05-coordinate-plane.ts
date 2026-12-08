import type { Chapter } from '../types';

// Written for Math Note, adapting IM 6–8 Math 6.7 (points on the coordinate plane) and 7.2 (proportional relationships).
export const chapter: Chapter = {
  id: 'coordinate-plane',
  bigIdea: [
    'Two numbers in order can name any point on a flat plane, and a graph turns the rule between two changing amounts into a picture.',
    '순서를 정한 두 수로 평면 위의 어떤 점이든 나타낼 수 있고, 그래프는 함께 변하는 두 양 사이의 규칙을 그림으로 바꾸어 준다.',
  ],
  sections: [
    {
      title: ['Ordered pairs and coordinates', '순서쌍과 좌표'],
      blocks: [
        { kind: 'p', s: [
          ['On a number line, one number tells where a point is: it is the point’s **coordinate**, and we write $P(3)$ for a point P at $3$.', '수직선 위에서는 수 하나로 점의 위치를 나타내는데, 이 수를 그 점의 **좌표**라 하고 $3$에 있는 점 P를 $P(3)$으로 나타낸다.'],
          ['On a flat page one number is not enough, just as a cinema seat needs a row and a seat number.', '평면 위에서는 수 하나로는 부족하여, 영화관 좌석도 몇 열 몇 번인지 두 수가 있어야 찾을 수 있다.'],
          ['So we draw two number lines crossing at right angles at their $0$s: the across one is the **x-axis** and the up-and-down one is the **y-axis**.', '그래서 두 수직선을 $0$인 점에서 서로 수직으로 만나게 그리고, 가로의 수직선을 **x축**, 세로의 수직선을 **y축**이라고 한다.'],
          ['Together they are the **coordinate axes**, they cross at the **origin** O, and a plane with them drawn on it is a **coordinate plane**.', '두 축을 통틀어 **좌표축**, 두 축이 만나는 점을 **원점** O, 좌표축이 그려진 평면을 **좌표평면**이라고 한다.'],
          ['To reach a point, start at O, go across first, and then go up or down; left and down are negative, as on a number line.', '점을 찾을 때는 O에서 출발하여 먼저 가로로, 그다음 위아래로 움직이며, 수직선에서처럼 왼쪽과 아래쪽은 음수이다.'],
          ['Going $3$ right and $2$ up gives the point $A(3, 2)$, where $(3, 2)$ is an **ordered pair**.', '오른쪽으로 $3$, 위로 $2$만큼 가면 점 $A(3, 2)$에 닿고, 이때 $(3, 2)$를 **순서쌍**이라고 한다.'],
          ['Here $3$ is the **x-coordinate** of A, $2$ is its **y-coordinate**, and the origin is $O(0, 0)$.', '여기서 $3$은 점 A의 **x좌표**, $2$는 **y좌표**이고, 원점은 $O(0, 0)$이다.'],
        ] },
        { kind: 'figure', w: 220, h: 220, caption: ['To reach $A(3, 2)$, go $3$ right from O and then $2$ up.', '$A(3, 2)$는 O에서 오른쪽으로 $3$만큼 간 다음 위로 $2$만큼 간 점이다.'], svg: `
          <line class="soft" x1="30" y1="30" x2="30" y2="190"/><line class="soft" x1="50" y1="30" x2="50" y2="190"/>
          <line class="soft" x1="70" y1="30" x2="70" y2="190"/><line class="soft" x1="90" y1="30" x2="90" y2="190"/>
          <line class="soft" x1="130" y1="30" x2="130" y2="190"/><line class="soft" x1="150" y1="30" x2="150" y2="190"/>
          <line class="soft" x1="170" y1="30" x2="170" y2="190"/><line class="soft" x1="190" y1="30" x2="190" y2="190"/>
          <line class="soft" x1="30" y1="30" x2="190" y2="30"/><line class="soft" x1="30" y1="50" x2="190" y2="50"/>
          <line class="soft" x1="30" y1="70" x2="190" y2="70"/><line class="soft" x1="30" y1="90" x2="190" y2="90"/>
          <line class="soft" x1="30" y1="130" x2="190" y2="130"/><line class="soft" x1="30" y1="150" x2="190" y2="150"/>
          <line class="soft" x1="30" y1="170" x2="190" y2="170"/><line class="soft" x1="30" y1="190" x2="190" y2="190"/>
          <line class="ln" x1="14" y1="110" x2="206" y2="110"/>
          <line class="ln" x1="110" y1="206" x2="110" y2="14"/>
          <text class="it" x="204" y="102" text-anchor="end">x</text>
          <text class="it" x="117" y="20">y</text>
          <text class="lbl" x="104" y="124" text-anchor="end">O</text>
          <text class="sm" x="30" y="124" text-anchor="middle">−4</text><text class="sm" x="70" y="124" text-anchor="middle">−2</text>
          <text class="sm" x="150" y="124" text-anchor="middle">2</text><text class="sm" x="190" y="124" text-anchor="middle">4</text>
          <text class="sm" x="104" y="34" text-anchor="end">4</text><text class="sm" x="104" y="74" text-anchor="end">2</text>
          <text class="sm" x="104" y="154" text-anchor="end">−2</text><text class="sm" x="104" y="194" text-anchor="end">−4</text>
          <line class="acc dash" x1="110" y1="110" x2="170" y2="110"/>
          <line class="acc dash" x1="170" y1="110" x2="170" y2="70"/>
          <circle class="dot acc" cx="170" cy="70" r="3"/><text class="lbl" x="176" y="64">A</text>
          <circle class="dot" cx="30" cy="90" r="3"/><text class="lbl" x="30" y="82" text-anchor="middle">B</text>
          <circle class="dot" cx="70" cy="170" r="3"/><text class="lbl" x="62" y="166" text-anchor="end">C</text>
          <circle class="dot" cx="170" cy="150" r="3"/><text class="lbl" x="176" y="162">D</text>` },
        { kind: 'why', s: [
          ['The order matters: $(3, 2)$ means $3$ right and $2$ up, but $(2, 3)$ means $2$ right and $3$ up, so they are different points.', '순서가 중요한 까닭은 $(3, 2)$는 오른쪽으로 $3$, 위로 $2$이지만 $(2, 3)$은 오른쪽으로 $2$, 위로 $3$이어서 서로 다른 점이기 때문이다.'],
          ['If we always write the x-coordinate first, each ordered pair names exactly one point, and each point has exactly one ordered pair.', 'x좌표를 항상 먼저 쓰기로 약속하면 순서쌍 하나는 꼭 한 점을 나타내고, 각 점은 꼭 하나의 순서쌍을 가진다.'],
        ] },
        { kind: 'check', q: ['Write the coordinates of the points B, C and D in the figure.', '그림에서 점 B, C, D의 좌표를 써라.'], a: [
          ['$B(-4, 1)$, $C(-2, -3)$ and $D(3, -2)$.', '$B(-4, 1)$, $C(-2, -3)$, $D(3, -2)$이다.'],
        ] },
      ],
    },
    {
      title: ['The four quadrants', '사분면'],
      blocks: [
        { kind: 'p', s: [
          ['The axes cut the coordinate plane into four parts, and each part is a **quadrant**.', '좌표축은 좌표평면을 네 부분으로 나누는데, 그 각 부분을 **사분면**이라고 한다.'],
          ['Going counterclockwise from the top right, they are the first, second, third and fourth quadrants.', '오른쪽 위에서 시작하여 시계 반대 방향으로 제1사분면, 제2사분면, 제3사분면, 제4사분면이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['The sign of the x-coordinate says whether a point is right or left of the y-axis, and the sign of the y-coordinate says whether it is above or below the x-axis.', 'x좌표의 부호는 점이 y축의 오른쪽과 왼쪽 중 어디에 있는지를, y좌표의 부호는 x축의 위쪽과 아래쪽 중 어디에 있는지를 알려 준다.'],
          ['Two signs with two choices each make $2 × 2 = 4$ regions, so the quadrants have the signs $(+, +)$, $(-, +)$, $(-, -)$ and $(+, -)$ in order.', '두 부호가 각각 두 가지씩이므로 $2 × 2 = 4$개의 영역이 생기고, 사분면의 부호는 차례로 $(+, +)$, $(-, +)$, $(-, -)$, $(+, -)$이다.'],
          ['A point on an axis has a coordinate $0$, which is neither positive nor negative, so it belongs to no quadrant.', '좌표축 위의 점은 좌표 하나가 $0$이고 $0$은 양수도 음수도 아니므로, 어느 사분면에도 속하지 않는다.'],
        ] },
        { kind: 'example', q: ['The point $(a, b)$ is in the second quadrant; which quadrant is the point $(b, a)$ in?', '점 $(a, b)$가 제2사분면 위에 있을 때, 점 $(b, a)$는 어느 사분면 위에 있을까?'], steps: [
          ['In the second quadrant the signs are $(-, +)$, so $a < 0$ and $b > 0$.', '제2사분면 위의 점은 부호가 $(-, +)$이므로 $a < 0$, $b > 0$이다.'],
          ['The point $(b, a)$ then has the signs $(+, -)$, so it is in the fourth quadrant.', '그러면 점 $(b, a)$의 부호는 $(+, -)$이므로 제4사분면 위에 있다.'],
        ] },
        { kind: 'check', q: ['Which quadrant is each point in: $(5, -1)$, $(-2, -7)$, $(0, -4)$?', '점 $(5, -1)$, $(-2, -7)$, $(0, -4)$는 각각 어느 사분면 위에 있을까?'], a: [
          ['$(5, -1)$ is in the fourth quadrant and $(-2, -7)$ in the third, but $(0, -4)$ is on the y-axis, so it is in no quadrant.', '$(5, -1)$은 제4사분면, $(-2, -7)$은 제3사분면 위에 있고, $(0, -4)$는 y축 위에 있으므로 어느 사분면에도 속하지 않는다.'],
        ] },
      ],
    },
    {
      title: ['Reading a graph', '그래프 읽기'],
      blocks: [
        { kind: 'p', s: [
          ['A letter such as $x$ or $y$ that stands for an amount that can change is a **variable**.', '$x$, $y$처럼 여러 가지로 변하는 값을 나타내는 문자를 **변수**라고 한다.'],
          ['When two variables change together, each pair of values is an ordered pair, and marking them all on a coordinate plane gives a **graph**.', '두 변수가 함께 변할 때 두 값의 짝을 순서쌍으로 보고 좌표평면 위에 모두 나타낸 것을 **그래프**라고 한다.'],
          ['The graph below shows Jiho’s distance from home on a trip to the library.', '아래 그래프는 지호가 도서관에 다녀오는 동안 집에서 떨어진 거리를 나타낸 것이다.'],
        ] },
        { kind: 'figure', w: 340, h: 212, caption: ['Jiho’s distance from home over $45$ minutes.', '$45$분 동안 지호가 집에서 떨어진 거리.'], svg: `
          <line class="soft" x1="80" y1="50" x2="80" y2="170"/><line class="soft" x1="110" y1="50" x2="110" y2="170"/>
          <line class="soft" x1="140" y1="50" x2="140" y2="170"/><line class="soft" x1="170" y1="50" x2="170" y2="170"/>
          <line class="soft" x1="200" y1="50" x2="200" y2="170"/><line class="soft" x1="230" y1="50" x2="230" y2="170"/>
          <line class="soft" x1="260" y1="50" x2="260" y2="170"/><line class="soft" x1="290" y1="50" x2="290" y2="170"/>
          <line class="soft" x1="320" y1="50" x2="320" y2="170"/>
          <line class="soft" x1="50" y1="140" x2="320" y2="140"/><line class="soft" x1="50" y1="110" x2="320" y2="110"/>
          <line class="soft" x1="50" y1="80" x2="320" y2="80"/><line class="soft" x1="50" y1="50" x2="320" y2="50"/>
          <line class="ln" x1="50" y1="170" x2="328" y2="170"/>
          <line class="ln" x1="50" y1="170" x2="50" y2="40"/>
          <text class="sm" x="14" y="30">distance (m)</text>
          <text class="sm" x="44" y="114" text-anchor="end">600</text>
          <text class="sm" x="44" y="54" text-anchor="end">1200</text>
          <text class="sm" x="50" y="186" text-anchor="middle">0</text><text class="sm" x="110" y="186" text-anchor="middle">10</text>
          <text class="sm" x="170" y="186" text-anchor="middle">20</text><text class="sm" x="230" y="186" text-anchor="middle">30</text>
          <text class="sm" x="290" y="186" text-anchor="middle">40</text>
          <text class="sm" x="185" y="204" text-anchor="middle">time (min)</text>
          <polyline class="acc none" points="50,170 110,110 140,50 200,50 320,170"/>
          <circle class="dot acc" cx="110" cy="110" r="3"/><circle class="dot acc" cx="140" cy="50" r="3"/><circle class="dot acc" cx="200" cy="50" r="3"/>
          <text class="sm" x="76" y="132" text-anchor="end">walk</text>
          <text class="sm" x="134" y="92">run</text>
          <text class="sm" x="170" y="44" text-anchor="middle">stay</text>
          <text class="sm" x="268" y="100">walk home</text>` },
        { kind: 'why', s: [
          ['A rising part means Jiho is moving away from home, a falling part means he is coming back, and a flat part means he is not moving.', '올라가는 부분은 지호가 집에서 멀어진다는 뜻이고, 내려가는 부분은 집으로 돌아온다는 뜻이며, 평평한 부분은 움직이지 않는다는 뜻이다.'],
          ['A steeper part means the distance changes more in each minute, so he is moving faster.', '더 가파른 부분은 1분 동안 거리가 더 많이 변한다는 뜻이므로 더 빠르게 움직이고 있다.'],
        ] },
        { kind: 'example', q: ['How fast did Jiho walk at first, and how fast did he run?', '지호가 처음에 걸은 속력과 달린 속력은 각각 얼마일까?'], steps: [
          ['In the first $10$ minutes he went $600$ m, so he walked $600 ÷ 10 = 60$ m a minute.', '처음 $10$분 동안 $600$ m를 갔으므로 걸은 속력은 분속 $600 ÷ 10 = 60$ m이다.'],
          ['From $10$ to $15$ minutes he went another $600$ m, so he ran $600 ÷ 5 = 120$ m a minute.', '$10$분부터 $15$분까지 $600$ m를 더 갔으므로 달린 속력은 분속 $600 ÷ 5 = 120$ m이다.'],
          ['Running was twice as fast, and that is why its part of the graph is twice as steep.', '달린 속력이 두 배 빠르기 때문에 그래프에서 그 부분이 두 배 가파르다.'],
        ] },
        { kind: 'check', q: ['How long did Jiho stay at the library, and how fast did he walk home?', '지호는 도서관에 몇 분 동안 머물렀고, 집으로 돌아올 때의 속력은 얼마일까?'], a: [
          ['The graph is flat from $15$ to $25$ minutes, so he stayed $10$ minutes.', '그래프가 $15$분부터 $25$분까지 평평하므로 $10$분 동안 머물렀다.'],
          ['He then walked $1200$ m in $45 - 25 = 20$ minutes, which is $1200 ÷ 20 = 60$ m a minute.', '그 뒤 $45 - 25 = 20$분 동안 $1200$ m를 걸었으므로 속력은 분속 $1200 ÷ 20 = 60$ m이다.'],
        ] },
      ],
    },
    {
      title: ['Direct proportion', '정비례'],
      blocks: [
        { kind: 'p', s: [
          ['A tap pours $2$ L into a tank every minute, so after $x = 1, 2, 3, 4$ minutes the tank holds $y = 2, 4, 6, 8$ L.', '수도꼭지에서 1분마다 $2$ L씩 물이 나와 물통에 담기므로, $x = 1, 2, 3, 4$분 후에 물통에 담긴 물은 $y = 2, 4, 6, 8$ L이다.'],
          ['When $x$ becomes $2$, $3$ or $4$ times as big, $y$ does too, and we say $y$ is in **direct proportion** to $x$ (here $y = 2x$).', '$x$의 값이 $2$배, $3$배, $4$배가 되면 $y$의 값도 $2$배, $3$배, $4$배가 되는데, 이때 $y$는 $x$에 **정비례**한다고 한다(여기서는 $y = 2x$).'],
        ] },
        { kind: 'math', lines: ['y = ax (a ≠ 0)'] },
        { kind: 'why', s: [
          ['Every minute adds the same $2$ L, so the quotient never changes: $\\frac{2}{1} = \\frac{4}{2} = \\frac{6}{3} = \\frac{8}{4} = 2$.', '매분 같은 $2$ L씩 더해지므로 $y$를 $x$로 나눈 몫은 $\\frac{2}{1} = \\frac{4}{2} = \\frac{6}{3} = \\frac{8}{4} = 2$로 변하지 않는다.'],
          ['In general, if $\\frac{y}{x}$ is always $a$, then $y = ax$, and multiplying $x$ by any number multiplies $y$ by the same number.', '일반적으로 $\\frac{y}{x}$의 값이 항상 $a$이면 $y = ax$이고, $x$에 어떤 수를 곱하면 $y$에도 같은 수가 곱해진다.'],
        ] },
        { kind: 'why', s: [
          ['When $x = 0$, $y = a × 0 = 0$, so the graph of $y = ax$ passes through the origin.', '$x = 0$이면 $y = a × 0 = 0$이므로 $y = ax$의 그래프는 원점을 지난다.'],
          ['Each time $x$ grows by $1$, $y$ grows by the same $a$, so every step goes $1$ right and $a$ up.', '$x$가 $1$씩 커질 때마다 $y$는 똑같이 $a$씩 커지므로, 한 걸음마다 오른쪽으로 $1$, 위로 $a$만큼 간다.'],
          ['Equal steps never bend, so when $x$ can be any number, the points fill one straight line.', '똑같은 걸음은 꺾이지 않으므로, $x$의 값이 모든 수이면 점들이 한 직선을 이룬다.'],
        ] },
        { kind: 'list', s: [
          ['If $a > 0$, the line rises to the right through the first and third quadrants.', '$a > 0$이면 오른쪽 위로 향하는 직선이고, 제1사분면과 제3사분면을 지난다.'],
          ['If $a < 0$, the line falls to the right through the second and fourth quadrants.', '$a < 0$이면 오른쪽 아래로 향하는 직선이고, 제2사분면과 제4사분면을 지난다.'],
          ['The bigger the absolute value of $a$, the steeper the line, so the closer it is to the y-axis.', '$a$의 절댓값이 클수록 직선이 가팔라지므로 y축에 가까워진다.'],
        ] },
        { kind: 'example', q: ['The graph of $y = ax$ passes through $(-2, 6)$; find $a$, and check whether $(4, -12)$ is on it.', '$y = ax$의 그래프가 점 $(-2, 6)$을 지날 때, $a$의 값을 구하고 점 $(4, -12)$가 이 그래프 위에 있는지 알아보아라.'], steps: [
          ['Put $x = -2$ and $y = 6$ into $y = ax$: $6 = -2a$, so $a = -3$.', '$y = ax$에 $x = -2$, $y = 6$을 대입하면 $6 = -2a$이므로 $a = -3$이다.'],
          ['For $y = -3x$ and $x = 4$, $y = -3 × 4 = -12$, so $(4, -12)$ is on the graph.', '$y = -3x$에서 $x = 4$일 때 $y = -3 × 4 = -12$이므로 점 $(4, -12)$는 그래프 위에 있다.'],
        ] },
        { kind: 'check', q: ['Is $y = x + 3$ a direct proportion?', '$y = x + 3$은 정비례 관계일까?'], a: [
          ['No: $(1, 4)$ and $(2, 5)$ give $\\frac{y}{x} = 4$ and $\\frac{5}{2}$, and $x = 0$ gives $y = 3$, so the graph misses the origin.', '아니다. $(1, 4)$와 $(2, 5)$에서 $\\frac{y}{x}$의 값은 $4$와 $\\frac{5}{2}$로 다르고, $x = 0$일 때 $y = 3$이어서 그래프가 원점을 지나지 않는다.'],
        ] },
      ],
    },
    {
      title: ['Inverse proportion', '반비례'],
      blocks: [
        { kind: 'p', s: [
          ['Going $12$ km at $x$ km an hour takes $y$ hours, so when $x$ is $1, 2, 3, 4$, $y$ is $12, 6, 4, 3$.', '$12$ km를 시속 $x$ km로 가면 $y$시간이 걸리므로, $x$가 $1, 2, 3, 4$일 때 $y$는 $12, 6, 4, 3$이다.'],
          ['When $x$ becomes $2$, $3$ or $4$ times as big, $y$ becomes $\\frac{1}{2}$, $\\frac{1}{3}$ or $\\frac{1}{4}$ times as big, and we say $y$ is in **inverse proportion** to $x$.', '$x$의 값이 $2$배, $3$배, $4$배가 되면 $y$의 값은 $\\frac{1}{2}$배, $\\frac{1}{3}$배, $\\frac{1}{4}$배가 되는데, 이때 $y$는 $x$에 **반비례**한다고 한다.'],
        ] },
        { kind: 'math', lines: ['y = \\frac{a}{x} (a ≠ 0)'] },
        { kind: 'why', s: [
          ['Speed times time is the distance, which never changes: $1 × 12 = 2 × 6 = 3 × 4 = 12$, so $xy = 12$ and $y = \\frac{12}{x}$.', '속력과 시간의 곱은 변하지 않는 거리이므로 $1 × 12 = 2 × 6 = 3 × 4 = 12$이고, $xy = 12$, $y = \\frac{12}{x}$이다.'],
          ['In general, if the product $xy$ stays $a$, then when $x$ becomes $2$ times as big, $y$ must become $\\frac{1}{2}$ times as big.', '일반적으로 곱 $xy$가 $a$로 일정하면, $x$의 값이 $2$배가 될 때 $y$의 값은 반드시 $\\frac{1}{2}$배가 된다.'],
        ] },
        { kind: 'p', s: [
          ['Joining the points $(1, 6)$, $(2, 3)$, $(3, 2)$, $(6, 1)$ of $y = \\frac{6}{x}$ and partners like $(-2, -3)$ gives a pair of smooth curves.', '$y = \\frac{6}{x}$ 위의 점 $(1, 6)$, $(2, 3)$, $(3, 2)$, $(6, 1)$과 $(-2, -3)$ 같은 짝을 이으면 매끄러운 곡선 한 쌍이 생긴다.'],
        ] },
        { kind: 'figure', w: 220, h: 220, caption: ['$y = \\frac{6}{x}$ (solid) lies in the first and third quadrants, and $y = -\\frac{6}{x}$ (dashed) in the second and fourth.', '$y = \\frac{6}{x}$(실선)은 제1사분면과 제3사분면에, $y = -\\frac{6}{x}$(점선)은 제2사분면과 제4사분면에 있다.'], svg: `
          <line class="soft" x1="26" y1="26" x2="26" y2="194"/><line class="soft" x1="40" y1="26" x2="40" y2="194"/>
          <line class="soft" x1="54" y1="26" x2="54" y2="194"/><line class="soft" x1="68" y1="26" x2="68" y2="194"/>
          <line class="soft" x1="82" y1="26" x2="82" y2="194"/><line class="soft" x1="96" y1="26" x2="96" y2="194"/>
          <line class="soft" x1="124" y1="26" x2="124" y2="194"/><line class="soft" x1="138" y1="26" x2="138" y2="194"/>
          <line class="soft" x1="152" y1="26" x2="152" y2="194"/><line class="soft" x1="166" y1="26" x2="166" y2="194"/>
          <line class="soft" x1="180" y1="26" x2="180" y2="194"/><line class="soft" x1="194" y1="26" x2="194" y2="194"/>
          <line class="soft" x1="26" y1="26" x2="194" y2="26"/><line class="soft" x1="26" y1="40" x2="194" y2="40"/>
          <line class="soft" x1="26" y1="54" x2="194" y2="54"/><line class="soft" x1="26" y1="68" x2="194" y2="68"/>
          <line class="soft" x1="26" y1="82" x2="194" y2="82"/><line class="soft" x1="26" y1="96" x2="194" y2="96"/>
          <line class="soft" x1="26" y1="124" x2="194" y2="124"/><line class="soft" x1="26" y1="138" x2="194" y2="138"/>
          <line class="soft" x1="26" y1="152" x2="194" y2="152"/><line class="soft" x1="26" y1="166" x2="194" y2="166"/>
          <line class="soft" x1="26" y1="180" x2="194" y2="180"/><line class="soft" x1="26" y1="194" x2="194" y2="194"/>
          <line class="ln" x1="12" y1="110" x2="208" y2="110"/>
          <line class="ln" x1="110" y1="208" x2="110" y2="12"/>
          <text class="it" x="206" y="102" text-anchor="end">x</text>
          <text class="it" x="116" y="20">y</text>
          <text class="lbl" x="104" y="123" text-anchor="end">O</text>
          <text class="sm" x="26" y="122" text-anchor="middle">−6</text><text class="sm" x="194" y="122" text-anchor="middle">6</text>
          <text class="sm" x="104" y="30" text-anchor="end">6</text><text class="sm" x="104" y="198" text-anchor="end">−6</text>
          <polyline class="acc none" points="124,26 126.8,40 131,54 138,68 145,76.4 152,82 166,89 180,93.2 194,96"/>
          <polyline class="acc none" points="96,194 93.2,180 89,166 82,152 75,143.6 68,138 54,131 40,126.8 26,124"/>
          <polyline class="ln dash none" points="124,194 126.8,180 131,166 138,152 145,143.6 152,138 166,131 180,126.8 194,124"/>
          <polyline class="ln dash none" points="96,26 93.2,40 89,54 82,68 75,76.4 68,82 54,89 40,93.2 26,96"/>
          <circle class="dot acc" cx="138" cy="68" r="3"/><circle class="dot acc" cx="152" cy="82" r="3"/>
          <circle class="dot acc" cx="82" cy="152" r="3"/><circle class="dot acc" cx="68" cy="138" r="3"/>` },
        { kind: 'why', s: [
          ['The graph never touches an axis: $x$ cannot be $0$, because $\\frac{6}{0}$ has no meaning, and $y$ cannot be $0$, because $x × 0$ is not $6$.', '$\\frac{6}{0}$은 뜻이 없으므로 $x$는 $0$이 될 수 없고, $x × 0$은 $6$이 아니므로 $y$도 $0$이 될 수 없어서 그래프는 좌표축과 만나지 않는다.'],
          ['As $x$ grows, $y = \\frac{6}{x}$ shrinks toward $0$, so the curve comes closer and closer to the x-axis without reaching it.', '$x$가 커질수록 $y = \\frac{6}{x}$의 값은 $0$에 가까워지므로, 곡선은 x축에 한없이 가까워지지만 닿지 않는다.'],
          ['In the same way, as $x$ comes close to $0$, $y$ gets very large and the curve climbs closer and closer to the y-axis.', '마찬가지로 $x$가 $0$에 가까워지면 $y$가 매우 커지고, 곡선은 y축에 한없이 가까워진다.'],
          ['The graph must skip $x = 0$, so it splits into two separate curves.', '그래프는 $x = 0$인 곳을 건너뛰어야 하므로 떨어진 두 곡선으로 나뉜다.'],
        ] },
        { kind: 'list', s: [
          ['If $a > 0$, $x$ and $y$ have the same sign, so the curves lie in the first and third quadrants.', '$a > 0$이면 $x$와 $y$의 부호가 같으므로 곡선은 제1사분면과 제3사분면에 있다.'],
          ['If $a < 0$, $x$ and $y$ have opposite signs, so the curves lie in the second and fourth quadrants.', '$a < 0$이면 $x$와 $y$의 부호가 서로 다르므로 곡선은 제2사분면과 제4사분면에 있다.'],
        ] },
        { kind: 'check', q: ['The graph of $y = \\frac{a}{x}$ passes through $(3, -4)$; find $a$ and the quadrants the graph lies in.', '$y = \\frac{a}{x}$의 그래프가 점 $(3, -4)$를 지날 때, $a$의 값과 그래프가 있는 사분면을 구하여라.'], a: [
          ['From $-4 = \\frac{a}{3}$, $a = 3 × (-4) = -12$, and since $a < 0$, the graph lies in the second and fourth quadrants.', '$-4 = \\frac{a}{3}$에서 $a = 3 × (-4) = -12$이고, $a < 0$이므로 그래프는 제2사분면과 제4사분면에 있다.'],
        ] },
      ],
    },
    {
      title: ['Solving problems with proportions', '정비례와 반비례의 활용'],
      blocks: [
        { kind: 'why', s: [
          ['To tell the two kinds apart, ask what stays the same: if the quotient $\\frac{y}{x}$ does, like a price for each item, it is a direct proportion.', '두 관계를 구별하려면 무엇이 일정한지 보면 되는데, 물건 한 개의 값처럼 $\\frac{y}{x}$의 값이 일정하면 정비례 관계이다.'],
          ['If the product $xy$ stays the same, like a fixed job shared among workers, it is an inverse proportion.', '여럿이 나누어 하는 정해진 양의 일처럼 $xy$의 값이 일정하면 반비례 관계이다.'],
        ] },
        { kind: 'example', q: ['A car uses $3$ L of fuel to go $45$ km; how much fuel does it need for $120$ km?', '$45$ km를 가는 데 연료 $3$ L를 쓰는 자동차가 $120$ km를 가려면 연료가 몇 L 필요할까?'], steps: [
          ['The fuel $y$ L is in direct proportion to the distance $x$ km, so $y = ax$.', '연료의 양 $y$ L는 달린 거리 $x$ km에 정비례하므로 $y = ax$이다.'],
          ['From $3 = a × 45$, $a = \\frac{3}{45} = \\frac{1}{15}$, so $y = \\frac{1}{15}x$.', '$3 = a × 45$에서 $a = \\frac{3}{45} = \\frac{1}{15}$이므로 $y = \\frac{1}{15}x$이다.'],
          ['For $x = 120$, $y = \\frac{120}{15} = 8$, so the car needs $8$ L.', '$x = 120$일 때 $y = \\frac{120}{15} = 8$이므로 연료 $8$ L가 필요하다.'],
        ] },
        { kind: 'example', q: ['If $6$ people paint a fence in $4$ hours, how long do $8$ people take, all working at the same speed?', '같은 빠르기로 일하는 $6$명이 $4$시간 걸려 칠하는 울타리를 $8$명이 칠하면 몇 시간이 걸릴까?'], steps: [
          ['The number of people $x$ times the hours $y$ is always $6 × 4 = 24$, so $y = \\frac{24}{x}$.', '사람 수 $x$와 걸리는 시간 $y$의 곱은 항상 $6 × 4 = 24$이므로 $y = \\frac{24}{x}$이다.'],
          ['For $x = 8$, $y = \\frac{24}{8} = 3$, so $8$ people take $3$ hours.', '$x = 8$일 때 $y = \\frac{24}{8} = 3$이므로 $8$명이 하면 $3$시간이 걸린다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['coordinate', '좌표'],
    ['x-axis', 'x축'],
    ['y-axis', 'y축'],
    ['coordinate axes', '좌표축'],
    ['origin', '원점'],
    ['coordinate plane', '좌표평면'],
    ['ordered pair', '순서쌍'],
    ['x-coordinate', 'x좌표'],
    ['y-coordinate', 'y좌표'],
    ['quadrant', '사분면'],
    ['variable', '변수'],
    ['graph', '그래프'],
    ['direct proportion', '정비례'],
    ['inverse proportion', '반비례'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 6, Unit 7: Rational Numbers', url: 'https://im.kendallhunt.com/MS/students/1/7/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 2: Introducing Proportional Relationships', url: 'https://im.kendallhunt.com/MS/students/2/2/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 11.1 Use the Rectangular Coordinate System', url: 'https://openstax.org/books/prealgebra-2e/pages/11-1-use-the-rectangular-coordinate-system', licence: 'CC BY-NC-SA 4.0' },
  ],
};
