import type { Chapter } from '../types';

// Written for Math Note. The parallel-line proof of the triangle's angle sum is adapted from IM 6–8 Math 8.1
// (lesson 16), and the circle's area from rearranged wedges from IM 6–8 Math 7.3, both CC BY 4.0.
export const chapter: Chapter = {
  id: 'plane-figures',
  bigIdea: [
    'Two simple facts, a straight line makes $180°$ and a full turn makes $360°$, explain the angles of every polygon and the size of every piece of a circle.',
    '직선이 이루는 각은 $180°$이고 한 바퀴는 $360°$라는 두 가지 간단한 사실로 모든 다각형의 각과 원의 모든 조각의 크기를 설명할 수 있다.',
  ],
  sections: [
    {
      title: ['Polygons: sides, vertices and angles', '다각형: 변, 꼭짓점, 각'],
      blocks: [
        { kind: 'p', s: [
          ['A **polygon** is a flat shape closed in by three or more line segments.', '세 개 이상의 선분으로 둘러싸인 평면도형을 **다각형**이라고 한다.'],
          ['Each segment is a **side** of the polygon, and each point where two sides meet is a **vertex**.', '다각형을 이루는 각 선분을 **변**, 두 변이 만나는 점을 **꼭짓점**이라고 한다.'],
          ['A polygon with $n$ sides also has $n$ vertices, and we call it an $n$-gon.', '변이 $n$개인 다각형은 꼭짓점도 $n$개이고, 이것을 $n$각형이라고 부른다.'],
          ['The angle inside the polygon between two sides that meet is an **interior angle**.', '다각형에서 이웃한 두 변이 이루는 내부의 각을 **내각**이라고 한다.'],
          ['At each vertex, one side and the extension of the next side make an **exterior angle**.', '각 꼭짓점에서 한 변과 그 변에 이웃한 변의 연장선이 이루는 각을 그 꼭짓점에서의 **외각**이라고 한다.'],
        ] },
        { kind: 'figure', w: 240, h: 160, caption: ['At $B$, the interior angle and the exterior angle lie along one straight line, so they add up to $180°$.', '꼭짓점 $B$에서 내각과 외각은 한 직선을 따라 놓이므로 크기의 합이 $180°$이다.'], svg: `
          <polygon class="ln none" points="40,128 170,128 192,68 120,30 35,68"/>
          <line class="ln dash" x1="170" y1="128" x2="228" y2="128"/>
          <path class="ln none" d="M154 128 A16 16 0 0 1 175.5 113"/>
          <path class="ln acc none" d="M184 128 A14 14 0 0 0 174.8 114.9"/>
          <text class="sm" x="150" y="108" text-anchor="middle">110°</text>
          <text class="sm acc" x="201" y="116" text-anchor="middle">70°</text>
          <text class="lbl" x="36" y="146" text-anchor="middle">A</text>
          <text class="lbl" x="170" y="146" text-anchor="middle">B</text>
          <text class="lbl" x="204" y="66" text-anchor="middle">C</text>
          <text class="lbl" x="120" y="22" text-anchor="middle">D</text>
          <text class="lbl" x="24" y="70" text-anchor="middle">E</text>` },
        { kind: 'why', s: [
          ['A side and its extension lie on one straight line, and the interior and exterior angles sit side by side on it.', '한 변과 그 연장선은 한 직선 위에 있고, 내각과 외각은 그 직선 위에 나란히 붙어 있다.'],
          ['Together they fill the straight line, which makes $180°$, so at every vertex the interior and exterior angles add up to $180°$.', '두 각이 함께 $180°$인 직선을 채우므로, 어느 꼭짓점에서나 내각과 외각의 크기의 합은 $180°$이다.'],
        ] },
      ],
    },
    {
      title: ['Diagonals: counting each one once', '대각선: 하나씩 빠짐없이 세기'],
      blocks: [
        { kind: 'p', s: [
          ['A **diagonal** is a segment that joins two vertices that are not next to each other.', '다각형에서 서로 이웃하지 않는 두 꼭짓점을 이은 선분을 **대각선**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['From one vertex of an $n$-gon, you cannot draw a diagonal to itself or to its two neighbors, so you can draw $n - 3$.', '$n$각형의 한 꼭짓점에서는 자기 자신과 이웃한 두 꼭짓점으로 대각선을 그을 수 없으므로 $n - 3$개를 그을 수 있다.'],
          ['Doing this at all $n$ vertices gives $n(n - 3)$, but that counts every diagonal twice, once from each end.', '이것을 $n$개의 꼭짓점 모두에서 하면 $n(n - 3)$이 되지만, 대각선마다 양 끝에서 한 번씩 두 번 센 것이다.'],
          ['So we divide by $2$ to count each diagonal once.', '그래서 $2$로 나누어야 대각선을 하나씩 한 번만 세게 된다.'],
        ] },
        { kind: 'math', lines: ['\\text{diagonals from one vertex} = n - 3', '\\text{all the diagonals of an }n\\text{-gon} = \\frac{n(n - 3)}{2}'] },
        { kind: 'example', q: ['How many diagonals does a decagon, a polygon with $10$ sides, have?', '변이 $10$개인 다각형, 즉 십각형의 대각선은 모두 몇 개일까?'], steps: [
          ['From each vertex you can draw $10 - 3 = 7$ diagonals.', '한 꼭짓점에서 대각선을 $10 - 3 = 7$개 그을 수 있다.'],
          ['Each one is counted from both ends, so there are $\\frac{10 × 7}{2} = 35$ diagonals.', '대각선마다 양 끝에서 한 번씩 세었으므로 대각선은 모두 $\\frac{10 × 7}{2} = 35$개이다.'],
        ] },
        { kind: 'check', q: ['Which polygon has $20$ diagonals?', '대각선이 $20$개인 다각형은 무엇일까?'], a: [
          ['We need $n(n - 3) = 40$, and $8 × 5 = 40$, so $n = 8$: it is an octagon.', '$n(n - 3) = 40$이어야 하고 $8 × 5 = 40$이므로 $n = 8$, 즉 팔각형이다.'],
        ] },
      ],
    },
    {
      title: ['The angles of a triangle', '삼각형의 내각과 외각'],
      blocks: [
        { kind: 'p', s: [
          ['Tear the three corners off any paper triangle, and they always fit together along a straight line.', '종이 삼각형의 세 꼭짓점 부분을 찢어서 붙여 보면 언제나 한 직선을 따라 꼭 맞게 붙는다.'],
        ] },
        { kind: 'figure', w: 280, h: 160, caption: ['The line $l$ through $A$ is parallel to $\\overline{BC}$, so the two angles marked $b$ are equal, and so are the two marked $c$.', '점 $A$를 지나는 직선 $l$은 $\\overline{BC}$와 평행하므로 $b$로 표시한 두 각의 크기가 같고, $c$로 표시한 두 각의 크기도 같다.'], svg: `
          <line class="ln acc" x1="20" y1="40" x2="256" y2="40"/>
          <text class="lbl it" x="264" y="44" text-anchor="middle">l</text>
          <polygon class="ln none" points="90,40 40,130 220,130"/>
          <path class="ln none" d="M58 130 A18 18 0 0 0 48.7 114.3"/>
          <path class="ln none" d="M72 40 A18 18 0 0 0 81.3 55.7"/>
          <path class="ln none" d="M198 130 A22 22 0 0 1 201.9 117.5"/>
          <path class="ln none" d="M112 40 A22 22 0 0 1 108.1 52.5"/>
          <path class="ln none" d="M84.2 50.5 A12 12 0 0 0 99.9 46.8"/>
          <text class="sm it" x="66" y="119" text-anchor="middle">b</text>
          <text class="sm it" x="66" y="58" text-anchor="middle">b</text>
          <text class="sm it" x="187" y="124" text-anchor="middle">c</text>
          <text class="sm it" x="123" y="54" text-anchor="middle">c</text>
          <text class="sm it" x="95" y="67" text-anchor="middle">a</text>
          <text class="lbl" x="90" y="29" text-anchor="middle">A</text>
          <text class="lbl" x="34" y="146" text-anchor="middle">B</text>
          <text class="lbl" x="226" y="146" text-anchor="middle">C</text>` },
        { kind: 'why', s: [
          ['To see why this holds for every triangle, draw the line $l$ through $A$ parallel to $\\overline{BC}$.', '모든 삼각형에서 그런 까닭을 알아보기 위해 점 $A$를 지나고 $\\overline{BC}$에 평행한 직선 $l$을 긋는다.'],
          ['The angle at $B$ and the angle to the left of $A$ are alternate angles between parallel lines, so they are equal.', '$B$에서의 각과 $A$의 왼쪽에 있는 각은 평행선에서의 엇각이므로 크기가 같다.'],
          ['In the same way, the angle at $C$ equals the angle to the right of $A$.', '같은 방법으로 $C$에서의 각은 $A$의 오른쪽에 있는 각과 크기가 같다.'],
          ['At $A$, the angles $b$, $a$ and $c$ fill the straight line $l$, so $a + b + c = 180°$, and these are the triangle’s three angles.', '점 $A$에서 세 각 $b$, $a$, $c$가 직선 $l$을 채우므로 $a + b + c = 180°$이고, 이 세 각이 바로 삼각형의 세 내각이다.'],
        ] },
        { kind: 'math', lines: ['∠A + ∠B + ∠C = 180°'] },
        { kind: 'why', s: [
          ['Extend $\\overline{BC}$ past $C$: the exterior angle at $C$ and $∠C$ fill a straight line, so they add up to $180°$.', '$\\overline{BC}$의 연장선을 그으면 $C$에서의 외각과 $∠C$가 한 직선을 채우므로 크기의 합은 $180°$이다.'],
          ['The three interior angles also add up to $180°$, so $∠A + ∠B$ is also what is left of $180°$ after $∠C$.', '세 내각의 크기의 합도 $180°$이므로 $∠A + ∠B$도 $180°$에서 $∠C$를 뺀 나머지이다.'],
          ['So the exterior angle at $C$ equals $∠A + ∠B$, the sum of the two interior angles that are not next to it.', '따라서 $C$에서의 외각의 크기는 그와 이웃하지 않는 두 내각의 크기의 합 $∠A + ∠B$와 같다.'],
        ] },
        { kind: 'math', lines: ['(\\text{exterior angle at } C) = ∠A + ∠B'] },
        { kind: 'example', q: ['In $△ABC$, $∠A = 55°$ and $∠B = 70°$; find $∠C$ and the exterior angle at $C$.', '$△ABC$에서 $∠A = 55°$, $∠B = 70°$일 때 $∠C$의 크기와 $C$에서의 외각의 크기를 구하여라.'], steps: [
          ['The interior angles add up to $180°$, so $∠C = 180° - (55° + 70°) = 55°$.', '세 내각의 크기의 합이 $180°$이므로 $∠C = 180° - (55° + 70°) = 55°$이다.'],
          ['The exterior angle at $C$ is $55° + 70° = 125°$, and indeed $55° + 125° = 180°$.', '$C$에서의 외각의 크기는 $55° + 70° = 125°$이고, 실제로 $55° + 125° = 180°$이다.'],
        ] },
        { kind: 'check', q: ['An exterior angle of a triangle is $110°$, and one of the two interior angles not next to it is $45°$; find the other one.', '삼각형의 한 외각의 크기가 $110°$이고 그와 이웃하지 않는 두 내각 중 하나의 크기가 $45°$일 때, 나머지 한 내각의 크기를 구하여라.'], a: [
          ['The exterior angle equals the two of them together, so the other one is $110° - 45° = 65°$.', '외각의 크기는 이웃하지 않는 두 내각의 크기의 합과 같으므로 나머지 한 내각의 크기는 $110° - 45° = 65°$이다.'],
        ] },
      ],
    },
    {
      title: ['The angles of a polygon', '다각형의 내각과 외각'],
      blocks: [
        { kind: 'p', s: [
          ['From one vertex of an $n$-gon, the $n - 3$ diagonals cut it into $n - 2$ triangles.', '$n$각형의 한 꼭짓점에서 대각선 $n - 3$개를 그으면 $n$각형은 $n - 2$개의 삼각형으로 나누어진다.'],
        ] },
        { kind: 'why', s: [
          ['Each diagonal cuts one piece into two, so $n - 3$ cuts leave $n - 2$ pieces, and every piece is a triangle.', '대각선을 하나 그을 때마다 조각이 하나씩 늘어나므로 $n - 3$번 자르면 $n - 2$개의 조각이 되고, 그 조각은 모두 삼각형이다.'],
          ['The angles of these triangles together make up exactly the interior angles of the polygon.', '이 삼각형들의 내각을 모두 모으면 정확히 다각형의 내각이 된다.'],
          ['Each triangle gives $180°$, so the interior angles of an $n$-gon add up to $180° × (n - 2)$.', '삼각형 하나의 내각의 크기의 합이 $180°$이므로 $n$각형의 내각의 크기의 합은 $180° × (n - 2)$이다.'],
        ] },
        { kind: 'math', lines: ['\\text{sum of the interior angles} = 180° × (n - 2)'] },
        { kind: 'why', s: [
          ['Now walk along the sides all the way around, and at each vertex turn by the exterior angle there.', '이번에는 변을 따라 한 바퀴 걸으면서 각 꼭짓점에서 그곳의 외각만큼 방향을 바꾼다고 해 보자.'],
          ['Back at the start you face the same way again, so you have turned exactly once around.', '출발점에 돌아오면 다시 처음과 같은 방향을 보게 되므로, 정확히 한 바퀴를 돈 것이다.'],
          ['One full turn is $360°$, so the exterior angles of any polygon add up to $360°$.', '한 바퀴는 $360°$이므로 어떤 다각형이든 외각의 크기의 합은 $360°$이다.'],
          ['The numbers agree: all the interior and exterior angles make $180° × n$, and taking away $180° × (n - 2)$ leaves $180° × 2 = 360°$.', '수로 확인해도 같다: 내각과 외각을 모두 더하면 $180° × n$이고, 여기서 $180° × (n - 2)$를 빼면 $180° × 2 = 360°$가 남는다.'],
        ] },
        { kind: 'math', lines: ['\\text{sum of the exterior angles} = 360°'] },
        { kind: 'p', s: [
          ['A **regular polygon** has all its sides equal and all its interior angles equal, so one angle is the sum divided by $n$.', '모든 변의 길이가 같고 모든 내각의 크기가 같은 다각형을 **정다각형**이라고 하며, 한 각의 크기는 합을 $n$으로 나눈 것이다.'],
        ] },
        { kind: 'math', lines: ['\\text{one interior angle} = \\frac{180° × (n - 2)}{n}', '\\text{one exterior angle} = \\frac{360°}{n}'] },
        { kind: 'example', q: ['Find one interior angle and one exterior angle of a regular octagon.', '정팔각형의 한 내각의 크기와 한 외각의 크기를 구하여라.'], steps: [
          ['One exterior angle is $\\frac{360°}{8} = 45°$.', '한 외각의 크기는 $\\frac{360°}{8} = 45°$이다.'],
          ['One interior angle is $180° - 45° = 135°$, and $\\frac{180° × 6}{8} = 135°$ gives the same answer.', '한 내각의 크기는 $180° - 45° = 135°$이고, $\\frac{180° × 6}{8} = 135°$로 구해도 같다.'],
        ] },
        { kind: 'check', q: ['One exterior angle of a regular polygon is $24°$; how many sides does it have?', '한 외각의 크기가 $24°$인 정다각형의 변은 몇 개일까?'], a: [
          ['Its exterior angles are all equal and add up to $360°$, so it has $360 ÷ 24 = 15$ sides.', '외각의 크기가 모두 같고 그 합이 $360°$이므로 변은 $360 ÷ 24 = 15$개이다.'],
        ] },
      ],
    },
    {
      title: ['Circles and sectors', '원과 부채꼴'],
      blocks: [
        { kind: 'p', s: [
          ['A **circle** is made of all the points at the same distance from one point, its center $O$.', '한 점 $O$에서 같은 거리에 있는 모든 점으로 이루어진 도형을 **원**이라 하고, 점 $O$를 원의 중심이라고 한다.'],
          ['Two points $A$ and $B$ on a circle split it into two curved parts, and each part is an **arc**, written arc $AB$.', '원 위의 두 점 $A$, $B$는 원을 두 부분으로 나누는데, 그 각 부분을 **호**라고 하고 호 $AB$로 나타낸다.'],
          ['The segment $\\overline{AB}$ is a **chord**, and a whole line through two points of the circle is a **secant**.', '선분 $\\overline{AB}$를 **현**이라고 하고, 원 위의 두 점을 지나는 직선을 **할선**이라고 한다.'],
          ['The radii $\\overline{OA}$ and $\\overline{OB}$ make the **central angle** $∠AOB$, and with arc $AB$ they close in a **sector**.', '두 반지름 $\\overline{OA}$, $\\overline{OB}$가 이루는 $∠AOB$를 **중심각**이라 하고, 두 반지름과 호 $AB$로 둘러싸인 도형을 **부채꼴**이라고 한다.'],
          ['A chord and its arc close in a **circular segment**, and a half circle is both a sector and a circular segment.', '현과 호로 둘러싸인 도형을 **활꼴**이라고 하며, 반원은 부채꼴이면서 동시에 활꼴이다.'],
        ] },
        { kind: 'figure', w: 240, h: 175, caption: ['The shaded sector $AOB$ has radius $r$, central angle $x°$ and arc length $l$; the dashed chord $\\overline{AB}$ cuts a circular segment off it.', '색칠한 부채꼴 $AOB$는 반지름이 $r$, 중심각이 $x°$, 호의 길이가 $l$이고, 점선인 현 $\\overline{AB}$는 여기서 활꼴을 잘라 낸다.'], svg: `
          <path class="fill" d="M110 92 L171.1 69.8 A65 65 0 0 0 68.2 42.2 Z"/>
          <circle class="ln none" cx="110" cy="92" r="65"/>
          <path class="ln acc none" d="M171.1 69.8 A65 65 0 0 0 68.2 42.2"/>
          <line class="ln" x1="110" y1="92" x2="171.1" y2="69.8"/>
          <line class="ln" x1="110" y1="92" x2="68.2" y2="42.2"/>
          <line class="ln dash" x1="171.1" y1="69.8" x2="68.2" y2="42.2"/>
          <path class="ln none" d="M123.2 87.2 A14 14 0 0 0 101 81.3"/>
          <circle class="dot" cx="110" cy="92" r="3"/>
          <text class="sm" x="118" y="72" text-anchor="middle">x°</text>
          <text class="lbl it" x="144" y="96" text-anchor="middle">r</text>
          <text class="lbl it acc" x="150" y="29" text-anchor="middle">l</text>
          <text class="lbl" x="110" y="110" text-anchor="middle">O</text>
          <text class="lbl" x="186" y="69" text-anchor="middle">A</text>
          <text class="lbl" x="57" y="35" text-anchor="middle">B</text>` },
        { kind: 'why', s: [
          ['Turn a circle about its center and it lands on itself, so sectors with equal central angles fit exactly on top of each other.', '원은 중심을 기준으로 돌려도 자기 자신과 겹치므로, 중심각의 크기가 같은 부채꼴끼리는 완전히 포개어진다.'],
          ['So equal central angles give equal arcs, equal chords and equal areas.', '따라서 중심각의 크기가 같으면 호의 길이, 현의 길이, 넓이가 각각 같다.'],
          ['A $60°$ sector is two $30°$ sectors side by side, so its arc and its area are doubled: both are proportional to the central angle.', '$60°$인 부채꼴은 $30°$인 부채꼴 두 개를 나란히 붙인 것이어서 호의 길이와 넓이가 두 배가 되므로, 둘 다 중심각의 크기에 정비례한다.'],
          ['A chord is different: two $30°$ chords make a bent path, the $60°$ chord is shorter, and so chords are not proportional to the central angle.', '현은 다르다: $30°$에 대한 현 두 개는 꺾인 선을 이루고 $60°$에 대한 현은 그보다 짧으므로, 현의 길이는 중심각의 크기에 정비례하지 않는다.'],
        ] },
        { kind: 'check', q: ['In one circle, a sector with a central angle of $40°$ has an arc of $6$ cm; how long is the arc when the central angle is $120°$?', '한 원에서 중심각의 크기가 $40°$인 부채꼴의 호의 길이가 $6$ cm일 때, 중심각의 크기가 $120°$인 부채꼴의 호의 길이는 몇 cm일까?'], a: [
          ['The central angle is $120 ÷ 40 = 3$ times as large, so the arc is $3 × 6 = 18$ cm.', '중심각의 크기가 $120 ÷ 40 = 3$배이므로 호의 길이는 $3 × 6 = 18$ cm이다.'],
        ] },
      ],
    },
    {
      title: ['Arc length and the area of a sector', '부채꼴의 호의 길이와 넓이'],
      blocks: [
        { kind: 'p', s: [
          ['The distance around a circle is its **circumference**, and in every circle it is a little more than $3$ times the diameter.', '원을 한 바퀴 돈 길이를 **원의 둘레**라고 하며, 어떤 원이든 그 길이는 지름의 $3$배보다 조금 길다.'],
          ['This ratio is the same for every circle, because any circle is an enlargement or a reduction of any other.', '어떤 원이든 다른 원을 확대하거나 축소한 모양이므로 이 비는 모든 원에서 같다.'],
          ['The ratio is called **pi** and written $π$, where $π = 3.14159…$, so the circumference is $π$ times the diameter, or $2πr$.', '이 비를 **원주율**이라 하고 기호 $π$로 나타내는데 $π = 3.14159…$이며, 원의 둘레의 길이는 지름의 $π$배인 $2πr$이다.'],
        ] },
        { kind: 'why', s: [
          ['To find the area, cut the circle into many equal thin sectors and lay them in a row, pointing up and down in turn.', '넓이를 구하려면 원을 같은 크기의 얇은 부채꼴 여러 개로 잘라서 위아래로 번갈아 한 줄로 늘어놓는다.'],
          ['The more pieces you cut, the more the row looks like a parallelogram, and then like a rectangle.', '조각을 많이 낼수록 늘어놓은 모양은 평행사변형에 가까워지고, 나아가 직사각형에 가까워진다.'],
          ['Its height is the radius $r$ and its base is half the circumference, $πr$, so the area is $πr × r = πr^2$.', '그 높이는 반지름 $r$이고 밑변의 길이는 원의 둘레의 절반인 $πr$이므로, 넓이는 $πr × r = πr^2$이다.'],
        ] },
        { kind: 'math', lines: ['\\text{circumference} = 2πr', '\\text{area of a circle} = πr^2'] },
        { kind: 'p', s: [
          ['A full turn is $360°$, so a sector with central angle $x°$ takes $\\frac{x}{360}$ of the circle’s circumference and of its area.', '한 바퀴는 $360°$이므로 중심각의 크기가 $x°$인 부채꼴은 원의 둘레와 넓이의 $\\frac{x}{360}$씩을 차지한다.'],
        ] },
        { kind: 'math', lines: ['l = 2πr × \\frac{x}{360}', 'S = πr^2 × \\frac{x}{360}'] },
        { kind: 'why', s: [
          ['Cut the sector into very thin sectors; each one is almost a triangle with height $r$.', '부채꼴을 아주 얇은 부채꼴들로 자르면, 각 조각은 높이가 $r$인 삼각형과 거의 같다.'],
          ['Their bases add up to the arc length $l$, so the area is $\\frac{1}{2} × l × r$, like one triangle with base $l$ and height $r$.', '그 밑변을 모두 더하면 호의 길이 $l$이 되므로, 넓이는 밑변이 $l$이고 높이가 $r$인 삼각형 하나처럼 $\\frac{1}{2} × l × r$이다.'],
          ['The formulas agree, since $\\frac{1}{2} × r × 2πr × \\frac{x}{360} = πr^2 × \\frac{x}{360}$.', '$\\frac{1}{2} × r × 2πr × \\frac{x}{360} = πr^2 × \\frac{x}{360}$이므로 두 공식은 서로 맞는다.'],
        ] },
        { kind: 'math', lines: ['S = \\frac{1}{2}rl'] },
        { kind: 'example', q: ['Find the arc length and the area of a sector with radius $6$ cm and central angle $120°$.', '반지름의 길이가 $6$ cm이고 중심각의 크기가 $120°$인 부채꼴의 호의 길이와 넓이를 구하여라.'], steps: [
          ['The sector is $\\frac{120}{360} = \\frac{1}{3}$ of the circle, so $l = 2π × 6 × \\frac{1}{3} = 4π$ cm and $S = π × 6^2 × \\frac{1}{3} = 12π\\text{ cm}^2$.', '이 부채꼴은 원 전체의 $\\frac{120}{360} = \\frac{1}{3}$이므로 $l = 2π × 6 × \\frac{1}{3} = 4π$ cm이고 $S = π × 6^2 × \\frac{1}{3} = 12π\\text{ cm}^2$이다.'],
          ['The shortcut agrees: $S = \\frac{1}{2} × 6 × 4π = 12π$.', '간단한 공식으로 구해도 $S = \\frac{1}{2} × 6 × 4π = 12π$로 같다.'],
        ] },
        { kind: 'check', q: ['A sector has radius $8$ cm and arc length $6π$ cm; find its area and its central angle.', '반지름의 길이가 $8$ cm이고 호의 길이가 $6π$ cm인 부채꼴의 넓이와 중심각의 크기를 구하여라.'], a: [
          ['Its area is $S = \\frac{1}{2} × 8 × 6π = 24π\\text{ cm}^2$.', '넓이는 $S = \\frac{1}{2} × 8 × 6π = 24π\\text{ cm}^2$이다.'],
          ['The whole circumference is $16π$ cm and $\\frac{6π}{16π} = \\frac{3}{8}$, so the central angle is $360° × \\frac{3}{8} = 135°$.', '원의 둘레가 $16π$ cm이고 $\\frac{6π}{16π} = \\frac{3}{8}$이므로 중심각의 크기는 $360° × \\frac{3}{8} = 135°$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['polygon', '다각형'],
    ['side', '변'],
    ['vertex', '꼭짓점'],
    ['interior angle', '내각'],
    ['exterior angle', '외각'],
    ['diagonal', '대각선'],
    ['regular polygon', '정다각형'],
    ['circle', '원'],
    ['arc', '호'],
    ['chord', '현'],
    ['secant', '할선'],
    ['central angle', '중심각'],
    ['sector', '부채꼴'],
    ['circular segment', '활꼴'],
    ['circumference', '원의 둘레'],
    ['pi', '원주율'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 1: Rigid Transformations and Congruence (angles in a triangle)', url: 'https://im.kendallhunt.com/MS/students/3/1/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 3: Measuring Circles', url: 'https://im.kendallhunt.com/MS/students/2/3/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'IM 6–8 Math, Grade 7, Unit 7: Angles, Triangles, and Prisms', url: 'https://im.kendallhunt.com/MS/students/2/7/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 9.5 Solve Geometry Applications: Circles and Irregular Figures', url: 'https://openstax.org/books/prealgebra-2e/pages/9-5-solve-geometry-applications-circles-and-irregular-figures', licence: 'CC BY-NC-SA 4.0' },
  ],
};
