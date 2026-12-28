import type { Chapter } from '../types';

// Written for Math Note, adapting IM 6–8 Math 7.7 (drawing triangles), 8.1 (congruence) and IM 9–12 Geometry 1–2.
export const chapter: Chapter = {
  id: 'constructions-congruence',
  bigIdea: [
    'With only a straightedge and a compass we can copy lengths and angles exactly, and this shows which facts fix a triangle and prove two triangles congruent.',
    '눈금 없는 자와 컴퍼스만으로 길이와 각을 정확하게 옮길 수 있고, 이를 통해 어떤 조건이 삼각형을 하나로 정하고 두 삼각형이 합동임을 보여 주는지 알 수 있다.',
  ],
  sections: [
    {
      title: ['Drawing with a straightedge and a compass', '눈금 없는 자와 컴퍼스로 그리기'],
      blocks: [
        { kind: 'p', s: [
          ['Drawing a figure with only a straightedge (a ruler with no marks) and a compass is called **construction**.', '눈금 없는 자와 컴퍼스만을 사용하여 도형을 그리는 것을 **작도**라고 한다.'],
          ['The straightedge only draws a line through two points or makes a segment longer.', '눈금 없는 자는 두 점을 잇는 선분을 그리거나 선분을 연장할 때만 쓴다.'],
          ['The compass draws circles, and it can also carry a length from one place to another.', '컴퍼스는 원을 그리거나 선분의 길이를 재어 다른 곳으로 옮길 때 쓴다.'],
        ] },
        { kind: 'why', s: [
          ['Reading marks always brings a small error, but a construction copies lengths and angles exactly without reading any numbers.', '눈금을 읽으면 언제나 작은 오차가 생기지만, 작도는 수를 읽지 않고 길이와 각을 정확하게 옮긴다.'],
          ['It also shows the reason behind a shape, because each step says which point is fixed and why.', '또 작도는 각 단계에서 어떤 점이 왜 정해지는지 보여 주므로 도형의 원리를 드러낸다.'],
        ] },
        { kind: 'p', s: [
          ['To copy $\\overline{AB}$ onto a line $l$, open the compass to $AB$, put its point at a point P on $l$, and draw an arc that meets $l$ at Q.', '$\\overline{AB}$를 직선 $l$ 위에 옮기려면 컴퍼스를 $AB$만큼 벌리고, $l$ 위의 점 P를 중심으로 원을 그려 $l$과 만나는 점을 Q라 한다.'],
        ] },
        { kind: 'why', s: [
          ['A circle is every point at the same distance from its centre, and that distance is the opening of the compass.', '원은 중심에서 같은 거리에 있는 점 전체이고, 그 거리는 컴퍼스를 벌린 길이이다.'],
          ['Q is on the circle around P with opening $AB$, so $PQ = AB$ with no measuring at all.', '점 Q는 P를 중심으로 반지름이 $AB$인 원 위에 있으므로, 전혀 재지 않고도 $PQ = AB$이다.'],
        ] },
      ],
    },
    {
      title: ['Copying an angle', '크기가 같은 각의 작도'],
      blocks: [
        { kind: 'p', s: [
          ['To copy $∠XOY$ onto a ray PQ, follow these steps.', '$∠XOY$와 크기가 같은 각을 반직선 PQ 위에 작도하려면 다음 순서를 따른다.'],
        ] },
        { kind: 'list', s: [
          ['Draw an arc centred at O that meets the two sides at A and B.', '점 O를 중심으로 원을 그려 두 변과 만나는 점을 각각 A, B라 한다.'],
          ['With the same opening, draw an arc centred at P that meets ray PQ at C.', '같은 반지름으로 점 P를 중심으로 원을 그려 반직선 PQ와 만나는 점을 C라 한다.'],
          ['Open the compass to $AB$, draw an arc centred at C that meets the last arc at D, and draw ray PD.', '컴퍼스를 $AB$만큼 벌려 점 C를 중심으로 원을 그려 앞의 원과 만나는 점을 D라 하고, 반직선 PD를 긋는다.'],
        ] },
        { kind: 'figure', w: 320, h: 150, caption: ['The arcs make $PC = OA$, $PD = OB$ and $CD = AB$, so $∠DPC = ∠XOY$.', '원을 그려 $PC = OA$, $PD = OB$, $CD = AB$가 되게 하면 $∠DPC = ∠XOY$이다.'], svg: `
          <line class="ln" x1="30" y1="120" x2="140" y2="120"/>
          <line class="ln" x1="30" y1="120" x2="107.1" y2="28.1"/>
          <path class="soft none" d="M90,120 A60,60 0 0,0 68.57,74.04"/>
          <line class="acc dash" x1="90" y1="120" x2="68.57" y2="74.04"/>
          <line class="ln" x1="190" y1="120" x2="296" y2="120"/>
          <line class="acc" x1="190" y1="120" x2="267.1" y2="28.1"/>
          <path class="soft none" d="M250,120 A60,60 0 0,0 215.36,65.62"/>
          <path class="soft none" d="M241.19,70.06 A50.71,50.71 0 0,0 217.4,81.15"/>
          <line class="acc dash" x1="250" y1="120" x2="228.57" y2="74.04"/>
          <circle class="dot" cx="90" cy="120" r="3"/><circle class="dot" cx="68.57" cy="74.04" r="3"/>
          <circle class="dot" cx="250" cy="120" r="3"/><circle class="dot acc" cx="228.57" cy="74.04" r="3"/>
          <text class="lbl" x="30" y="136" text-anchor="middle">O</text>
          <text class="lbl" x="146" y="124">X</text>
          <text class="lbl" x="112" y="30">Y</text>
          <text class="lbl" x="90" y="136" text-anchor="middle">A</text>
          <text class="lbl" x="60" y="72" text-anchor="end">B</text>
          <text class="lbl" x="190" y="136" text-anchor="middle">P</text>
          <text class="lbl" x="302" y="124">Q</text>
          <text class="lbl" x="250" y="136" text-anchor="middle">C</text>
          <text class="lbl" x="218" y="58" text-anchor="end">D</text>` },
        { kind: 'why', s: [
          ['The compass made $OA = OB = PC = PD$ and $CD = AB$.', '컴퍼스로 $OA = OB = PC = PD$, $CD = AB$가 되도록 그렸다.'],
          ['So $△OAB$ and $△PCD$ have the same three side lengths.', '그래서 $△OAB$와 $△PCD$는 세 변의 길이가 각각 같다.'],
          ['We will soon see that three side lengths fix a triangle completely, so the angle at P matches the angle at O.', '세 변의 길이가 주어지면 삼각형이 하나로 정해진다는 것을 곧 알게 되므로, P에서의 각은 O에서의 각과 크기가 같다.'],
        ] },
        { kind: 'check', q: ['How can you construct a line through a point P that is parallel to a line $l$?', '점 P를 지나고 직선 $l$에 평행한 직선은 어떻게 작도할까?'], a: [
          ['Draw any line through P that crosses $l$, then copy the angle it makes with $l$ at P as a corresponding angle, so the new line is parallel to $l$.', 'P를 지나 $l$과 만나는 직선을 하나 긋고, 그 직선이 $l$과 이루는 각을 P에서 동위각의 위치에 옮기면 새 직선은 $l$과 평행하다.'],
        ] },
      ],
    },
    {
      title: ['Triangles and their sides', '삼각형의 세 변의 길이 사이의 관계'],
      blocks: [
        { kind: 'p', s: [
          ['A triangle with vertices A, B and C is written $△ABC$.', '세 꼭짓점이 A, B, C인 삼각형을 $△ABC$로 나타낸다.'],
          ['The side facing an angle is its **opposite side**, and the angle facing a side is its **opposite angle**: $\\overline{BC}$ is the opposite side of $∠A$.', '한 각과 마주 보는 변을 그 각의 **대변**, 한 변과 마주 보는 각을 그 변의 **대각**이라 하며, $∠A$의 대변은 $\\overline{BC}$이다.'],
          ['We often write $a = BC$, $b = CA$ and $c = AB$, naming each side after its opposite angle.', '각 변의 길이를 그 대각의 이름을 따서 $a = BC$, $b = CA$, $c = AB$로 나타내기도 한다.'],
          ['Not every three lengths make a triangle: with straws of $2$ cm, $4$ cm and $7$ cm, the two short ones cannot reach each other.', '아무 세 길이로나 삼각형을 만들 수 있는 것은 아니어서, $2$ cm, $4$ cm, $7$ cm인 빨대로는 짧은 두 빨대가 서로 닿지 않는다.'],
        ] },
        { kind: 'why', s: [
          ['Lay the longest side $\\overline{BC}$ down first; the other two sides start at B and C and must meet at a third point A.', '가장 긴 변 $\\overline{BC}$를 먼저 놓으면, 나머지 두 변은 B와 C에서 출발하여 세 번째 점 A에서 만나야 한다.'],
          ['The path from B through A to C bends at A, and a bent path is longer than the straight segment, so $AB + AC > BC$.', 'B에서 A를 거쳐 C로 가는 길은 A에서 꺾이고, 꺾인 길은 곧은 선분보다 기므로 $AB + AC > BC$이다.'],
          ['If $AB + AC$ were equal to $BC$, A would lie on $\\overline{BC}$, and the triangle would flatten into a segment.', '$AB + AC$가 $BC$와 같다면 점 A는 $\\overline{BC}$ 위에 놓이고, 삼각형은 납작해져 선분이 된다.'],
          ['For any other side the rule holds by itself, because the other two sides include the longest one, so only the longest side needs checking.', '다른 변은 나머지 두 변 속에 그보다 길거나 같은 가장 긴 변이 들어 있어서 저절로 성립하므로, 가장 긴 변만 확인하면 된다.'],
        ] },
        { kind: 'math', lines: ['\\text{(longest side)} < \\text{(the sum of the other two sides)}'] },
        { kind: 'example', q: ['Can $3$ cm, $5$ cm and $9$ cm be the three sides of a triangle?', '$3$ cm, $5$ cm, $9$ cm는 삼각형의 세 변의 길이가 될 수 있을까?'], steps: [
          ['The longest is $9$ cm, and the other two add up to $3 + 5 = 8$ cm.', '가장 긴 변은 $9$ cm이고, 나머지 두 변의 길이의 합은 $3 + 5 = 8$ cm이다.'],
          ['Since $9 > 8$, they cannot make a triangle.', '$9 > 8$이므로 삼각형을 만들 수 없다.'],
        ] },
        { kind: 'check', q: ['The sides of a triangle are $4$ cm, $7$ cm and $x$ cm, where $x$ is a whole number and $x ≥ 7$; what can $x$ be?', '삼각형의 세 변의 길이가 $4$ cm, $7$ cm, $x$ cm이고 $x$는 $x ≥ 7$인 자연수일 때, $x$의 값이 될 수 있는 수를 모두 구하여라.'], a: [
          ['The longest side is $x$, so $x < 4 + 7 = 11$, and $x$ can be $7$, $8$, $9$ or $10$.', '가장 긴 변의 길이가 $x$이므로 $x < 4 + 7 = 11$이고, $x$는 $7$, $8$, $9$, $10$이 될 수 있다.'],
        ] },
      ],
    },
    {
      title: ['When is a triangle fixed?', '삼각형이 하나로 정해지는 경우'],
      blocks: [
        { kind: 'p', s: [
          ['Exactly one triangle can be constructed, apart from where it sits on the page, when we are given any one of these.', '다음 중 하나가 주어지면 놓인 위치만 다를 뿐 삼각형을 오직 하나로 작도할 수 있다.'],
        ] },
        { kind: 'list', s: [
          ['The lengths of the three sides.', '세 변의 길이가 주어질 때.'],
          ['The lengths of two sides and the size of the angle between them, the **included angle**.', '두 변의 길이와 그 **끼인각**의 크기가 주어질 때.'],
          ['The length of one side and the sizes of the two angles at its ends.', '한 변의 길이와 그 양 끝 각의 크기가 주어질 때.'],
        ] },
        { kind: 'figure', w: 260, h: 150, caption: ['Given three sides, A must lie on the circle of radius $c$ around B and on the circle of radius $b$ around C.', '세 변의 길이가 주어지면 점 A는 B를 중심으로 반지름이 $c$인 원과 C를 중심으로 반지름이 $b$인 원 위에 동시에 있어야 한다.'], svg: `
          <path class="soft none" d="M110.64,47.73 A94.34,94.34 0 0,0 88.37,33.82"/>
          <path class="soft none" d="M110.52,27.24 A136.01,136.01 0 0,0 91.04,54.06"/>
          <polygon class="acc none" points="100,40 50,120 210,120"/>
          <circle class="dot acc" cx="100" cy="40" r="3"/>
          <circle class="dot" cx="50" cy="120" r="3"/><circle class="dot" cx="210" cy="120" r="3"/>
          <text class="lbl" x="100" y="26" text-anchor="middle">A</text>
          <text class="lbl" x="50" y="136" text-anchor="middle">B</text>
          <text class="lbl" x="210" y="136" text-anchor="middle">C</text>
          <text class="it" x="130" y="136" text-anchor="middle">a</text>
          <text class="it" x="68" y="78" text-anchor="end">c</text>
          <text class="it" x="160" y="76">b</text>` },
        { kind: 'why', s: [
          ['Draw $\\overline{BC}$ of length $a$; the vertex A must be $c$ away from B and $b$ away from C.', '길이가 $a$인 $\\overline{BC}$를 그리면, 꼭짓점 A는 B에서 $c$만큼, C에서 $b$만큼 떨어져 있어야 한다.'],
          ['So A lies on two circles at once, and above $\\overline{BC}$ they meet at exactly one point.', '그래서 점 A는 두 원 위에 동시에 있고, $\\overline{BC}$의 위쪽에서 두 원은 꼭 한 점에서 만난다.'],
          ['The meeting point below $\\overline{BC}$ only gives the same triangle flipped over.', '$\\overline{BC}$의 아래쪽에서 만나는 점은 같은 삼각형을 뒤집은 것일 뿐이다.'],
          ['If the longest side is too long, the circles never meet, which is the rule about the sides again.', '가장 긴 변이 너무 길면 두 원이 만나지 않는데, 이것이 바로 앞에서 본 세 변의 길이 사이의 관계이다.'],
        ] },
        { kind: 'why', s: [
          ['Given two sides and the included angle, copy the angle and mark the two sides along its arms: both ends are fixed, so the third side is too.', '두 변과 끼인각이 주어지면 각을 작도하고 두 변을 각의 두 변 위에 옮기는데, 양 끝점이 정해지므로 나머지 한 변도 정해진다.'],
          ['Given one side and the angles at its ends, copy an angle at each end: the two new rays cross at exactly one point, the third vertex.', '한 변과 양 끝 각이 주어지면 변의 양 끝에 각을 작도하는데, 새로 그은 두 반직선은 꼭 한 점에서 만나고 그 점이 세 번째 꼭짓점이다.'],
        ] },
        { kind: 'p', s: [
          ['Two sides and an angle that is not between them can give two different triangles, as below.', '아래 그림처럼 두 변의 길이와 끼인각이 아닌 한 각의 크기가 주어지면 서로 다른 두 삼각형이 생길 수 있다.'],
          ['Three angles do not fix a triangle either, since a small triangle and a large one can have the same angles.', '세 각의 크기가 주어져도 작은 삼각형과 큰 삼각형의 각이 같을 수 있으므로 삼각형이 하나로 정해지지 않는다.'],
        ] },
        { kind: 'figure', w: 300, h: 160, caption: ['With $∠B$, $AB$ and $AC$ given, the circle around A meets the other side of $∠B$ twice, at C and C′.', '$∠B$, $AB$, $AC$가 주어지면 A를 중심으로 하는 원이 $∠B$의 다른 변과 C, C′ 두 점에서 만난다.'], svg: `
          <line class="ln" x1="30" y1="130" x2="290" y2="130"/>
          <line class="ln" x1="30" y1="130" x2="128.3" y2="61.17"/>
          <path class="soft none" d="M76.88,122.45 A80,80 0 0,0 179.72,122.45"/>
          <line class="acc" x1="128.3" y1="61.17" x2="87.53" y2="130"/>
          <line class="acc" x1="128.3" y1="61.17" x2="169.07" y2="130"/>
          <path class="ln none" d="M50,130 A20,20 0 0,0 46.38,118.53"/>
          <text class="sm" x="60" y="124">35°</text>
          <circle class="dot" cx="30" cy="130" r="3"/><circle class="dot" cx="128.3" cy="61.17" r="3"/>
          <circle class="dot acc" cx="87.53" cy="130" r="3"/><circle class="dot acc" cx="169.07" cy="130" r="3"/>
          <text class="lbl" x="30" y="148" text-anchor="middle">B</text>
          <text class="lbl" x="128" y="52" text-anchor="middle">A</text>
          <text class="lbl" x="87.5" y="148" text-anchor="middle">C</text>
          <text class="lbl" x="169" y="148" text-anchor="middle">C′</text>` },
        { kind: 'check', q: ['Is $△ABC$ fixed by $AB = 5$ cm, $BC = 7$ cm and $∠B = 40°$?', '$AB = 5$ cm, $BC = 7$ cm, $∠B = 40°$일 때 $△ABC$는 하나로 정해질까?'], a: [
          ['Yes: $∠B$ lies between $\\overline{AB}$ and $\\overline{BC}$, so these are two sides and their included angle.', '그렇다. $∠B$는 $\\overline{AB}$와 $\\overline{BC}$의 끼인각이므로 두 변의 길이와 그 끼인각의 크기가 주어진 경우이다.'],
        ] },
      ],
    },
    {
      title: ['Congruent figures', '도형의 합동'],
      blocks: [
        { kind: 'p', s: [
          ['Two figures are **congruent** when one can be moved, turned or flipped to fit exactly on the other.', '한 도형을 옮기거나 돌리거나 뒤집어서 다른 도형에 완전히 포갤 수 있을 때, 두 도형을 서로 **합동**이라고 한다.'],
          ['We write $△ABC ≡ △DEF$, while American books write $△ABC ≅ △DEF$.', '기호로 $△ABC ≡ △DEF$와 같이 나타내며, 미국 교과서에서는 $△ABC ≅ △DEF$라고 쓴다.'],
          ['Points, sides and angles that land on each other are **corresponding points**, **corresponding sides** and **corresponding angles**.', '포갤 때 서로 겹치는 점, 변, 각을 각각 **대응점**, **대응변**, **대응각**이라고 한다.'],
          ['Careful: these corresponding angles are matching angles of two figures, not the angles a line makes with two parallel lines.', '여기서의 대응각은 두 도형에서 서로 겹치는 각으로, 평행선에서의 동위각과는 다르다.'],
          ['In $△ABC ≡ △DEF$ the vertices are listed in matching order: A goes to D, B to E, and C to F.', '$△ABC ≡ △DEF$에서는 대응점의 순서를 맞추어 쓰므로 A와 D, B와 E, C와 F가 대응한다.'],
        ] },
        { kind: 'why', s: [
          ['Moving, turning and flipping never stretch or bend a figure.', '옮기기, 돌리기, 뒤집기는 도형을 늘이거나 구부리지 않는다.'],
          ['So in congruent figures, corresponding sides have equal lengths and corresponding angles have equal sizes.', '그래서 합동인 두 도형에서 대응변의 길이는 서로 같고, 대응각의 크기도 서로 같다.'],
          ['Equal areas are not enough: a $1$ by $4$ rectangle and a $2$ by $2$ square both have area $4$, yet neither fits on the other.', '가로 $1$, 세로 $4$인 직사각형과 한 변이 $2$인 정사각형은 넓이가 $4$로 같지만 서로 포개지지 않으므로, 넓이가 같다고 합동인 것은 아니다.'],
        ] },
        { kind: 'check', q: ['$△ABC ≡ △PQR$, $AB = 5$ cm and $∠R = 70°$; find $PQ$ and $∠C$.', '$△ABC ≡ △PQR$이고 $AB = 5$ cm, $∠R = 70°$일 때, $PQ$의 길이와 $∠C$의 크기를 구하여라.'], a: [
          ['A matches P and B matches Q, so $PQ = AB = 5$ cm, and C matches R, so $∠C = ∠R = 70°$.', 'A와 P, B와 Q가 대응하므로 $PQ = AB = 5$ cm이고, C와 R이 대응하므로 $∠C = ∠R = 70°$이다.'],
        ] },
      ],
    },
    {
      title: ['Conditions for congruent triangles', '삼각형의 합동 조건'],
      blocks: [
        { kind: 'list', s: [
          ['SSS: the three pairs of corresponding sides are equal.', 'SSS 합동: 대응하는 세 변의 길이가 각각 같을 때.'],
          ['SAS: two pairs of corresponding sides are equal, and so are their included angles.', 'SAS 합동: 대응하는 두 변의 길이가 각각 같고, 그 끼인각의 크기가 같을 때.'],
          ['ASA: one pair of corresponding sides is equal, and so are the angles at its ends.', 'ASA 합동: 대응하는 한 변의 길이가 같고, 그 양 끝 각의 크기가 각각 같을 때.'],
        ] },
        { kind: 'why', s: [
          ['These are exactly the three ways in which a triangle is fixed.', '이 세 조건은 삼각형이 하나로 정해지는 세 경우와 똑같다.'],
          ['If $△ABC$ and $△DEF$ share, say, three side lengths, both are copies of the one triangle those lengths fix.', '예를 들어 $△ABC$와 $△DEF$의 세 변의 길이가 각각 같다면, 두 삼각형은 그 세 길이로 정해지는 하나의 삼각형과 같다.'],
          ['So one fits exactly on the other, and they are congruent, without checking anything else.', '따라서 다른 것은 확인하지 않아도 한 삼각형을 다른 삼각형에 완전히 포갤 수 있으므로 두 삼각형은 합동이다.'],
        ] },
        { kind: 'example', q: ['$\\overline{AB}$ and $\\overline{CD}$ cross at O with $OA = OB$ and $OC = OD$; show that $AC = BD$.', '$\\overline{AB}$와 $\\overline{CD}$가 점 O에서 만나고 $OA = OB$, $OC = OD$일 때, $AC = BD$임을 보여라.'], steps: [
          ['In $△AOC$ and $△BOD$, $OA = OB$ and $OC = OD$ are given.', '$△AOC$와 $△BOD$에서 $OA = OB$, $OC = OD$는 주어진 조건이다.'],
          ['$∠AOC = ∠BOD$ because they are vertical angles, and each lies between the two equal sides.', '$∠AOC$와 $∠BOD$는 맞꼭지각이므로 크기가 같고, 각각 같은 두 변의 끼인각이다.'],
          ['So $△AOC ≡ △BOD$ by SAS, and the corresponding sides give $AC = BD$.', '따라서 $△AOC ≡ △BOD$(SAS 합동)이고, 대응변이므로 $AC = BD$이다.'],
        ] },
        { kind: 'example', q: ['In a quadrilateral ABCD, $AB = AD$ and $CB = CD$; show that $∠B = ∠D$.', '사각형 ABCD에서 $AB = AD$, $CB = CD$일 때, $∠B = ∠D$임을 보여라.'], steps: [
          ['Draw the diagonal $\\overline{AC}$ to split ABCD into $△ABC$ and $△ADC$.', '대각선 $\\overline{AC}$를 그어 사각형 ABCD를 $△ABC$와 $△ADC$로 나눈다.'],
          ['$AB = AD$, $CB = CD$, and $\\overline{AC}$ is a side of both, so $△ABC ≡ △ADC$ by SSS.', '$AB = AD$, $CB = CD$이고 $\\overline{AC}$는 공통인 변이므로 $△ABC ≡ △ADC$(SSS 합동)이다.'],
          ['B and D are corresponding points, so $∠B = ∠D$.', '점 B와 점 D가 대응점이므로 $∠B = ∠D$이다.'],
        ] },
        { kind: 'check', q: ['In $△ABC$ and $△DEF$, $AB = DE$, $BC = EF$ and $∠A = ∠D$; must they be congruent?', '$△ABC$와 $△DEF$에서 $AB = DE$, $BC = EF$, $∠A = ∠D$이면 두 삼각형은 반드시 합동일까?'], a: [
          ['No: the included angle of $\\overline{AB}$ and $\\overline{BC}$ is $∠B$, not $∠A$, so two different triangles may fit these facts.', '아니다. $\\overline{AB}$와 $\\overline{BC}$의 끼인각은 $∠A$가 아니라 $∠B$이므로, 이 조건에 맞는 서로 다른 두 삼각형이 있을 수 있다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['construction', '작도'],
    ['opposite side', '대변'],
    ['opposite angle', '대각'],
    ['included angle', '끼인각'],
    ['congruent', '합동'],
    ['corresponding points', '대응점'],
    ['corresponding sides', '대응변'],
    ['corresponding angles', '대응각'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 7: Angles, Triangles, and Prisms', url: 'https://im.kendallhunt.com/MS/students/2/7/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 1: Rigid Transformations and Congruence', url: 'https://im.kendallhunt.com/MS/students/3/1/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 9–12 Math, Geometry, Unit 1: Constructions and Rigid Transformations', url: 'https://im.kendallhunt.com/HS/students/2/1/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 9–12 Math, Geometry, Unit 2: Congruence', url: 'https://im.kendallhunt.com/HS/students/2/2/index.html', licence: 'CC BY 4.0' },
  ],
};
