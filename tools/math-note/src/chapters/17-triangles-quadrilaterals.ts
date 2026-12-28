import type { Chapter } from '../types';

// Written for Math Note. Adapted from IM 9–12 Math, Geometry, Unit 2 (the auxiliary line in an isosceles triangle, when
// side-side-angle works, the perpendicular bisector theorem, proofs about parallelograms). Further study: Geometry Unit 1,
// Grade 8 Unit 1, OpenStax Prealgebra 2e 9.4.
export const chapter: Chapter = {
  id: 'triangles-quadrilaterals',
  bigIdea: [
    'Most properties of triangles and quadrilaterals in this chapter come from finding a pair of congruent triangles hidden in the figure.',
    '이 단원에서 배우는 삼각형과 사각형의 성질은 대부분 도형 속에 숨어 있는 합동인 두 삼각형을 찾는 데서 나온다.',
  ],
  sections: [
    {
      title: ['Isosceles triangles', '이등변삼각형의 성질'],
      blocks: [
        { kind: 'p', s: [
          ['An **isosceles triangle** is a triangle with two sides of equal length.', '두 변의 길이가 같은 삼각형을 **이등변삼각형**이라고 한다.'],
          ['In $△ABC$ with $AB = AC$, $∠A$ is the **vertex angle**, $\\overline{BC}$ is the **base**, and $∠B$ and $∠C$ are the **base angles**.', '$AB = AC$인 $△ABC$에서 $∠A$를 **꼭지각**, $\\overline{BC}$를 **밑변**, $∠B$와 $∠C$를 **밑각**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Draw the bisector $\\overline{AD}$ of the vertex angle; then $△ABD ≡ △ACD$ by SAS congruence from Chapter 7, since $AB = AC$, $∠BAD = ∠CAD$ and $\\overline{AD}$ is shared.', '꼭지각의 이등분선 $\\overline{AD}$를 그으면 $AB = AC$, $∠BAD = ∠CAD$이고 $\\overline{AD}$는 공통이므로, 7단원의 SAS 합동에 의해 $△ABD ≡ △ACD$이다.'],
          ['So $∠B = ∠C$ and $BD = CD$, and the equal angles $∠ADB$ and $∠ADC$ add up to $180°$, so each is $90°$.', '따라서 $∠B = ∠C$, $BD = CD$이고, 크기가 같은 두 각 $∠ADB$와 $∠ADC$의 합이 $180°$이므로 두 각은 각각 $90°$이다.'],
        ] },
        { kind: 'p', s: [
          ['So the base angles of an isosceles triangle are equal, and the bisector of the vertex angle is the **perpendicular bisector** of the base.', '따라서 이등변삼각형의 두 밑각의 크기는 같고, 꼭지각의 이등분선은 밑변의 **수직이등분선**이다.'],
          ['The reverse is true as well: a triangle with two equal angles is isosceles.', '거꾸로 두 내각의 크기가 같은 삼각형은 이등변삼각형이다.'],
        ] },
        { kind: 'math', lines: ['AB = AC → ∠B = ∠C', '\\overline{AD} ⊥ \\overline{BC}, BD = CD'] },
        { kind: 'why', s: [
          ['If $∠B = ∠C$, let the bisector of $∠A$ meet $\\overline{BC}$ at $D$; then $∠ADB = ∠ADC$ too, since the angles of each triangle add up to $180°$.', '$∠B = ∠C$일 때 $∠A$의 이등분선이 $\\overline{BC}$와 만나는 점을 $D$라고 하면, 삼각형의 세 내각의 크기의 합은 $180°$이므로 $∠ADB = ∠ADC$이다.'],
          ['The two triangles share $\\overline{AD}$, so $△ABD ≡ △ACD$ by ASA congruence, and $AB = AC$.', '두 삼각형은 $\\overline{AD}$가 공통이므로 ASA 합동에 의해 $△ABD ≡ △ACD$이고, $AB = AC$이다.'],
        ] },
        { kind: 'example', q: ['In $△ABC$, $AB = AC$ and $∠A = 40°$; find $∠B$.', '$△ABC$에서 $AB = AC$이고 $∠A = 40°$일 때, $∠B$의 크기를 구하여라.'], steps: [
          ['The base angles are equal, so $∠B = ∠C$.', '두 밑각의 크기는 같으므로 $∠B = ∠C$이다.'],
          ['$∠B + ∠C = 180° - 40° = 140°$, so $∠B = 140° ÷ 2 = 70°$.', '$∠B + ∠C = 180° - 40° = 140°$이므로 $∠B = 140° ÷ 2 = 70°$이다.'],
        ] },
      ],
    },
    {
      title: ['Congruent right triangles and angle bisectors', '직각삼각형의 합동 조건과 각의 이등분선'],
      blocks: [
        { kind: 'p', s: [
          ['In a right triangle, the side across from the right angle is the **hypotenuse**.', '직각삼각형에서 직각의 대변을 **빗변**이라고 한다.'],
          ['Two right triangles are congruent if their hypotenuses and one acute angle are equal (**RHA congruence**), or their hypotenuses and one more side are equal (**RHS congruence**).', '두 직각삼각형은 빗변의 길이와 한 예각의 크기가 각각 같거나(**RHA 합동**), 빗변의 길이와 다른 한 변의 길이가 각각 같으면(**RHS 합동**) 서로 합동이다.'],
        ] },
        { kind: 'math', lines: ['\\text{R: right angle,  H: hypotenuse,  A: angle,  S: side}'] },
        { kind: 'why', s: [
          ['RHA is really ASA: if one acute angle matches, so does the other, since each is $90°$ minus the first.', 'RHA 합동은 사실 ASA 합동인데, 한 예각이 같으면 나머지 예각도 각각 $90°$에서 그 각을 뺀 것이므로 같기 때문이다.'],
          ['RHS needs more care, because two sides and an angle that is not between them do not always fix one triangle.', 'RHS 합동은 좀 더 따져 보아야 하는데, 두 변의 길이와 그 끼인각이 아닌 한 각의 크기만으로는 삼각형이 하나로 정해지지 않을 수 있기 때문이다.'],
          ['Take $△ABC$ and $△DEF$ with $∠C = ∠F = 90°$, $AB = DE$ and $AC = DF$.', '$∠C = ∠F = 90°$, $AB = DE$, $AC = DF$인 $△ABC$와 $△DEF$를 생각하자.'],
          ['Flip $△DEF$ over and lay $\\overline{DF}$ on $\\overline{AC}$, with $E$ on the other side of $\\overline{AC}$ from $B$.', '$△DEF$를 뒤집어서 $\\overline{DF}$를 $\\overline{AC}$에 겹치고, 점 $E$가 $\\overline{AC}$에 대하여 점 $B$의 반대쪽에 오게 놓자.'],
          ['The two right angles at $C$ make $180°$, so $B$, $C$ and $E$ lie on one line, forming $△ABE$ with $AB = AE$.', '점 $C$에 모인 두 직각의 합은 $180°$이므로 세 점 $B$, $C$, $E$는 한 직선 위에 있고, $AB = AE$인 $△ABE$가 만들어진다.'],
          ['This triangle is isosceles, so $∠B = ∠E$, and RHA finishes the proof.', '이 삼각형은 이등변삼각형이므로 $∠B = ∠E$이고, RHA 합동에 의해 두 삼각형은 합동이다.'],
        ] },
        { kind: 'p', s: [
          ['These two conditions explain a fact about angles: every point on the bisector of an angle is the same distance from the two sides.', '각의 이등분선 위의 모든 점은 그 각의 두 변에서 같은 거리에 있는데, 이 성질도 두 합동 조건으로 설명할 수 있다.'],
        ] },
        { kind: 'why', s: [
          ['Let $P$ be a point on the bisector of $∠XOY$, and let $A$ and $B$ be the feet of the perpendiculars from $P$ to the two sides.', '$∠XOY$의 이등분선 위의 한 점 $P$에서 두 변에 내린 수선의 발을 각각 $A$, $B$라고 하자.'],
          ['The right triangles $POA$ and $POB$ share the hypotenuse $\\overline{OP}$ and have $∠POA = ∠POB$, so they are congruent by RHA and $PA = PB$.', '두 직각삼각형 $POA$와 $POB$는 빗변 $\\overline{OP}$가 공통이고 $∠POA = ∠POB$이므로 RHA 합동이고, $PA = PB$이다.'],
          ['Run it backwards: if $PA = PB$, the same triangles are congruent by RHS, so $∠POA = ∠POB$ and $P$ is on the bisector.', '거꾸로 $PA = PB$이면 두 직각삼각형은 RHS 합동이므로 $∠POA = ∠POB$이고, 점 $P$는 각의 이등분선 위에 있다.'],
        ] },
        { kind: 'check', q: ['Right triangles $ABC$ and $DEF$ have $∠C = ∠F = 90°$, $AB = DE = 13$ and $BC = EF = 5$; are they congruent, and why?', '$∠C = ∠F = 90°$, $AB = DE = 13$, $BC = EF = 5$인 두 직각삼각형 $ABC$와 $DEF$가 합동인지 말하고, 그 이유를 설명하여라.'], a: [
          ['Yes, by RHS congruence: the hypotenuses $\\overline{AB}$ and $\\overline{DE}$ are equal, and so are the sides $\\overline{BC}$ and $\\overline{EF}$.', '합동이다. 빗변 $\\overline{AB}$와 $\\overline{DE}$의 길이가 같고, 다른 한 변 $\\overline{BC}$와 $\\overline{EF}$의 길이도 같으므로 RHS 합동이다.'],
        ] },
      ],
    },
    {
      title: ['The circumcenter: the same distance from three vertices', '외심: 세 꼭짓점에서 같은 거리에 있는 점'],
      blocks: [
        { kind: 'p', s: [
          ['A circle through all three vertices of a triangle is its **circumscribed circle**, and the center of that circle is the **circumcenter**.', '삼각형의 세 꼭짓점을 모두 지나는 원을 그 삼각형의 **외접원**이라 하고, 외접원의 중심을 **외심**이라고 한다.'],
        ] },
        { kind: 'figure', w: 232, h: 192, caption: ['The perpendicular bisectors of the three sides meet at the circumcenter $O$, and $OA = OB = OC$.', '세 변의 수직이등분선은 외심 $O$에서 만나고, $OA = OB = OC$이다.'], svg: `
          <circle class="soft" cx="130" cy="105" r="75"/>
          <polygon class="ln none" points="109,33 70,150 202,126"/>
          <line class="ln dash" x1="130" y1="105" x2="109" y2="33"/>
          <line class="ln dash" x1="130" y1="105" x2="70" y2="150"/>
          <line class="ln dash" x1="130" y1="105" x2="202" y2="126"/>
          <line class="acc" x1="70.5" y1="85.2" x2="130" y2="105"/>
          <line class="acc" x1="139.6" y1="157.7" x2="130" y2="105"/>
          <line class="acc" x1="169.6" y1="65.4" x2="130" y2="105"/>
          <polyline class="soft" points="87.6,97.2 81.9,95.3 83.8,89.6"/>
          <polyline class="soft" points="141.9,136.9 143,142.8 137.1,143.9"/>
          <polyline class="soft" points="151.3,75.3 155.5,71 159.7,75.3"/>
          <circle class="dot acc" cx="130" cy="105" r="3"/>
          <text class="lbl" x="106" y="25" text-anchor="middle">A</text>
          <text class="lbl" x="58" y="164" text-anchor="middle">B</text>
          <text class="lbl" x="214" y="134" text-anchor="middle">C</text>
          <text class="lbl" x="141" y="128">O</text>` },
        { kind: 'why', s: [
          ['Any point on the perpendicular bisector of $\\overline{AB}$ is the same distance from $A$ and $B$, by SAS.', '$\\overline{AB}$의 수직이등분선 위의 점은 SAS 합동에 의해 두 점 $A$, $B$에서 같은 거리에 있다.'],
          ['So if the perpendicular bisectors of $\\overline{AB}$ and $\\overline{BC}$ meet at $O$, then $OA = OB$ and $OB = OC$.', '따라서 $\\overline{AB}$와 $\\overline{BC}$의 수직이등분선의 교점을 $O$라고 하면 $OA = OB$, $OB = OC$이다.'],
          ['Now $OA = OC$, so the perpendicular from $O$ to $\\overline{AC}$ makes two right triangles that are congruent by RHS, and it cuts $\\overline{AC}$ in half.', '이제 $OA = OC$이므로 점 $O$에서 $\\overline{AC}$에 수선을 내리면 생기는 두 직각삼각형은 RHS 합동이고, 이 수선은 $\\overline{AC}$를 이등분한다.'],
          ['So all three perpendicular bisectors pass through $O$, and the circle with center $O$ through $A$ also passes through $B$ and $C$.', '따라서 세 변의 수직이등분선은 모두 점 $O$를 지나고, $O$를 중심으로 하고 점 $A$를 지나는 원은 점 $B$, $C$도 지난다.'],
        ] },
        { kind: 'p', s: [
          ['The circumcenter is inside an acute triangle and outside an obtuse triangle, and for a right triangle it is the midpoint of the hypotenuse.', '외심은 예각삼각형에서는 삼각형의 내부에, 둔각삼각형에서는 외부에 있고, 직각삼각형에서는 빗변의 중점이다.'],
        ] },
        { kind: 'why', s: [
          ['In right triangle $ABC$ with $∠C = 90°$, mark $M$ on $\\overline{AB}$ with $∠MCA = ∠A$, so that $△MCA$ has two equal angles and $MA = MC$.', '$∠C = 90°$인 직각삼각형 $ABC$의 $\\overline{AB}$ 위에 $∠MCA = ∠A$가 되도록 점 $M$을 잡으면, $△MCA$는 두 내각의 크기가 같으므로 $MA = MC$이다.'],
          ['Then $∠MCB = 90° - ∠A = ∠B$, so $△MCB$ is isosceles too, with $MB = MC$.', '또 $∠MCB = 90° - ∠A = ∠B$이므로 $△MCB$도 이등변삼각형이고 $MB = MC$이다.'],
          ['So $MA = MB = MC$, and $M$ is both the midpoint of $\\overline{AB}$ and the circumcenter.', '따라서 $MA = MB = MC$이므로 점 $M$은 $\\overline{AB}$의 중점이면서 외심이다.'],
        ] },
        { kind: 'check', q: ['A right triangle has a hypotenuse of $10$ cm; what is the radius of its circumscribed circle?', '빗변의 길이가 $10$ cm인 직각삼각형의 외접원의 반지름의 길이는 얼마일까?'], a: [
          ['The circumcenter is the midpoint of the hypotenuse, so the radius is $10 ÷ 2 = 5$ cm.', '외심은 빗변의 중점이므로 반지름의 길이는 $10 ÷ 2 = 5$ cm이다.'],
        ] },
      ],
    },
    {
      title: ['The incenter: the same distance from three sides', '내심: 세 변에서 같은 거리에 있는 점'],
      blocks: [
        { kind: 'p', s: [
          ['A circle inside a triangle that touches all three sides is its **inscribed circle**, and its center is the **incenter**.', '삼각형의 세 변에 모두 접하는 원을 그 삼각형의 **내접원**이라 하고, 내접원의 중심을 **내심**이라고 한다.'],
          ['A line that touches a circle at one point is a **tangent**, and the radius to that point is perpendicular to it.', '원과 한 점에서 만나는 직선을 원의 **접선**이라 하고, 접점을 지나는 반지름은 접선에 수직이다.'],
        ] },
        { kind: 'why', s: [
          ['Let the bisectors of $∠A$ and $∠B$ meet at $I$.', '$∠A$와 $∠B$의 이등분선의 교점을 $I$라고 하자.'],
          ['On the bisector of $∠A$, the point $I$ is as far from $\\overline{AB}$ as from $\\overline{AC}$; on the bisector of $∠B$, it is as far from $\\overline{BA}$ as from $\\overline{BC}$.', '점 $I$는 $∠A$의 이등분선 위에 있으므로 $\\overline{AB}$와 $\\overline{AC}$에서 같은 거리에 있고, $∠B$의 이등분선 위에 있으므로 $\\overline{BA}$와 $\\overline{BC}$에서도 같은 거리에 있다.'],
          ['So $I$ is also as far from $\\overline{CA}$ as from $\\overline{CB}$, which puts it on the bisector of $∠C$, and this common distance is the radius $r$.', '따라서 점 $I$는 $\\overline{CA}$와 $\\overline{CB}$에서도 같은 거리에 있으므로 $∠C$의 이등분선 위에 있고, 이 같은 거리가 내접원의 반지름의 길이 $r$이다.'],
        ] },
        { kind: 'figure', w: 250, h: 222, caption: ['The angle bisectors meet at the incenter $I$, which is the same distance $r$ from all three sides.', '세 내각의 이등분선은 내심 $I$에서 만나고, 내심에서 세 변까지의 거리는 모두 $r$로 같다.'], svg: `
          <polygon class="ln none" points="100,30 30,198 226,198"/>
          <line class="soft" x1="100" y1="30" x2="114" y2="142"/>
          <line class="soft" x1="30" y1="198" x2="114" y2="142"/>
          <line class="soft" x1="226" y1="198" x2="114" y2="142"/>
          <circle class="acc none" cx="114" cy="142" r="56"/>
          <line class="ln dash" x1="114" y1="142" x2="114" y2="198"/>
          <line class="ln dash" x1="114" y1="142" x2="62.3" y2="120.5"/>
          <line class="ln dash" x1="114" y1="142" x2="158.8" y2="108.4"/>
          <circle class="dot acc" cx="114" cy="142" r="3"/>
          <text class="lbl" x="100" y="22" text-anchor="middle">A</text>
          <text class="lbl" x="24" y="212" text-anchor="end">B</text>
          <text class="lbl" x="232" y="212">C</text>
          <text class="lbl" x="120" y="160">I</text>
          <text class="lbl it" x="108" y="180" text-anchor="end">r</text>` },
        { kind: 'why', s: [
          ['Joining $I$ to the three vertices cuts a triangle with sides $a$, $b$ and $c$ into three triangles with those sides as bases.', '점 $I$와 세 꼭짓점을 이으면 세 변의 길이가 $a$, $b$, $c$인 삼각형은 이 세 변을 각각 밑변으로 하는 세 삼각형으로 나뉜다.'],
          ['Each has height $r$, because the radius to a side is perpendicular to it, so the areas add up to $\\frac{1}{2}ra + \\frac{1}{2}rb + \\frac{1}{2}rc$.', '접점을 지나는 반지름은 변에 수직이므로 세 삼각형의 높이는 모두 $r$이고, 넓이의 합은 $\\frac{1}{2}ra + \\frac{1}{2}rb + \\frac{1}{2}rc$이다.'],
        ] },
        { kind: 'math', lines: ['△ABC = \\frac{1}{2}r(a + b + c)'] },
        { kind: 'example', q: ['A right triangle has sides $6$, $8$ and $10$, with the right angle between the sides $6$ and $8$; find the radius of its inscribed circle.', '세 변의 길이가 $6$, $8$, $10$이고 길이가 $6$, $8$인 두 변 사이의 각이 직각인 삼각형에서 내접원의 반지름의 길이를 구하여라.'], steps: [
          ['Its area is $\\frac{1}{2} × 6 × 8 = 24$.', '이 삼각형의 넓이는 $\\frac{1}{2} × 6 × 8 = 24$이다.'],
          ['So $\\frac{1}{2}r(6 + 8 + 10) = 12r = 24$, and $r = 2$.', '따라서 $\\frac{1}{2}r(6 + 8 + 10) = 12r = 24$이므로 $r = 2$이다.'],
        ] },
      ],
    },
    {
      title: ['Parallelograms', '평행사변형'],
      blocks: [
        { kind: 'p', s: [
          ['A **parallelogram** is a quadrilateral whose two pairs of **opposite sides**, the sides facing each other, are parallel.', '사각형에서 마주 보는 변을 **대변**이라 하고, 두 쌍의 대변이 각각 평행한 사각형을 **평행사변형**이라고 한다.'],
          ['Its opposite sides are equal in length, its **opposite angles** are equal, and its diagonals bisect each other.', '평행사변형은 두 쌍의 대변의 길이가 각각 같고, 두 쌍의 **대각**의 크기가 각각 같으며, 두 대각선이 서로를 이등분한다.'],
        ] },
        { kind: 'math', lines: ['AB = DC, AD = BC', '∠A = ∠C, ∠B = ∠D', 'OA = OC, OB = OD'] },
        { kind: 'figure', w: 280, h: 160, caption: ['In parallelogram $ABCD$, the diagonals cut each other in half at $O$.', '평행사변형 $ABCD$의 두 대각선은 점 $O$에서 서로를 이등분한다.'], svg: `
          <polygon class="ln none" points="75,35 255,35 205,135 25,135"/>
          <line class="acc" x1="75" y1="35" x2="205" y2="135"/>
          <line class="acc" x1="25" y1="135" x2="255" y2="35"/>
          <line class="ln" x1="104.5" y1="64" x2="110.5" y2="56"/>
          <line class="ln" x1="169.5" y1="114" x2="175.5" y2="106"/>
          <line class="ln" x1="77.8" y1="106.6" x2="81.7" y2="115.8"/>
          <line class="ln" x1="83.3" y1="104.2" x2="87.2" y2="113.4"/>
          <line class="ln" x1="192.8" y1="56.6" x2="196.7" y2="65.8"/>
          <line class="ln" x1="198.3" y1="54.2" x2="202.2" y2="63.4"/>
          <circle class="dot" cx="140" cy="85" r="3"/>
          <text class="lbl" x="71" y="28" text-anchor="end">A</text>
          <text class="lbl" x="259" y="28">D</text>
          <text class="lbl" x="21" y="150" text-anchor="end">B</text>
          <text class="lbl" x="209" y="150">C</text>
          <text class="lbl" x="140" y="105" text-anchor="middle">O</text>` },
        { kind: 'why', s: [
          ['Draw the diagonal $\\overline{AC}$: the parallel sides make the alternate angles equal, so $∠BAC = ∠DCA$ and $∠BCA = ∠DAC$.', '대각선 $\\overline{AC}$를 그으면 두 쌍의 대변이 각각 평행하므로 엇각의 크기가 같아서 $∠BAC = ∠DCA$, $∠BCA = ∠DAC$이다.'],
          ['With the shared side $\\overline{AC}$, $△ABC ≡ △CDA$ by ASA, so $AB = CD$, $BC = DA$ and $∠B = ∠D$; the other diagonal gives $∠A = ∠C$.', '$\\overline{AC}$가 공통이므로 ASA 합동에 의해 $△ABC ≡ △CDA$이고 $AB = CD$, $BC = DA$, $∠B = ∠D$이며, 다른 대각선을 그으면 $∠A = ∠C$이다.'],
          ['If the diagonals meet at $O$, then $△OAB ≡ △OCD$ by ASA, because $AB = CD$ and the alternate angles at both ends are equal.', '두 대각선의 교점을 $O$라고 하면 $AB = CD$이고 양 끝의 엇각의 크기가 각각 같으므로 ASA 합동에 의해 $△OAB ≡ △OCD$이다.'],
          ['So $OA = OC$ and $OB = OD$.', '따라서 $OA = OC$, $OB = OD$이다.'],
        ] },
        { kind: 'p', s: [
          ['A quadrilateral is a parallelogram if both pairs of opposite sides are equal, or both pairs of opposite angles are equal, or its diagonals bisect each other.', '사각형에서 두 쌍의 대변의 길이가 각각 같거나, 두 쌍의 대각의 크기가 각각 같거나, 두 대각선이 서로를 이등분하면 평행사변형이다.'],
          ['It is also one if a single pair of opposite sides is both parallel and equal in length.', '또 한 쌍의 대변이 평행하고 그 길이가 같아도 평행사변형이다.'],
        ] },
        { kind: 'why', s: [
          ['Each condition runs one of the proofs above backwards: for example, if $AB = CD$ and $BC = DA$, then $△ABC ≡ △CDA$ by SSS.', '각 조건은 위의 증명을 거꾸로 따라가면 얻어지는데, 예를 들어 $AB = CD$, $BC = DA$이면 SSS 합동에 의해 $△ABC ≡ △CDA$이다.'],
          ['Then $∠BAC = ∠DCA$ and $∠BCA = ∠DAC$, and equal alternate angles make both pairs of opposite sides parallel.', '그러면 $∠BAC = ∠DCA$, $∠BCA = ∠DAC$이고, 엇각의 크기가 같으므로 두 쌍의 대변이 각각 평행하다.'],
        ] },
      ],
    },
    {
      title: ['Special quadrilaterals, and parallel lines and area', '여러 가지 사각형, 평행선과 넓이'],
      blocks: [
        { kind: 'p', s: [
          ['A **rectangle** has four equal angles, a **rhombus** has four equal sides, and a **square** has both.', '네 내각의 크기가 모두 같은 사각형을 **직사각형**, 네 변의 길이가 모두 같은 사각형을 **마름모**, 둘 다 만족하는 사각형을 **정사각형**이라고 한다.'],
          ['Their opposite angles or opposite sides are equal, so all three are parallelograms and keep every property of one.', '이 사각형들은 두 쌍의 대각의 크기나 대변의 길이가 각각 같으므로 모두 평행사변형이고, 평행사변형의 성질을 모두 가진다.'],
          ['A **trapezoid** has one pair of parallel sides, and an **isosceles trapezoid** is a trapezoid whose angles at the two ends of one parallel side are equal.', '한 쌍의 대변이 평행한 사각형을 **사다리꼴**이라 하고, 그중 아랫변의 양 끝 각의 크기가 같은 사다리꼴을 **등변사다리꼴**이라고 한다.'],
        ] },
        { kind: 'list', s: [
          ['Rectangle: the diagonals are equal in length and bisect each other.', '직사각형: 두 대각선은 길이가 같고 서로를 이등분한다.'],
          ['Rhombus: the diagonals are perpendicular and bisect each other.', '마름모: 두 대각선은 서로를 수직이등분한다.'],
          ['Square: the diagonals are equal, perpendicular and bisect each other.', '정사각형: 두 대각선은 길이가 같고 서로를 수직이등분한다.'],
          ['Isosceles trapezoid: the two sides that are not parallel are equal, and so are the diagonals.', '등변사다리꼴: 평행하지 않은 두 변의 길이가 같고, 두 대각선의 길이도 같다.'],
        ] },
        { kind: 'why', s: [
          ['In rectangle $ABCD$, $AB = DC$, $∠B = ∠C = 90°$ and $\\overline{BC}$ is shared, so $△ABC ≡ △DCB$ by SAS and $AC = DB$.', '직사각형 $ABCD$에서 $AB = DC$, $∠B = ∠C = 90°$이고 $\\overline{BC}$가 공통이므로 SAS 합동에 의해 $△ABC ≡ △DCB$이고 $AC = DB$이다.'],
          ['In rhombus $ABCD$, both $A$ and $C$ are the same distance from $B$ and $D$, so line $AC$ is the perpendicular bisector of $\\overline{BD}$.', '마름모 $ABCD$에서 두 점 $A$, $C$는 모두 두 점 $B$, $D$에서 같은 거리에 있으므로 직선 $AC$는 $\\overline{BD}$의 수직이등분선이다.'],
        ] },
        { kind: 'p', s: [
          ['If $l ∥ m$, with $A$ and $D$ on $l$ and $B$ and $C$ on $m$, then $△ABC$ and $△DBC$ have the same area.', '$l ∥ m$이고 두 점 $A$, $D$는 직선 $l$ 위에, 두 점 $B$, $C$는 직선 $m$ 위에 있으면 $△ABC$와 $△DBC$의 넓이는 같다.'],
        ] },
        { kind: 'why', s: [
          ['The two triangles share the base $\\overline{BC}$, and both heights are the distance between the parallel lines, which is the same everywhere, so their areas are equal.', '두 삼각형은 밑변 $\\overline{BC}$가 공통이고, 높이는 모두 어디서나 같은 두 평행선 사이의 거리이므로 넓이가 같다.'],
        ] },
        { kind: 'check', q: ['In trapezoid $ABCD$ with $\\overline{AD} ∥ \\overline{BC}$, the diagonals meet at $O$, and $△ABO$ has an area of $6\\text{ cm}^2$; find the area of $△DOC$.', '$\\overline{AD} ∥ \\overline{BC}$인 사다리꼴 $ABCD$에서 두 대각선의 교점을 $O$라 하고 $△ABO$의 넓이가 $6\\text{ cm}^2$일 때, $△DOC$의 넓이를 구하여라.'], a: [
          ['$△ABC$ and $△DBC$ share the base $\\overline{BC}$ between the same parallels, so their areas are equal.', '$△ABC$와 $△DBC$는 밑변 $\\overline{BC}$가 공통이고 같은 평행선 사이에 있으므로 넓이가 같다.'],
          ['Take the shared $△OBC$ away from both, and what is left is equal: $△DOC$ also has an area of $6\\text{ cm}^2$.', '두 삼각형에서 공통인 $△OBC$를 빼면 남은 넓이도 같으므로 $△DOC$의 넓이도 $6\\text{ cm}^2$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['isosceles triangle', '이등변삼각형'],
    ['vertex angle', '꼭지각'],
    ['base', '밑변'],
    ['base angle', '밑각'],
    ['perpendicular bisector', '수직이등분선'],
    ['hypotenuse', '빗변'],
    ['RHA congruence', 'RHA 합동'],
    ['RHS congruence', 'RHS 합동'],
    ['circumscribed circle', '외접원'],
    ['circumcenter', '외심'],
    ['inscribed circle', '내접원'],
    ['incenter', '내심'],
    ['tangent', '접선'],
    ['parallelogram', '평행사변형'],
    ['opposite side', '대변'],
    ['opposite angle', '대각'],
    ['rectangle', '직사각형'],
    ['rhombus', '마름모'],
    ['square', '정사각형'],
    ['trapezoid', '사다리꼴'],
    ['isosceles trapezoid', '등변사다리꼴'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 9–12 Math, Geometry, Unit 2: Congruence', url: 'https://im.kendallhunt.com/HS/students/2/2/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'IM 9–12 Math, Geometry, Unit 1: Constructions and Rigid Transformations', url: 'https://im.kendallhunt.com/HS/students/2/1/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'IM 6–8 Math, Grade 8, Unit 1: Rigid Transformations and Congruence', url: 'https://im.kendallhunt.com/MS/students/3/1/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 9.4 Use Properties of Rectangles, Triangles, and Trapezoids', url: 'https://openstax.org/books/prealgebra-2e/pages/9-4-use-properties-of-rectangles-triangles-and-trapezoids', licence: 'CC BY-NC-SA 4.0' },
  ],
};
