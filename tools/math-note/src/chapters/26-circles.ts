import type { Chapter } from '../types';

// Written for Math Note. Adapted from IM 9–12 Math, Geometry, Unit 7 (a tangent is closest to the centre at its point of
// tangency, an inscribed angle is half the central angle, opposite angles of a quadrilateral in a circle).
export const chapter: Chapter = {
  id: 'circles',
  bigIdea: [
    'The centre of a circle is the same distance from every point on it, and that one fact, through isosceles and congruent triangles, explains its chords, tangents and angles.',
    '원의 중심은 원 위의 모든 점에서 같은 거리에 있고, 이 한 가지 사실이 이등변삼각형과 합동인 삼각형을 통해 현, 접선, 각의 성질을 모두 설명한다.',
  ],
  sections: [
    {
      title: ['Chords and the centre', '원의 중심과 현'],
      blocks: [
        { kind: 'p', s: [
          ['A **chord** is a segment joining two points on a circle; a diameter is the longest chord.', '원 위의 두 점을 이은 선분을 **현**이라 하고, 지름은 가장 긴 현이다.'],
          ['Draw a chord $\\overline{AB}$ of a circle with centre $O$, and drop the perpendicular $\\overline{OM}$ from $O$ to the chord.', '중심이 $O$인 원에 현 $\\overline{AB}$를 긋고, 점 $O$에서 이 현에 수선 $\\overline{OM}$을 내리자.'],
        ] },
        { kind: 'figure', w: 240, h: 190, caption: ['The perpendicular from the centre cuts the chord in half: $AM = BM$.', '원의 중심에서 현에 내린 수선은 그 현을 이등분하므로 $AM = BM$이다.'], svg: `
          <circle class="ln none" cx="120" cy="95" r="80"/>
          <line class="ln acc" x1="56" y1="143" x2="184" y2="143"/>
          <line class="ln" x1="120" y1="95" x2="56" y2="143"/>
          <line class="ln" x1="120" y1="95" x2="184" y2="143"/>
          <line class="ln" x1="120" y1="95" x2="120" y2="143"/>
          <path class="ln none" d="M120 133 L130 133 L130 143"/>
          <line class="ln" x1="88" y1="138" x2="88" y2="148"/>
          <line class="ln" x1="152" y1="138" x2="152" y2="148"/>
          <circle class="dot" cx="120" cy="95" r="3"/>
          <text class="lbl" x="120" y="86" text-anchor="middle">O</text>
          <text class="lbl" x="50" y="150" text-anchor="end">A</text>
          <text class="lbl" x="190" y="150">B</text>
          <text class="lbl" x="120" y="161" text-anchor="middle">M</text>` },
        { kind: 'why', s: [
          ['Why does $\\overline{OM}$ cut $\\overline{AB}$ exactly in half?', '왜 $\\overline{OM}$은 $\\overline{AB}$를 정확히 이등분할까?'],
          ['In the right triangles $OAM$ and $OBM$, the hypotenuses $OA$ and $OB$ are both radii, so they are equal.', '직각삼각형 $OAM$과 $OBM$에서 빗변 $OA$와 $OB$는 모두 반지름이므로 길이가 같다.'],
          ['They also share the side $OM$, so $△OAM ≡ △OBM$ by RHS congruence (right angle, hypotenuse, side) and $AM = BM$.', '또 $OM$은 공통인 변이므로 $△OAM ≡ △OBM$ (RHS 합동)이고 $AM = BM$이다.'],
          ['Turned around, $O$ is the same distance from $A$ and $B$, so it lies on the **perpendicular bisector** of every chord.', '거꾸로 보면, 점 $O$는 $A$와 $B$에서 같은 거리에 있으므로 모든 현의 **수직이등분선** 위에 있다.'],
        ] },
        { kind: 'p', s: [
          ['So the perpendicular bisectors of two chords meet at the centre: that is how to find the centre of a broken round plate.', '그래서 두 현의 수직이등분선의 교점이 원의 중심이고, 깨진 둥근 접시의 중심도 이렇게 찾을 수 있다.'],
        ] },
        { kind: 'example', q: ['A chord is $3$ away from the centre of a circle of radius $5$; how long is the chord?', '반지름의 길이가 $5$인 원에서 중심으로부터 거리가 $3$인 현의 길이를 구하여라.'], steps: [
          ['In the right triangle $OAM$, $AM = \\sqrt{5^2 - 3^2} = 4$.', '직각삼각형 $OAM$에서 $AM = \\sqrt{5^2 - 3^2} = 4$이다.'],
          ['$M$ is the midpoint of the chord, so $AB = 2 × 4 = 8$.', '$M$은 현의 중점이므로 $AB = 2 × 4 = 8$이다.'],
        ] },
        { kind: 'why', s: [
          ['Why are chords equally far from the centre equally long?', '왜 중심으로부터 같은 거리에 있는 두 현은 길이가 같을까?'],
          ['Let $M$ and $N$ be the feet of the perpendiculars from $O$ to chords $\\overline{AB}$ and $\\overline{CD}$, with $OM = ON$.', '점 $O$에서 두 현 $\\overline{AB}$, $\\overline{CD}$에 내린 수선의 발을 각각 $M$, $N$이라 하고 $OM = ON$이라 하자.'],
          ['Since $OA = OC$ are radii, $△OAM ≡ △OCN$ by RHS, so $AM = CN$, and the chords, twice these, are equal.', '$OA = OC$는 반지름이므로 $△OAM ≡ △OCN$ (RHS 합동)이고, $AM = CN$이므로 그 두 배인 두 현의 길이도 같다.'],
          ['Run it backwards: if $AB = CD$, then $AM = CN$, and RHS gives $OM = ON$.', '거꾸로, $AB = CD$이면 $AM = CN$이고 RHS 합동에 의해 $OM = ON$이다.'],
        ] },
        { kind: 'check', q: ['A chord of length $24$ lies in a circle of radius $13$; how far is it from the centre?', '반지름의 길이가 $13$인 원에서 길이가 $24$인 현은 중심으로부터 얼마나 떨어져 있을까?'], a: [
          ['Half the chord is $12$, so the distance is $\\sqrt{13^2 - 12^2} = \\sqrt{25} = 5$.', '현의 절반은 $12$이므로 거리는 $\\sqrt{13^2 - 12^2} = \\sqrt{25} = 5$이다.'],
        ] },
      ],
    },
    {
      title: ['Tangent lines', '원의 접선'],
      blocks: [
        { kind: 'p', s: [
          ['A line that meets a circle at exactly one point is a **tangent line**, and that point is the **point of tangency**.', '원과 한 점에서만 만나는 직선을 원의 **접선**이라 하고, 그 점을 **접점**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Why is a tangent line perpendicular to the radius at the point of tangency $T$?', '원의 접선은 왜 접점 $T$를 지나는 반지름에 수직일까?'],
          ['Every other point of the tangent line is outside the circle, so it is farther from $O$ than $T$ is.', '접선 위의 다른 점은 모두 원 밖에 있으므로 $T$보다 $O$에서 더 멀다.'],
          ['So $T$ is the point of the line closest to $O$, and the shortest segment from a point to a line is the perpendicular one.', '그래서 $T$는 직선 위에서 $O$에 가장 가까운 점이고, 한 점에서 직선까지의 가장 짧은 선분은 수선이다.'],
          ['Therefore $\\overline{OT}$ is perpendicular to the tangent line.', '따라서 $\\overline{OT}$는 접선에 수직이다.'],
        ] },
        { kind: 'p', s: [
          ['From a point $P$ outside a circle you can draw two tangent lines; call their points of tangency $A$ and $B$.', '원 밖의 한 점 $P$에서 그 원에 접선을 두 개 그을 수 있고, 두 접점을 $A$, $B$라고 하자.'],
          ['The length $PA$ is called the length of the tangent from $P$.', '이때 $PA$를 점 $P$에서 원에 그은 접선의 길이라고 한다.'],
        ] },
        { kind: 'figure', w: 280, h: 190, caption: ['The two tangents from $P$ are equally long: $PA = PB$.', '점 $P$에서 그은 두 접선의 길이는 같으므로 $PA = PB$이다.'], svg: `
          <circle class="ln none" cx="90" cy="100" r="60"/>
          <line class="ln" x1="250" y1="100" x2="89.3" y2="35"/>
          <line class="ln" x1="250" y1="100" x2="89.3" y2="165"/>
          <line class="ln acc" x1="250" y1="100" x2="112.5" y2="44.4"/>
          <line class="ln acc" x1="250" y1="100" x2="112.5" y2="155.6"/>
          <line class="ln" x1="90" y1="100" x2="112.5" y2="44.4"/>
          <line class="ln" x1="90" y1="100" x2="112.5" y2="155.6"/>
          <line class="ln dash" x1="90" y1="100" x2="250" y2="100"/>
          <path class="ln none" d="M109.1 52.7 L117.5 56.1 L120.8 47.8"/>
          <path class="ln none" d="M109.1 147.3 L117.5 143.9 L120.8 152.2"/>
          <circle class="dot" cx="90" cy="100" r="3"/>
          <circle class="dot" cx="250" cy="100" r="3"/>
          <text class="lbl" x="82" y="104" text-anchor="end">O</text>
          <text class="lbl" x="116" y="37">A</text>
          <text class="lbl" x="116" y="172">B</text>
          <text class="lbl" x="257" y="104">P</text>` },
        { kind: 'why', s: [
          ['Why is $PA = PB$?', '왜 $PA = PB$일까?'],
          ['$△OAP$ and $△OBP$ have right angles at $A$ and $B$, equal sides $OA = OB$ (radii) and the same hypotenuse $OP$.', '$△OAP$와 $△OBP$는 $A$와 $B$에서 직각이고, $OA = OB$ (반지름)이며, 빗변 $OP$를 공유한다.'],
          ['So $△OAP ≡ △OBP$ by RHS, and $PA = PB$.', '따라서 $△OAP ≡ △OBP$ (RHS 합동)이고 $PA = PB$이다.'],
        ] },
        { kind: 'example', q: ['A circle has centre $O$ and radius $5$, and $OP = 13$; find the lengths of the two tangents from $P$.', '반지름의 길이가 $5$인 원의 중심 $O$와 원 밖의 점 $P$에 대하여 $OP = 13$일 때, 점 $P$에서 그은 두 접선의 길이를 구하여라.'], steps: [
          ['$∠OAP = 90°$, so $PA = \\sqrt{13^2 - 5^2} = \\sqrt{144} = 12$.', '$∠OAP = 90°$이므로 $PA = \\sqrt{13^2 - 5^2} = \\sqrt{144} = 12$이다.'],
          ['The two tangents are equally long, so $PB = 12$ too.', '두 접선의 길이는 같으므로 $PB = 12$이다.'],
        ] },
        { kind: 'check', q: ['The tangents from $P$ touch a circle with centre $O$ at $A$ and $B$, and $∠APB = 50°$; find $∠AOB$.', '점 $P$에서 중심이 $O$인 원에 그은 두 접선의 접점이 $A$, $B$이고 $∠APB = 50°$일 때, $∠AOB$의 크기를 구하여라.'], a: [
          ['$∠OAP = ∠OBP = 90°$ and the angles of $OAPB$ add up to $360°$, so $∠AOB = 360° - 90° - 90° - 50° = 130°$.', '$∠OAP = ∠OBP = 90°$이고 사각형 $OAPB$의 내각의 합은 $360°$이므로 $∠AOB = 360° - 90° - 90° - 50° = 130°$이다.'],
        ] },
      ],
    },
    {
      title: ['The circle inside a triangle', '삼각형의 내접원과 접선의 길이'],
      blocks: [
        { kind: 'p', s: [
          ['The **inscribed circle** of a triangle touches all three sides, so each side is a tangent line to it.', '삼각형의 세 변에 모두 접하는 원을 **내접원**이라 하고, 각 변은 내접원의 접선이 된다.'],
        ] },
        { kind: 'why', s: [
          ['Why does this make side lengths easy to handle?', '이것이 왜 변의 길이를 다루기 쉽게 해 줄까?'],
          ['From each vertex, its two sides run along two tangents to the circle, so the two tangent lengths from that vertex are equal.', '각 꼭짓점에서 나가는 두 변은 원에 그은 두 접선이 되므로, 그 꼭짓점에서 그은 두 접선의 길이는 같다.'],
          ['Call these lengths $x$, $y$ and $z$ at $A$, $B$ and $C$; then each side is the sum of two of them.', '$A$, $B$, $C$에서 그은 접선의 길이를 각각 $x$, $y$, $z$라고 하면 각 변의 길이는 그중 두 개의 합이다.'],
        ] },
        { kind: 'math', lines: ['AB = x + y,  BC = y + z,  CA = z + x'] },
        { kind: 'example', q: ['The inscribed circle of $△ABC$ touches $\\overline{AB}$, $\\overline{BC}$ and $\\overline{CA}$ at $D$, $E$ and $F$; if $AB = 7$, $BC = 8$ and $CA = 9$, find $AD$.', '$△ABC$의 내접원이 세 변 $\\overline{AB}$, $\\overline{BC}$, $\\overline{CA}$와 각각 점 $D$, $E$, $F$에서 접하고 $AB = 7$, $BC = 8$, $CA = 9$일 때, $AD$의 길이를 구하여라.'], steps: [
          ['Let $AD = AF = x$, $BD = BE = y$ and $CE = CF = z$, so $x + y = 7$, $y + z = 8$ and $z + x = 9$.', '$AD = AF = x$, $BD = BE = y$, $CE = CF = z$라 하면 $x + y = 7$, $y + z = 8$, $z + x = 9$이다.'],
          ['Adding all three gives $2(x + y + z) = 24$, so $x + y + z = 12$.', '세 식을 모두 더하면 $2(x + y + z) = 24$이므로 $x + y + z = 12$이다.'],
          ['So $AD = x = 12 - (y + z) = 12 - 8 = 4$.', '따라서 $AD = x = 12 - (y + z) = 12 - 8 = 4$이다.'],
        ] },
        { kind: 'check', q: ['The sides of a right triangle are $6$, $8$ and $10$; find the radius $r$ of its inscribed circle.', '세 변의 길이가 $6$, $8$, $10$인 직각삼각형의 내접원의 반지름의 길이 $r$를 구하여라.'], a: [
          ['At the right angle, the two radii to the points of tangency and the two sides form a square, so both tangent lengths there are $r$.', '직각인 꼭짓점에서는 두 접점까지의 반지름과 두 변이 정사각형을 이루므로, 그 꼭짓점에서 그은 접선의 길이는 $r$이다.'],
          ['The other tangent lengths, $6 - r$ and $8 - r$, make up the hypotenuse: $(6 - r) + (8 - r) = 10$, so $r = 2$.', '나머지 접선의 길이 $6 - r$, $8 - r$의 합이 빗변의 길이이므로 $(6 - r) + (8 - r) = 10$, $r = 2$이다.'],
        ] },
      ],
    },
    {
      title: ['Inscribed angles', '원주각'],
      blocks: [
        { kind: 'p', s: [
          ['Two points $A$ and $B$ on a circle split it into two **arcs**.', '원 위의 두 점 $A$, $B$는 원을 두 **호**로 나눈다.'],
          ['For a point $P$ on one arc, $∠APB$ is an **inscribed angle** on the other arc $AB$, and $∠AOB$ is the **central angle** on that arc.', '한 호 위의 점 $P$에 대하여 $∠APB$를 다른 호 $AB$에 대한 **원주각**이라 하고, $∠AOB$를 그 호에 대한 **중심각**이라고 한다.'],
        ] },
        { kind: 'math', lines: ['∠APB = \\frac{1}{2}∠AOB'] },
        { kind: 'figure', w: 240, h: 232, caption: ['The diameter $\\overline{PQ}$ splits $∠APB$ into $a$ and $b$, and $∠AOB$ into $2a$ and $2b$.', '지름 $\\overline{PQ}$는 $∠APB$를 $a$와 $b$로, $∠AOB$를 $2a$와 $2b$로 나눈다.'], svg: `
          <circle class="ln none" cx="120" cy="120" r="90"/>
          <line class="ln acc" x1="104.4" y1="31.4" x2="51.1" y2="177.9"/>
          <line class="ln acc" x1="104.4" y1="31.4" x2="188.9" y2="177.9"/>
          <line class="ln" x1="120" y1="120" x2="51.1" y2="177.9"/>
          <line class="ln" x1="120" y1="120" x2="188.9" y2="177.9"/>
          <line class="ln dash" x1="104.4" y1="31.4" x2="135.6" y2="208.6"/>
          <path class="ln none" d="M115.4 50.4 A22 22 0 0 1 96.9 52"/>
          <path class="ln none" d="M133.8 131.6 A18 18 0 0 1 106.2 131.6"/>
          <circle class="dot" cx="120" cy="120" r="3"/>
          <text class="lbl" x="98" y="26" text-anchor="end">P</text>
          <text class="lbl" x="44" y="188" text-anchor="end">A</text>
          <text class="lbl" x="196" y="188">B</text>
          <text class="lbl" x="142" y="221">Q</text>
          <text class="lbl" x="112" y="118" text-anchor="end">O</text>
          <text class="it" x="99" y="70" text-anchor="middle">a</text>
          <text class="it" x="116" y="68" text-anchor="middle">b</text>
          <text class="it" x="106" y="156" text-anchor="middle">2a</text>
          <text class="it" x="140" y="156" text-anchor="middle">2b</text>` },
        { kind: 'why', s: [
          ['Why is an inscribed angle always half the central angle on the same arc?', '왜 원주각의 크기는 항상 같은 호에 대한 중심각의 크기의 절반일까?'],
          ['Start with $∠APQ$, whose side $\\overline{PQ}$ is a diameter: $OP = OA$ are radii, so $△OPA$ is isosceles and $∠OAP = ∠OPA = a$.', '먼저 한 변 $\\overline{PQ}$가 지름인 $∠APQ$에서, $OP = OA$는 반지름이므로 $△OPA$는 이등변삼각형이고 $∠OAP = ∠OPA = a$이다.'],
          ['The exterior angle $∠AOQ$ of $△OPA$ equals the sum of the two angles not next to it, so $∠AOQ = 2a$, twice $∠APQ$.', '$△OPA$의 외각 $∠AOQ$는 이웃하지 않는 두 내각의 합과 같으므로 $∠AOQ = 2a$로, $∠APQ$의 두 배이다.'],
          ['For $∠APB$ with $O$ inside it, the same reasoning gives $∠QOB = 2b$, so $∠AOB = 2a + 2b = 2∠APB$.', '$O$가 $∠APB$의 안쪽에 있으면 같은 방법으로 $∠QOB = 2b$이므로 $∠AOB = 2a + 2b = 2∠APB$이다.'],
          ['If $O$ is outside the angle, subtract the two pieces instead of adding them, and the result is the same.', '$O$가 각의 바깥에 있으면 두 조각을 더하는 대신 빼면 되고, 결과는 같다.'],
        ] },
        { kind: 'list', s: [
          ['All inscribed angles on the same arc are equal, since each is half of the same central angle.', '한 호에 대한 원주각은 모두 같은 중심각의 절반이므로 그 크기가 모두 같다.'],
          ['An inscribed angle on a semicircle is $90°$, since its central angle is a straight angle, $180°$.', '반원에 대한 중심각은 평각인 $180°$이므로 반원에 대한 원주각의 크기는 $90°$이다.'],
          ['Equal arcs have equal central angles, and so equal inscribed angles.', '길이가 같은 호에 대한 중심각의 크기는 같으므로 원주각의 크기도 같다.'],
          ['An arc twice as long has a central angle twice as big, so inscribed angles are proportional to the lengths of their arcs.', '호의 길이가 두 배이면 중심각의 크기도 두 배이므로, 원주각의 크기는 호의 길이에 정비례한다.'],
        ] },
        { kind: 'example', q: ['$\\overline{AB}$ is a diameter of a circle, $C$ is on the circle, and $∠ABC = 35°$; find $∠BAC$.', '$\\overline{AB}$가 원의 지름이고 점 $C$가 원 위에 있으며 $∠ABC = 35°$일 때, $∠BAC$의 크기를 구하여라.'], steps: [
          ['$∠ACB$ is an inscribed angle on a semicircle, so $∠ACB = 90°$.', '$∠ACB$는 반원에 대한 원주각이므로 $∠ACB = 90°$이다.'],
          ['So $∠BAC = 180° - 90° - 35° = 55°$.', '따라서 $∠BAC = 180° - 90° - 35° = 55°$이다.'],
        ] },
        { kind: 'check', q: ['The central angle on arc $AB$ is $110°$; find an inscribed angle on arc $AB$.', '호 $AB$에 대한 중심각의 크기가 $110°$일 때, 호 $AB$에 대한 원주각의 크기를 구하여라.'], a: [
          ['It is half of $110°$, that is, $55°$.', '$110°$의 절반인 $55°$이다.'],
        ] },
        { kind: 'check', q: ['On one circle, arc $AB$ is three times as long as arc $CD$, and an inscribed angle on arc $CD$ is $20°$; find an inscribed angle on arc $AB$.', '한 원에서 호 $AB$의 길이가 호 $CD$의 길이의 세 배이고 호 $CD$에 대한 원주각의 크기가 $20°$일 때, 호 $AB$에 대한 원주각의 크기를 구하여라.'], a: [
          ['Inscribed angles are proportional to their arcs, so it is $3 × 20° = 60°$.', '원주각의 크기는 호의 길이에 정비례하므로 $3 × 20° = 60°$이다.'],
        ] },
      ],
    },
    {
      title: ['A quadrilateral inscribed in a circle', '원에 내접하는 사각형'],
      blocks: [
        { kind: 'p', s: [
          ['When all four vertices of a quadrilateral lie on a circle, the quadrilateral is inscribed in the circle, and its opposite angles add up to $180°$.', '사각형의 네 꼭짓점이 모두 한 원 위에 있을 때 그 사각형은 원에 내접한다고 하며, 이 사각형의 대각의 크기의 합은 $180°$이다.'],
        ] },
        { kind: 'math', lines: ['∠A + ∠C = 180°,  ∠B + ∠D = 180°'] },
        { kind: 'why', s: [
          ['In quadrilateral $ABCD$, $∠A$ is an inscribed angle on arc $BCD$, and $∠C$ is one on arc $BAD$.', '사각형 $ABCD$에서 $∠A$는 호 $BCD$에 대한 원주각이고, $∠C$는 호 $BAD$에 대한 원주각이다.'],
          ['These two arcs make up the whole circle, so their central angles add up to $360°$.', '이 두 호를 합하면 원 전체가 되므로 두 호에 대한 중심각의 크기의 합은 $360°$이다.'],
          ['Each inscribed angle is half its central angle, so $∠A + ∠C = \\frac{1}{2} × 360° = 180°$.', '원주각의 크기는 중심각의 크기의 절반이므로 $∠A + ∠C = \\frac{1}{2} × 360° = 180°$이다.'],
        ] },
        { kind: 'example', q: ['$ABCD$ is inscribed in a circle, with $∠A = 75°$ and $∠B = 98°$; find $∠C$ and $∠D$.', '원에 내접하는 사각형 $ABCD$에서 $∠A = 75°$, $∠B = 98°$일 때, $∠C$와 $∠D$의 크기를 구하여라.'], steps: [
          ['$∠C = 180° - 75° = 105°$ and $∠D = 180° - 98° = 82°$.', '$∠C = 180° - 75° = 105°$이고 $∠D = 180° - 98° = 82°$이다.'],
          ['Check: $75° + 98° + 105° + 82° = 360°$, the angle sum of any quadrilateral.', '확인: $75° + 98° + 105° + 82° = 360°$로, 사각형의 내각의 합과 같다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['chord', '현'],
    ['perpendicular bisector', '수직이등분선'],
    ['tangent line', '접선'],
    ['point of tangency', '접점'],
    ['inscribed circle', '내접원'],
    ['arc', '호'],
    ['inscribed angle', '원주각'],
    ['central angle', '중심각'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 9–12 Math, Geometry, Unit 7: Circles', url: 'https://im.kendallhunt.com/HS/students/2/7/index.html', licence: 'CC BY 4.0' },
  ],
};
