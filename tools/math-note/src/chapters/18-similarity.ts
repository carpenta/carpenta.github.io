import type { Chapter } from '../types';

// Written for Math Note. Adapted from IM 6–8 Math, Grade 7, Unit 1 (scaled copies, scale drawings, scaling and area),
// Grade 8, Unit 2 (why two angles are enough, shadows) and IM 9–12 Math, Geometry, Unit 3 (SAS similarity, splitting
// triangle sides, the midsegment, the altitude to the hypotenuse). Further study: OpenStax Elementary Algebra 2e 8.7.
export const chapter: Chapter = {
  id: 'similarity',
  bigIdea: [
    'Two figures with the same shape are scaled copies of each other, so every length changes by one ratio while every angle stays the same.',
    '모양이 같은 두 도형은 서로를 확대하거나 축소한 것이므로, 모든 길이는 같은 비율로 바뀌고 모든 각의 크기는 그대로이다.',
  ],
  sections: [
    {
      title: ['Similar figures', '닮은 도형'],
      blocks: [
        { kind: 'p', s: [
          ['A photo printed small and the same photo printed large have the same shape but different sizes.', '작게 뽑은 사진과 크게 뽑은 같은 사진은 모양은 같고 크기만 다르다.'],
          ['Two figures are **similar** when one, enlarged or shrunk by some ratio, is congruent to the other.', '한 도형을 일정한 비율로 확대하거나 축소한 것이 다른 도형과 합동일 때, 두 도형은 서로 **닮음**인 관계에 있다고 한다.'],
          ['We write $△ABC ∽ △DEF$, listing matching vertices in the same order, while American books write $△ABC ~ △DEF$.', '이것을 기호로 $△ABC ∽ △DEF$와 같이 대응점의 순서를 맞추어 나타내며, 미국 교과서에서는 $△ABC ~ △DEF$라고 쓴다.'],
          ['The ratio of the lengths of matching sides is the **ratio of similarity**.', '대응변의 길이의 비를 **닮음비**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Enlarging by a ratio multiplies every length by the same number, so all pairs of matching sides are in one ratio.', '일정한 비율로 확대하면 모든 길이에 같은 수를 곱하게 되므로 대응변의 길이의 비는 모두 같다.'],
          ['It does not open or close any corner, so matching angles stay equal: a copy with a changed angle would look stretched or squashed.', '확대나 축소는 각을 벌리거나 좁히지 않으므로 대응각의 크기는 그대로 같고, 각이 달라진 도형은 늘어나거나 찌그러져 보인다.'],
        ] },
        { kind: 'list', s: [
          ['In similar plane figures, matching sides are in one ratio and matching angles are equal.', '닮은 두 평면도형에서 대응변의 길이의 비는 일정하고, 대응각의 크기는 각각 같다.'],
          ['In similar solids, matching edges are in one ratio and matching faces are similar.', '닮은 두 입체도형에서 대응하는 모서리의 길이의 비는 일정하고, 대응하는 면은 서로 닮은 도형이다.'],
        ] },
        { kind: 'example', q: ['$△ABC ∽ △DEF$, with $AB = 6$, $BC = 8$, $DE = 9$ and $∠B = 50°$; find $EF$ and $∠E$.', '$△ABC ∽ △DEF$이고 $AB = 6$, $BC = 8$, $DE = 9$, $∠B = 50°$일 때, $EF$의 길이와 $∠E$의 크기를 구하여라.'], steps: [
          ['The ratio of similarity is $AB : DE = 6 : 9 = 2 : 3$.', '닮음비는 $AB : DE = 6 : 9 = 2 : 3$이다.'],
          ['So $BC : EF = 2 : 3$ gives $EF = 8 × \\frac{3}{2} = 12$, and $∠E = ∠B = 50°$.', '따라서 $BC : EF = 2 : 3$에서 $EF = 8 × \\frac{3}{2} = 12$이고, $∠E = ∠B = 50°$이다.'],
        ] },
      ],
    },
    {
      title: ['Areas and volumes of similar figures', '닮은 도형의 넓이의 비와 부피의 비'],
      blocks: [
        { kind: 'p', s: [
          ['Scale a $2$ by $4$ rectangle by $3$, and it becomes $6$ by $12$, while its area grows from $8$ to $72$, which is $9$ times as much.', '가로 $2$, 세로 $4$인 직사각형을 $3$배로 확대하면 가로 $6$, 세로 $12$가 되고, 넓이는 $8$에서 $72$로 $9$배가 된다.'],
        ] },
        { kind: 'why', s: [
          ['Area multiplies two lengths, and each length grew $3$ times, so the area grew $3 × 3 = 3^2$ times.', '넓이는 두 길이를 곱한 것이고 각 길이가 $3$배가 되었으므로 넓이는 $3 × 3 = 3^2$배가 된다.'],
          ['Volume multiplies three lengths, so a solid scaled by $3$ holds $3^3 = 27$ times as much.', '부피는 세 길이를 곱한 것이므로 $3$배로 확대한 입체도형의 부피는 $3^3 = 27$배가 된다.'],
        ] },
        { kind: 'p', s: [
          ['In general, if the ratio of similarity is $m : n$, the ratio of areas is $m^2 : n^2$ and the ratio of volumes is $m^3 : n^3$.', '일반적으로 닮음비가 $m : n$이면 넓이의 비는 $m^2 : n^2$이고 부피의 비는 $m^3 : n^3$이다.'],
        ] },
        { kind: 'math', lines: ['\\text{lengths } m : n', '\\text{areas } m^2 : n^2', '\\text{volumes } m^3 : n^3'] },
        { kind: 'example', q: ['Two similar cones have heights $6$ cm and $9$ cm, and the smaller one has a volume of $40\\text{ cm}^3$; find the volume of the larger one.', '높이가 각각 $6$ cm, $9$ cm인 닮은 두 원뿔에서 작은 원뿔의 부피가 $40\\text{ cm}^3$일 때, 큰 원뿔의 부피를 구하여라.'], steps: [
          ['The ratio of similarity is $6 : 9 = 2 : 3$, so the ratio of volumes is $2^3 : 3^3 = 8 : 27$.', '닮음비가 $6 : 9 = 2 : 3$이므로 부피의 비는 $2^3 : 3^3 = 8 : 27$이다.'],
          ['So the larger volume is $40 × \\frac{27}{8} = 135\\text{ cm}^3$.', '따라서 큰 원뿔의 부피는 $40 × \\frac{27}{8} = 135\\text{ cm}^3$이다.'],
        ] },
        { kind: 'check', q: ['Two similar triangles have a ratio of similarity of $3 : 5$, and the smaller has an area of $18\\text{ cm}^2$; find the area of the larger.', '닮음비가 $3 : 5$인 닮은 두 삼각형에서 작은 삼각형의 넓이가 $18\\text{ cm}^2$일 때, 큰 삼각형의 넓이를 구하여라.'], a: [
          ['The ratio of areas is $3^2 : 5^2 = 9 : 25$, so the larger area is $18 × \\frac{25}{9} = 50\\text{ cm}^2$.', '넓이의 비는 $3^2 : 5^2 = 9 : 25$이므로 큰 삼각형의 넓이는 $18 × \\frac{25}{9} = 50\\text{ cm}^2$이다.'],
        ] },
      ],
    },
    {
      title: ['When are two triangles similar?', '삼각형의 닮음 조건'],
      blocks: [
        { kind: 'p', s: [
          ['You do not need all six parts to show that two triangles are similar: any one of these conditions is enough.', '두 삼각형이 닮음임을 보일 때 여섯 부분을 모두 확인할 필요는 없고, 다음 조건 중 하나만 만족하면 된다.'],
        ] },
        { kind: 'list', s: [
          ['**SSS similarity**: all three pairs of matching sides are in the same ratio.', '**SSS 닮음**: 세 쌍의 대응변의 길이의 비가 같다.'],
          ['**SAS similarity**: two pairs of matching sides are in the same ratio, and the angles between them are equal.', '**SAS 닮음**: 두 쌍의 대응변의 길이의 비가 같고, 그 끼인각의 크기가 같다.'],
          ['**AA similarity**: two pairs of matching angles are equal.', '**AA 닮음**: 두 쌍의 대응각의 크기가 각각 같다.'],
        ] },
        { kind: 'why', s: [
          ['Suppose $∠A = ∠D$ and $∠B = ∠E$; the third angles are equal too, since each is $180°$ minus the other two.', '$∠A = ∠D$, $∠B = ∠E$라고 하면 나머지 한 각도 각각 $180°$에서 두 각을 뺀 것이므로 같다.'],
          ['Enlarge or shrink $△ABC$ so that the copy of $\\overline{AB}$ is exactly as long as $\\overline{DE}$.', '$△ABC$를 확대하거나 축소하여 $\\overline{AB}$에 대응하는 변의 길이가 $\\overline{DE}$의 길이와 같아지게 하자.'],
          ['The copy keeps the angles of $△ABC$, so it is congruent to $△DEF$ by ASA.', '이렇게 만든 삼각형은 각의 크기가 $△ABC$와 같으므로 ASA 합동에 의해 $△DEF$와 합동이다.'],
          ['So $△DEF$ is a scaled copy of $△ABC$, which is what similar means, and SSS and SAS similarity come from SSS and SAS congruence the same way.', '따라서 $△DEF$는 $△ABC$를 확대하거나 축소한 도형이므로 두 삼각형은 닮음이고, SSS 닮음과 SAS 닮음도 같은 방법으로 SSS 합동과 SAS 합동에서 나온다.'],
        ] },
        { kind: 'example', q: ['In $△ABC$, $AB = 12$, $AC = 9$ and $BC = 18$, with $D$ on $\\overline{AB}$ and $E$ on $\\overline{AC}$ such that $AD = 6$ and $AE = 8$; find $DE$.', '$△ABC$에서 $AB = 12$, $AC = 9$, $BC = 18$이고 $\\overline{AB}$ 위의 점 $D$와 $\\overline{AC}$ 위의 점 $E$에 대하여 $AD = 6$, $AE = 8$일 때, $DE$의 길이를 구하여라.'], steps: [
          ['Compare $△ADE$ with $△ACB$: $AD : AC = 6 : 9 = 2 : 3$ and $AE : AB = 8 : 12 = 2 : 3$.', '$△ADE$와 $△ACB$에서 $AD : AC = 6 : 9 = 2 : 3$, $AE : AB = 8 : 12 = 2 : 3$이다.'],
          ['They share $∠A$, so $△ADE ∽ △ACB$ by SAS similarity.', '$∠A$는 공통이므로 SAS 닮음에 의해 $△ADE ∽ △ACB$이다.'],
          ['So $DE : CB = 2 : 3$, and $DE = 18 × \\frac{2}{3} = 12$.', '따라서 $DE : CB = 2 : 3$이므로 $DE = 18 × \\frac{2}{3} = 12$이다.'],
        ] },
      ],
    },
    {
      title: ['Similar triangles inside a right triangle', '직각삼각형의 닮음'],
      blocks: [
        { kind: 'p', s: [
          ['In right triangle $ABC$ with $∠A = 90°$, draw $\\overline{AH}$ from $A$ perpendicular to the hypotenuse $\\overline{BC}$.', '$∠A = 90°$인 직각삼각형 $ABC$의 꼭짓점 $A$에서 빗변 $\\overline{BC}$에 수선 $\\overline{AH}$를 긋자.'],
          ['This makes three similar triangles: $△ABC ∽ △HBA ∽ △HAC$.', '그러면 $△ABC ∽ △HBA ∽ △HAC$인 닮은 세 삼각형이 생긴다.'],
        ] },
        { kind: 'figure', w: 265, h: 158, caption: ['The altitude $\\overline{AH}$ cuts right triangle $ABC$ into two right triangles, each similar to $△ABC$.', '수선 $\\overline{AH}$는 직각삼각형 $ABC$를 두 직각삼각형으로 나누고, 두 삼각형은 각각 $△ABC$와 닮음이다.'], svg: `
          <polygon class="ln none" points="102,34 30,130 230,130"/>
          <line class="acc" x1="102" y1="34" x2="102" y2="130"/>
          <polyline class="ln" points="102,122 110,122 110,130"/>
          <polyline class="ln" points="96.6,41.2 103.8,46.6 109.2,39.4"/>
          <text class="lbl" x="102" y="25" text-anchor="middle">A</text>
          <text class="lbl" x="24" y="135" text-anchor="end">B</text>
          <text class="lbl" x="236" y="135">C</text>
          <text class="lbl" x="102" y="148" text-anchor="middle">H</text>` },
        { kind: 'why', s: [
          ['$△ABC$ and $△HBA$ both have a right angle and share $∠B$, so they are similar by AA.', '$△ABC$와 $△HBA$는 모두 직각을 가지고 $∠B$가 공통이므로 AA 닮음이다.'],
          ['In the same way, $△ABC ∽ △HAC$, since they share $∠C$.', '같은 방법으로 $△ABC$와 $△HAC$는 $∠C$가 공통이므로 $△ABC ∽ △HAC$이다.'],
          ['Matching sides give three useful equations; for example, $AB : HB = BC : BA$ gives $AB^2 = BH × BC$.', '대응변의 길이의 비에서 유용한 세 식을 얻는데, 예를 들어 $AB : HB = BC : BA$에서 $AB^2 = BH × BC$이다.'],
        ] },
        { kind: 'math', lines: ['AB^2 = BH × BC', 'AC^2 = CH × CB', 'AH^2 = BH × CH'] },
        { kind: 'check', q: ['In right triangle $ABC$ with $∠A = 90°$ and $\\overline{AH} ⊥ \\overline{BC}$, $BH = 9$ and $CH = 16$; find $AH$ and $AB$.', '$∠A = 90°$인 직각삼각형 $ABC$에서 $\\overline{AH} ⊥ \\overline{BC}$이고 $BH = 9$, $CH = 16$일 때, $AH$와 $AB$의 길이를 구하여라.'], a: [
          ['$AH^2 = BH × CH = 9 × 16 = 144$, and $12^2 = 144$, so $AH = 12$.', '$AH^2 = BH × CH = 9 × 16 = 144$이고 $12^2 = 144$이므로 $AH = 12$이다.'],
          ['$AB^2 = BH × BC = 9 × 25 = 225$, and $15^2 = 225$, so $AB = 15$.', '$AB^2 = BH × BC = 9 × 25 = 225$이고 $15^2 = 225$이므로 $AB = 15$이다.'],
        ] },
      ],
    },
    {
      title: ['Parallel lines and ratios of segments', '평행선과 선분의 길이의 비'],
      blocks: [
        { kind: 'p', s: [
          ['In $△ABC$, let $D$ be on $\\overline{AB}$ and $E$ on $\\overline{AC}$ with $\\overline{DE} ∥ \\overline{BC}$.', '$△ABC$에서 $\\overline{AB}$ 위의 점 $D$와 $\\overline{AC}$ 위의 점 $E$에 대하여 $\\overline{DE} ∥ \\overline{BC}$라고 하자.'],
        ] },
        { kind: 'figure', w: 255, h: 172, caption: ['When $\\overline{DE} ∥ \\overline{BC}$, the small triangle $ADE$ is a shrunk copy of $△ABC$.', '$\\overline{DE} ∥ \\overline{BC}$이면 작은 삼각형 $ADE$는 $△ABC$를 축소한 도형이다.'], svg: `
          <polygon class="ln none" points="100,31 30,151 230,151"/>
          <line class="acc" x1="72" y1="79" x2="152" y2="79"/>
          <text class="lbl" x="100" y="22" text-anchor="middle">A</text>
          <text class="lbl" x="24" y="160" text-anchor="end">B</text>
          <text class="lbl" x="236" y="160">C</text>
          <text class="lbl" x="66" y="82" text-anchor="end">D</text>
          <text class="lbl" x="158" y="82">E</text>` },
        { kind: 'why', s: [
          ['The corresponding angles $∠ADE$ and $∠ABC$ are equal, and $∠A$ is shared, so $△ADE ∽ △ABC$ by AA similarity.', '동위각인 $∠ADE$와 $∠ABC$의 크기가 같고 $∠A$는 공통이므로 AA 닮음에 의해 $△ADE ∽ △ABC$이다.'],
          ['Their matching sides give $AD : AB = AE : AC = DE : BC$.', '대응변의 길이의 비에서 $AD : AB = AE : AC = DE : BC$이다.'],
          ['So $D$ and $E$ cut off the same fraction of their sides, which means the leftover parts match too: $AD : DB = AE : EC$.', '따라서 점 $D$와 $E$는 두 변을 같은 비율로 나누므로 남은 부분도 같은 비율이 되어 $AD : DB = AE : EC$이다.'],
          ['Conversely, if $AD : AB = AE : AC$, then $△ADE ∽ △ABC$ by SAS similarity, so $∠ADE = ∠ABC$ and $\\overline{DE} ∥ \\overline{BC}$.', '거꾸로 $AD : AB = AE : AC$이면 SAS 닮음에 의해 $△ADE ∽ △ABC$이므로 $∠ADE = ∠ABC$이고 $\\overline{DE} ∥ \\overline{BC}$이다.'],
        ] },
        { kind: 'math', lines: ['AD : AB = AE : AC = DE : BC', 'AD : DB = AE : EC'] },
        { kind: 'p', s: [
          ['If $D$ and $E$ are the midpoints of $\\overline{AB}$ and $\\overline{AC}$, then $\\overline{DE} ∥ \\overline{BC}$ and $DE = \\frac{1}{2}BC$: this is the **midpoint theorem**.', '점 $D$, $E$가 각각 $\\overline{AB}$, $\\overline{AC}$의 중점이면 $\\overline{DE} ∥ \\overline{BC}$이고 $DE = \\frac{1}{2}BC$인데, 이를 **삼각형의 두 변의 중점을 연결한 선분의 성질**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Here $AD : AB = AE : AC = 1 : 2$, so the converse above gives $\\overline{DE} ∥ \\overline{BC}$.', '이때 $AD : AB = AE : AC = 1 : 2$이므로 위에서 본 성질에 의해 $\\overline{DE} ∥ \\overline{BC}$이다.'],
          ['The ratio of similarity is $1 : 2$, so $DE$ is half of $BC$.', '닮음비가 $1 : 2$이므로 $DE$의 길이는 $BC$의 절반이다.'],
        ] },
        { kind: 'check', q: ['The sides of $△ABC$ are $6$ cm, $8$ cm and $10$ cm; find the perimeter of the triangle whose vertices are the midpoints of the three sides.', '세 변의 길이가 $6$ cm, $8$ cm, $10$ cm인 $△ABC$에서 세 변의 중점을 꼭짓점으로 하는 삼각형의 둘레의 길이를 구하여라.'], a: [
          ['Each side of the small triangle is half of a side of $△ABC$, so its perimeter is $(6 + 8 + 10) ÷ 2 = 12$ cm.', '작은 삼각형의 각 변의 길이는 $△ABC$의 한 변의 길이의 절반이므로 둘레의 길이는 $(6 + 8 + 10) ÷ 2 = 12$ cm이다.'],
        ] },
        { kind: 'p', s: [
          ['When three or more parallel lines are cut by two other lines, the pieces on the two lines are in the same ratio.', '세 개 이상의 평행선이 다른 두 직선과 만나서 생기는 선분의 길이의 비는 같다.'],
        ] },
        { kind: 'figure', w: 295, h: 176, caption: ["With $l ∥ m ∥ n$, the dashed line through $A$ shows $AB : BC = A'B' : B'C'$.", "$l ∥ m ∥ n$일 때 점 $A$를 지나는 점선을 그으면 $AB : BC = A'B' : B'C'$임을 알 수 있다."], svg: `
          <line class="ln" x1="20" y1="30" x2="270" y2="30"/>
          <line class="ln" x1="20" y1="80" x2="270" y2="80"/>
          <line class="ln" x1="20" y1="150" x2="270" y2="150"/>
          <line class="ln" x1="70" y1="30" x2="60" y2="150"/>
          <line class="ln" x1="180" y1="30" x2="240" y2="150"/>
          <line class="acc dash" x1="70" y1="30" x2="130" y2="150"/>
          <circle class="dot" cx="70" cy="30" r="3"/>
          <circle class="dot" cx="65.8" cy="80" r="3"/>
          <circle class="dot" cx="60" cy="150" r="3"/>
          <circle class="dot" cx="180" cy="30" r="3"/>
          <circle class="dot" cx="205" cy="80" r="3"/>
          <circle class="dot" cx="240" cy="150" r="3"/>
          <circle class="dot acc" cx="95" cy="80" r="3"/>
          <circle class="dot acc" cx="130" cy="150" r="3"/>
          <text class="lbl" x="64" y="22" text-anchor="end">A</text>
          <text class="lbl" x="59" y="74" text-anchor="end">B</text>
          <text class="lbl" x="55" y="166" text-anchor="end">C</text>
          <text class="lbl" x="186" y="22">A'</text>
          <text class="lbl" x="211" y="74">B'</text>
          <text class="lbl" x="246" y="166">C'</text>
          <text class="lbl" x="100" y="74">P</text>
          <text class="lbl" x="135" y="166">Q</text>
          <text class="lbl it" x="278" y="34">l</text>
          <text class="lbl it" x="278" y="84">m</text>
          <text class="lbl it" x="278" y="154">n</text>` },
        { kind: 'why', s: [
          ["Draw the line through $A$ parallel to $\\overline{A'C'}$, and let it meet $m$ at $P$ and $n$ at $Q$.", "점 $A$를 지나고 $\\overline{A'C'}$에 평행한 직선을 그어 두 직선 $m$, $n$과 만나는 점을 각각 $P$, $Q$라고 하자."],
          ["The quadrilaterals it makes are parallelograms, so $AP = A'B'$ and $PQ = B'C'$.", "이때 생기는 두 사각형은 평행사변형이므로 $AP = A'B'$, $PQ = B'C'$이다."],
          ["In $△ACQ$, $\\overline{BP} ∥ \\overline{CQ}$, so $AB : BC = AP : PQ = A'B' : B'C'$.", "$△ACQ$에서 $\\overline{BP} ∥ \\overline{CQ}$이므로 $AB : BC = AP : PQ = A'B' : B'C'$이다."],
        ] },
      ],
    },
    {
      title: ['Using similarity: maps and shadows', '닮음의 활용: 지도와 그림자'],
      blocks: [
        { kind: 'p', s: [
          ['A map shows the land as a similar figure, shrunk by a fixed ratio.', '지도는 땅의 모습을 일정한 비율로 줄여 나타낸 닮은 도형이다.'],
          ['A drawing shrunk this way is a **scale drawing**, and the ratio of a length on it to the real length is its **scale**.', '실제 모습을 일정한 비율로 줄여 그린 그림을 **축도**라 하고, 축도에서의 길이와 실제 길이의 비를 **축척**이라고 한다.'],
          ['A scale of $1 : 50000$ means that $1$ cm on the map stands for $50000$ cm, or $500$ m, on the ground.', '축척이 $1 : 50000$이면 지도에서 $1$ cm는 실제로 $50000$ cm, 즉 $500$ m를 나타낸다.'],
        ] },
        { kind: 'example', q: ['Two towns are $6$ cm apart on a map with a scale of $1 : 50000$; how far apart are they really?', '축척이 $1 : 50000$인 지도에서 두 마을 사이의 거리가 $6$ cm일 때, 실제 거리는 몇 km일까?'], steps: [
          ['The real distance is $6 × 50000 = 300000$ cm.', '실제 거리는 $6 × 50000 = 300000$ cm이다.'],
          ['That is $3000$ m, or $3$ km.', '이것은 $3000$ m, 즉 $3$ km이다.'],
        ] },
        { kind: 'why', s: [
          ['At one moment, the rays of the sun reach the ground at the same angle everywhere.', '같은 시각에는 햇빛이 어디서나 같은 각도로 땅에 비친다.'],
          ['So a stick and a tree, each standing straight up, make right triangles with their shadows that share an acute angle, and these are similar by AA.', '그래서 똑바로 선 막대와 나무가 각각의 그림자와 함께 만드는 두 직각삼각형은 한 예각의 크기가 같으므로 AA 닮음이다.'],
          ['That is why height and shadow are in the same ratio for both.', '따라서 두 물체에서 높이와 그림자의 길이의 비는 같다.'],
        ] },
        { kind: 'check', q: ['A $1.5$ m stick casts a $2$ m shadow, and at the same moment a tree casts a $12$ m shadow; how tall is the tree?', '길이가 $1.5$ m인 막대의 그림자가 $2$ m일 때, 같은 시각에 그림자가 $12$ m인 나무의 높이는 몇 m일까?'], a: [
          ['If the tree is $h$ m tall, then $1.5 : 2 = h : 12$, so $2h = 18$ and $h = 9$.', '나무의 높이를 $h$ m라고 하면 $1.5 : 2 = h : 12$이므로 $2h = 18$, $h = 9$이다.'],
          ['The tree is $9$ m tall.', '나무의 높이는 $9$ m이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['similar', '닮음'],
    ['ratio of similarity', '닮음비'],
    ['SSS similarity', 'SSS 닮음'],
    ['SAS similarity', 'SAS 닮음'],
    ['AA similarity', 'AA 닮음'],
    ['midpoint theorem', '삼각형의 두 변의 중점을 연결한 선분의 성질'],
    ['scale drawing', '축도'],
    ['scale', '축척'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 1: Scale Drawings', url: 'https://im.kendallhunt.com/MS/students/2/1/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 2: Dilations, Similarity, and Introducing Slope', url: 'https://im.kendallhunt.com/MS/students/3/2/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 9–12 Math, Geometry, Unit 3: Similarity', url: 'https://im.kendallhunt.com/HS/students/2/3/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 8.7 Solve Proportion and Similar Figure Applications', url: 'https://openstax.org/books/elementary-algebra-2e/pages/8-7-solve-proportion-and-similar-figure-applications', licence: 'CC BY-NC-SA 4.0' },
  ],
};
