import type { Chapter } from '../types';

// Written for Math Note. Adapted from IM 6–8 Math, Grade 8, Unit 8 (squares on the sides, the proof with four copies of a
// right triangle in a square of side a + b, the converse, distances in the coordinate plane). Square roots come in
// Chapter 21, so every length here is a whole number or is described by its square. Further study: OpenStax Prealgebra 2e 9.3.
export const chapter: Chapter = {
  id: 'pythagorean-theorem',
  bigIdea: [
    'In every right triangle, the squares on the two shorter sides add up to the square on the longest side, and this one fact lets us measure lengths we cannot reach.',
    '모든 직각삼각형에서 짧은 두 변 위의 정사각형의 넓이의 합은 가장 긴 변 위의 정사각형의 넓이와 같고, 이 사실 하나로 직접 잴 수 없는 길이도 구할 수 있다.',
  ],
  sections: [
    {
      title: ['The Pythagorean theorem', '피타고라스 정리'],
      blocks: [
        { kind: 'p', s: [
          ['In a **right triangle**, the side across from the right angle is the **hypotenuse**, and it is always the longest side.', '**직각삼각형**에서 직각의 대변을 **빗변**이라 하며, 빗변은 항상 가장 긴 변이다.'],
          ['Draw a square on each side of a right triangle whose sides are $3$, $4$ and $5$.', '세 변의 길이가 $3$, $4$, $5$인 직각삼각형의 각 변 위에 정사각형을 그려 보자.'],
          ['The squares have areas $9$, $16$ and $25$, and $9 + 16 = 25$.', '세 정사각형의 넓이는 $9$, $16$, $25$이고 $9 + 16 = 25$이다.'],
          ['This is no accident: in every right triangle, the two smaller squares together have the same area as the square on the hypotenuse.', '이는 우연이 아니며, 모든 직각삼각형에서 작은 두 정사각형의 넓이의 합은 빗변 위의 정사각형의 넓이와 같다.'],
          ['If the two shorter sides are $a$ and $b$ and the hypotenuse is $c$, this fact is the **Pythagorean theorem**.', '직각을 낀 두 변의 길이를 $a$, $b$, 빗변의 길이를 $c$라고 할 때, 이 사실을 **피타고라스 정리**라고 한다.'],
        ] },
        { kind: 'math', lines: ['a^2 + b^2 = c^2'] },
        { kind: 'why', s: [
          ['The theorem is about areas, since $a^2$ is the area of a square with side $a$.', '$a^2$은 한 변의 길이가 $a$인 정사각형의 넓이이므로 이 정리는 넓이에 대한 성질이다.'],
          ['It works only for right triangles: sides $2$, $3$ and $4$ give $2^2 + 3^2 = 13$, but $4^2 = 16$.', '이 성질은 직각삼각형에서만 성립하며, 세 변의 길이가 $2$, $3$, $4$인 삼각형에서는 $2^2 + 3^2 = 13$이지만 $4^2 = 16$이다.'],
        ] },
        { kind: 'check', q: ['The squares on the two shorter sides of a right triangle have areas $36$ and $64$; how long is the hypotenuse?', '직각삼각형에서 직각을 낀 두 변 위의 정사각형의 넓이가 $36$, $64$일 때, 빗변의 길이를 구하여라.'], a: [
          ['The square on the hypotenuse has area $36 + 64 = 100$, and $10^2 = 100$, so the hypotenuse is $10$.', '빗변 위의 정사각형의 넓이는 $36 + 64 = 100$이고 $10^2 = 100$이므로 빗변의 길이는 $10$이다.'],
        ] },
      ],
    },
    {
      title: ['Why it is true: a picture proof', '피타고라스 정리가 성립하는 이유'],
      blocks: [
        { kind: 'p', s: [
          ['Take four copies of a right triangle with shorter sides $a$, $b$ and hypotenuse $c$, and a square frame with side $a + b$.', '직각을 낀 두 변의 길이가 $a$, $b$이고 빗변의 길이가 $c$인 직각삼각형 네 개와 한 변의 길이가 $a + b$인 정사각형 틀을 준비하자.'],
        ] },
        { kind: 'figure', w: 320, h: 165, caption: ['The same four triangles leave a square of side $c$ on the left, and squares of sides $a$ and $b$ on the right.', '같은 네 삼각형을 놓으면 왼쪽에는 한 변의 길이가 $c$인 정사각형이, 오른쪽에는 한 변의 길이가 각각 $a$, $b$인 두 정사각형이 남는다.'], svg: `
          <polygon class="acc fill" points="75,30 150,75 105,150 30,105"/>
          <rect class="ln none" x="30" y="30" width="120" height="120"/>
          <text class="lbl it" x="52.5" y="24" text-anchor="middle">a</text>
          <text class="lbl it" x="112.5" y="24" text-anchor="middle">b</text>
          <text class="lbl it" x="22" y="72" text-anchor="end">b</text>
          <text class="lbl it" x="22" y="132" text-anchor="end">a</text>
          <text class="lbl it" x="107" y="66" text-anchor="middle">c</text>
          <rect class="acc fill" x="180" y="30" width="45" height="45"/>
          <rect class="acc fill" x="225" y="75" width="75" height="75"/>
          <rect class="ln none" x="180" y="30" width="120" height="120"/>
          <line class="ln" x1="225" y1="75" x2="300" y2="30"/>
          <line class="ln" x1="180" y1="150" x2="225" y2="75"/>
          <text class="lbl it" x="202.5" y="24" text-anchor="middle">a</text>
          <text class="lbl it" x="262.5" y="24" text-anchor="middle">b</text>
          <text class="lbl it" x="172" y="57" text-anchor="end">a</text>
          <text class="lbl it" x="172" y="117" text-anchor="end">b</text>` },
        { kind: 'why', s: [
          ['On the left, the triangles sit in the four corners, and the space in the middle has four sides of length $c$.', '왼쪽 그림처럼 네 삼각형을 네 모퉁이에 놓으면 가운데 남은 부분은 네 변의 길이가 모두 $c$이다.'],
          ['Each of its corners is $180° - 90° = 90°$, because the two acute angles of the triangle, which add up to $90°$, sit beside it on a straight side.', '가운데 도형의 각 꼭짓점 옆에는 합이 $90°$인 삼각형의 두 예각이 한 변 위에 놓이므로, 그 꼭짓점의 각은 $180° - 90° = 90°$이다.'],
          ['So the middle is a square, with area $c^2$.', '따라서 가운데는 넓이가 $c^2$인 정사각형이다.'],
          ['On the right, the same triangles are paired into two rectangles, and the space left is two squares with areas $a^2$ and $b^2$.', '오른쪽 그림처럼 같은 삼각형을 두 개씩 붙여 직사각형 두 개를 만들면, 남은 부분은 넓이가 $a^2$, $b^2$인 두 정사각형이다.'],
          ['The big square and the triangles are the same both times, so the spaces left are equal: $a^2 + b^2 = c^2$.', '두 경우 모두 큰 정사각형과 네 삼각형이 같으므로 남은 넓이도 같아서 $a^2 + b^2 = c^2$이다.'],
        ] },
        { kind: 'check', q: ['In the left picture with $a = 3$ and $b = 4$, find the area of the big square, of the four triangles together, and of the middle square.', '왼쪽 그림에서 $a = 3$, $b = 4$일 때, 큰 정사각형, 네 삼각형 전체, 가운데 정사각형의 넓이를 각각 구하여라.'], a: [
          ['The big square is $7^2 = 49$ and the four triangles are $4 × \\frac{1}{2} × 3 × 4 = 24$.', '큰 정사각형은 $7^2 = 49$이고 네 삼각형은 $4 × \\frac{1}{2} × 3 × 4 = 24$이다.'],
          ['So the middle square is $49 - 24 = 25 = 5^2$, which fits $c = 5$.', '따라서 가운데 정사각형은 $49 - 24 = 25 = 5^2$이고, 이는 $c = 5$와 맞는다.'],
        ] },
      ],
    },
    {
      title: ['Finding a missing side', '모르는 변의 길이 구하기'],
      blocks: [
        { kind: 'p', s: [
          ['If you know two sides of a right triangle, the theorem gives the third.', '직각삼각형에서 두 변의 길이를 알면 피타고라스 정리로 나머지 한 변의 길이를 구할 수 있다.'],
        ] },
        { kind: 'why', s: [
          ['Since $c^2 = a^2 + b^2$ is bigger than both $a^2$ and $b^2$, the hypotenuse is always the longest side.', '$c^2 = a^2 + b^2$은 $a^2$과 $b^2$보다 크므로 빗변은 항상 가장 긴 변이다.'],
          ['So first decide which side is the hypotenuse; to find it, add the squares, and to find a shorter side, subtract.', '그러므로 먼저 어느 변이 빗변인지 정하고, 빗변을 구할 때는 두 제곱을 더하며 다른 변을 구할 때는 뺀다.'],
        ] },
        { kind: 'example', q: ['The two shorter sides of a right triangle are $5$ and $12$; find the hypotenuse.', '직각삼각형에서 직각을 낀 두 변의 길이가 $5$, $12$일 때, 빗변의 길이를 구하여라.'], steps: [
          ['$c^2 = 5^2 + 12^2 = 25 + 144 = 169$.', '$c^2 = 5^2 + 12^2 = 25 + 144 = 169$.'],
          ['Since $13^2 = 169$, the hypotenuse is $13$.', '$13^2 = 169$이므로 빗변의 길이는 $13$이다.'],
        ] },
        { kind: 'example', q: ['The hypotenuse of a right triangle is $17$ and another side is $8$; find the third side.', '직각삼각형에서 빗변의 길이가 $17$, 다른 한 변의 길이가 $8$일 때, 나머지 한 변의 길이를 구하여라.'], steps: [
          ['$8^2 + b^2 = 17^2$, so $b^2 = 289 - 64 = 225$.', '$8^2 + b^2 = 17^2$이므로 $b^2 = 289 - 64 = 225$이다.'],
          ['Since $15^2 = 225$, the third side is $15$.', '$15^2 = 225$이므로 나머지 한 변의 길이는 $15$이다.'],
        ] },
        { kind: 'check', q: ['The two shorter sides of a right triangle are $2$ and $4$; what can you say about the hypotenuse?', '직각삼각형에서 직각을 낀 두 변의 길이가 $2$, $4$일 때, 빗변의 길이에 대하여 무엇을 알 수 있을까?'], a: [
          ['$c^2 = 2^2 + 4^2 = 20$, so the hypotenuse is the length whose square is $20$.', '$c^2 = 2^2 + 4^2 = 20$이므로 빗변의 길이는 제곱하여 $20$이 되는 양수이다.'],
          ['No whole number works, since $4^2 = 16$ and $5^2 = 25$; Chapter 21 gives such numbers a name.', '$4^2 = 16$, $5^2 = 25$이므로 그런 자연수는 없으며, 21단원에서 이런 수에 이름을 붙인다.'],
        ] },
      ],
    },
    {
      title: ['Testing for a right angle', '직각삼각형이 되는 조건'],
      blocks: [
        { kind: 'p', s: [
          ['Now turn the theorem around: if the sides of a triangle satisfy $a^2 + b^2 = c^2$, must it have a right angle?', '거꾸로, 세 변의 길이가 $a^2 + b^2 = c^2$을 만족하는 삼각형은 반드시 직각삼각형일까?'],
          ['It must: the angle across from the side $c$ is a right angle.', '반드시 그렇다. 길이가 $c$인 변의 대각이 직각이다.'],
        ] },
        { kind: 'why', s: [
          ['Build a second triangle with a right angle between sides of lengths $a$ and $b$.', '길이가 $a$, $b$인 두 변 사이의 끼인각이 직각인 삼각형을 하나 더 그리자.'],
          ['By the theorem, its hypotenuse $x$ has $x^2 = a^2 + b^2 = c^2$, so $x = c$.', '피타고라스 정리에 의해 이 삼각형의 빗변의 길이 $x$는 $x^2 = a^2 + b^2 = c^2$이므로 $x = c$이다.'],
          ['The two triangles have the same three sides, so they are congruent by SSS.', '두 삼각형은 세 변의 길이가 각각 같으므로 SSS 합동이다.'],
          ['So the angle across from $c$ in the first triangle equals the right angle of the second.', '따라서 처음 삼각형에서 길이가 $c$인 변의 대각은 둘째 삼각형의 직각과 크기가 같다.'],
        ] },
        { kind: 'example', q: ['Is a triangle with sides $8$, $15$ and $17$ a right triangle?', '세 변의 길이가 $8$, $15$, $17$인 삼각형은 직각삼각형일까?'], steps: [
          ['The longest side is $17$, and $8^2 + 15^2 = 64 + 225 = 289$.', '가장 긴 변의 길이는 $17$이고, $8^2 + 15^2 = 64 + 225 = 289$이다.'],
          ['$17^2 = 289$ too, so it is a right triangle, with the right angle across from the side of length $17$.', '$17^2 = 289$이므로 이 삼각형은 길이가 $17$인 변의 대각이 직각인 직각삼각형이다.'],
        ] },
        { kind: 'check', q: ['Which is a right triangle: one with sides $6$, $7$ and $9$, or one with sides $20$, $21$ and $29$?', '세 변의 길이가 $6$, $7$, $9$인 삼각형과 $20$, $21$, $29$인 삼각형 중 직각삼각형은 어느 것일까?'], a: [
          ['$20^2 + 21^2 = 400 + 441 = 841 = 29^2$, so the second one is a right triangle.', '$20^2 + 21^2 = 400 + 441 = 841 = 29^2$이므로 두 번째 삼각형이 직각삼각형이다.'],
          ['$6^2 + 7^2 = 36 + 49 = 85$, but $9^2 = 81$, so the first one is not.', '$6^2 + 7^2 = 36 + 49 = 85$이지만 $9^2 = 81$이므로 첫 번째 삼각형은 직각삼각형이 아니다.'],
        ] },
      ],
    },
    {
      title: ['Diagonals and distances', '대각선의 길이와 두 점 사이의 거리'],
      blocks: [
        { kind: 'p', s: [
          ['A **diagonal** cuts a rectangle into two right triangles, and the diagonal is their hypotenuse.', '직사각형의 **대각선**은 직사각형을 두 직각삼각형으로 나누고, 대각선은 그 빗변이 된다.'],
        ] },
        { kind: 'example', q: ['A rectangle is $24$ cm long and $7$ cm wide; how long is its diagonal?', '가로가 $24$ cm, 세로가 $7$ cm인 직사각형의 대각선의 길이를 구하여라.'], steps: [
          ['$d^2 = 24^2 + 7^2 = 576 + 49 = 625$.', '$d^2 = 24^2 + 7^2 = 576 + 49 = 625$.'],
          ['Since $25^2 = 625$, the diagonal is $25$ cm.', '$25^2 = 625$이므로 대각선의 길이는 $25$ cm이다.'],
        ] },
        { kind: 'p', s: [
          ['On the **coordinate plane**, the segment joining two points is the hypotenuse of a right triangle with one horizontal side and one vertical side.', '**좌표평면** 위의 두 점을 잇는 선분은 가로 방향의 변과 세로 방향의 변을 가진 직각삼각형의 빗변이다.'],
        ] },
        { kind: 'figure', w: 205, h: 218, caption: ['From $A(-2, -3)$ to $B(4, 5)$ is $6$ across and $8$ up, so $AB^2 = 6^2 + 8^2 = 100$ and $AB = 10$.', '$A(-2, -3)$에서 $B(4, 5)$까지는 가로로 $6$, 세로로 $8$이므로 $AB^2 = 6^2 + 8^2 = 100$이고 $AB = 10$이다.'], svg: `
          <path class="soft" d="M30 20V200M48 20V200M66 20V200M102 20V200M120 20V200M138 20V200M156 20V200M174 20V200M30 20H174M30 38H174M30 56H174M30 74H174M30 92H174M30 110H174M30 146H174M30 164H174M30 182H174M30 200H174"/>
          <line class="ln" x1="24" y1="128" x2="182" y2="128"/>
          <line class="ln" x1="84" y1="206" x2="84" y2="14"/>
          <line class="ln" x1="48" y1="182" x2="156" y2="182"/>
          <line class="ln" x1="156" y1="182" x2="156" y2="38"/>
          <polyline class="ln" points="146,182 146,172 156,172"/>
          <line class="acc" x1="48" y1="182" x2="156" y2="38"/>
          <circle class="dot acc" cx="48" cy="182" r="3"/>
          <circle class="dot acc" cx="156" cy="38" r="3"/>
          <text class="lbl" x="42" y="198" text-anchor="end">A</text>
          <text class="lbl" x="162" y="36">B</text>
          <text class="sm" x="102" y="197" text-anchor="middle">6</text>
          <text class="sm" x="162" y="114">8</text>
          <text class="sm" x="100" y="92" text-anchor="middle">10</text>
          <text class="sm" x="79" y="123" text-anchor="end">O</text>
          <text class="sm it" x="187" y="132">x</text>
          <text class="sm it" x="90" y="22">y</text>` },
        { kind: 'why', s: [
          ['The horizontal side is the difference of the $x$-coordinates, and the vertical side is the difference of the $y$-coordinates.', '가로 방향 변의 길이는 두 점의 $x$좌표의 차이고, 세로 방향 변의 길이는 $y$좌표의 차이다.'],
          ['Squaring makes the order of subtraction not matter, since $(-6)^2 = 6^2$.', '$(-6)^2 = 6^2$처럼 제곱하면 부호가 사라지므로 어느 쪽에서 빼도 결과가 같다.'],
        ] },
        { kind: 'math', lines: ['A(x_1, y_1), B(x_2, y_2)', 'AB^2 = (x_2 - x_1)^2 + (y_2 - y_1)^2'] },
        { kind: 'check', q: ['Find the distance between $P(1, -2)$ and $Q(-4, 10)$.', '두 점 $P(1, -2)$, $Q(-4, 10)$ 사이의 거리를 구하여라.'], a: [
          ['$PQ^2 = (-4 - 1)^2 + (10 - (-2))^2 = 25 + 144 = 169$, and $13^2 = 169$, so $PQ = 13$.', '$PQ^2 = (-4 - 1)^2 + (10 - (-2))^2 = 25 + 144 = 169$이고 $13^2 = 169$이므로 $PQ = 13$이다.'],
        ] },
      ],
    },
    {
      title: ['Acute, right or obtuse?', '예각삼각형, 직각삼각형, 둔각삼각형'],
      blocks: [
        { kind: 'p', s: [
          ['A triangle is an **acute triangle** if all its angles are less than $90°$, and an **obtuse triangle** if one angle is more than $90°$.', '세 내각이 모두 $90°$보다 작은 삼각형을 **예각삼각형**, 한 내각이 $90°$보다 큰 삼각형을 **둔각삼각형**이라고 한다.'],
          ['For a triangle with sides $a ≤ b ≤ c$, comparing $c^2$ with $a^2 + b^2$ tells you which kind it is.', '세 변의 길이가 $a ≤ b ≤ c$인 삼각형에서 $c^2$과 $a^2 + b^2$의 크기를 비교하면 어떤 삼각형인지 알 수 있다.'],
        ] },
        { kind: 'math', lines: ['c^2 < a^2 + b^2 → ∠C < 90°', 'c^2 = a^2 + b^2 → ∠C = 90°', 'c^2 > a^2 + b^2 → ∠C > 90°'] },
        { kind: 'figure', w: 250, h: 152, caption: ['Keeping $a$ and $b$ and opening $∠C$ from $60°$ to $90°$ to $120°$ makes the third side longer.', '$a$, $b$는 그대로 두고 $∠C$를 $60°$, $90°$, $120°$로 벌리면 셋째 변이 점점 길어진다.'], svg: `
          <line class="ln" x1="80" y1="125" x2="230" y2="125"/>
          <line class="soft" x1="80" y1="125" x2="127.5" y2="42.7"/>
          <line class="ln" x1="80" y1="125" x2="80" y2="30"/>
          <line class="soft" x1="80" y1="125" x2="32.5" y2="42.7"/>
          <line class="ln dash" x1="127.5" y1="42.7" x2="230" y2="125"/>
          <line class="acc" x1="80" y1="30" x2="230" y2="125"/>
          <line class="ln dash" x1="32.5" y1="42.7" x2="230" y2="125"/>
          <polyline class="ln" points="80,115 90,115 90,125"/>
          <circle class="dot" cx="127.5" cy="42.7" r="3"/>
          <circle class="dot acc" cx="80" cy="30" r="3"/>
          <circle class="dot" cx="32.5" cy="42.7" r="3"/>
          <text class="sm" x="133" y="40">60°</text>
          <text class="sm" x="80" y="21" text-anchor="middle">90°</text>
          <text class="sm" x="32" y="33" text-anchor="middle">120°</text>
          <text class="lbl" x="74" y="140" text-anchor="end">C</text>
          <text class="lbl it" x="155" y="141" text-anchor="middle">a</text>
          <text class="lbl it" x="72" y="80" text-anchor="end">b</text>` },
        { kind: 'why', s: [
          ['Let $∠C$ be the angle between the sides $a$ and $b$, across from $c$, and open or close it like a door on its hinge.', '길이가 $a$, $b$인 두 변의 끼인각, 즉 $c$의 대각을 $∠C$라 하고, 이 각을 문처럼 벌리거나 좁혀 보자.'],
          ['At exactly $90°$, the third side has $c^2 = a^2 + b^2$.', '$∠C$가 꼭 $90°$일 때 셋째 변은 $c^2 = a^2 + b^2$을 만족한다.'],
          ['Closing the angle brings the ends together, so $c$ gets shorter; opening it pushes them apart, so $c$ gets longer.', '각을 좁히면 두 끝이 가까워져 $c$가 짧아지고, 벌리면 두 끝이 멀어져 $c$가 길어진다.'],
          ['So $c^2 < a^2 + b^2$ means $∠C < 90°$, and $c^2 > a^2 + b^2$ means $∠C > 90°$.', '따라서 $c^2 < a^2 + b^2$이면 $∠C < 90°$이고, $c^2 > a^2 + b^2$이면 $∠C > 90°$이다.'],
          ['The other two angles are always less than $90°$, because the same test gives, for example, $a^2 ≤ c^2 < b^2 + c^2$.', '같은 방법으로 비교하면 예를 들어 $a^2 ≤ c^2 < b^2 + c^2$이므로 나머지 두 각은 항상 $90°$보다 작다.'],
          ['So the angle across from the longest side alone decides the kind of triangle.', '따라서 가장 긴 변의 대각만 보면 삼각형의 종류를 알 수 있다.'],
        ] },
        { kind: 'example', q: ['Is a triangle with sides $5$, $6$ and $8$ acute, right or obtuse?', '세 변의 길이가 $5$, $6$, $8$인 삼각형은 예각삼각형, 직각삼각형, 둔각삼각형 중 어느 것일까?'], steps: [
          ['The longest side is $8$, and $8^2 = 64$, while $5^2 + 6^2 = 25 + 36 = 61$.', '가장 긴 변의 길이는 $8$이고, $8^2 = 64$, $5^2 + 6^2 = 25 + 36 = 61$이다.'],
          ['Since $64 > 61$, the angle across from the side $8$ is more than $90°$, so the triangle is obtuse.', '$64 > 61$이므로 길이가 $8$인 변의 대각은 $90°$보다 크고, 이 삼각형은 둔각삼각형이다.'],
        ] },
        { kind: 'check', q: ['Is a triangle with sides $4$, $5$ and $6$ acute, right or obtuse?', '세 변의 길이가 $4$, $5$, $6$인 삼각형은 어떤 삼각형일까?'], a: [
          ['$6^2 = 36$ and $4^2 + 5^2 = 41$, so $36 < 41$ and the triangle is acute.', '$6^2 = 36$, $4^2 + 5^2 = 41$이므로 $36 < 41$이고, 이 삼각형은 예각삼각형이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['right triangle', '직각삼각형'],
    ['hypotenuse', '빗변'],
    ['Pythagorean theorem', '피타고라스 정리'],
    ['diagonal', '대각선'],
    ['coordinate plane', '좌표평면'],
    ['acute triangle', '예각삼각형'],
    ['obtuse triangle', '둔각삼각형'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 8: Pythagorean Theorem and Irrational Numbers', url: 'https://im.kendallhunt.com/MS/students/3/8/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 9.3 Use Properties of Angles, Triangles, and the Pythagorean Theorem', url: 'https://openstax.org/books/prealgebra-2e/pages/9-3-use-properties-of-angles-triangles-and-the-pythagorean-theorem', licence: 'CC BY-NC-SA 4.0' },
  ],
};
