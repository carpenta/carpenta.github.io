import type { Chapter } from '../types';

// Written for Math Note, adapting IM 6–8 Math 7.7 (vertical angles) and 8.1 (parallel lines and the angles a transversal makes).
export const chapter: Chapter = {
  id: 'basic-figures',
  bigIdea: [
    'Points, lines and angles follow a few rules you can explain rather than memorize, such as why crossing lines make equal angles and how angles show that lines are parallel.',
    '점, 선, 각은 외우지 않고도 설명할 수 있는 몇 가지 규칙을 따르는데, 만나는 두 직선이 왜 같은 크기의 각을 만드는지, 각을 보고 두 직선이 평행한지 어떻게 아는지가 그 예이다.',
  ],
  sections: [
    {
      title: ['Points, lines and planes', '점, 선, 면'],
      blocks: [
        { kind: 'p', s: [
          ['Every figure is built from points, lines and surfaces: a moving point traces a line, and a moving line sweeps out a surface.', '모든 도형은 점, 선, 면으로 이루어져 있으며, 점이 움직이면 선이 되고 선이 움직이면 면이 된다.'],
          ['A point where a line meets a line or a surface is an **intersection point**, and a line where two surfaces meet is a **line of intersection**.', '선과 선 또는 선과 면이 만나서 생기는 점을 **교점**, 면과 면이 만나서 생기는 선을 **교선**이라고 한다.'],
          ['Through two points A and B there is exactly one straight **line**, line AB, and it goes on forever both ways.', '두 점 A, B를 지나는 **직선**은 오직 하나뿐이고 양쪽으로 끝없이 뻗는데, 이것을 직선 AB라고 한다.'],
          ['A **ray** AB starts at A and goes on forever through B, and a **segment** AB is the part of line AB from A to B.', '**반직선** AB는 점 A에서 시작하여 점 B 쪽으로 끝없이 뻗는 부분이고, **선분** AB는 직선 AB 중 점 A에서 점 B까지의 부분이다.'],
          ['We write segment AB as $\\overline{AB}$; Korean books also mark a line or a ray with a small arrow over AB, but here we use the words.', '선분 AB는 $\\overline{AB}$로 나타내며, 교과서에서는 직선과 반직선을 AB 위에 화살표를 붙여 나타내지만 여기서는 말로 쓴다.'],
        ] },
        { kind: 'why', s: [
          ['A line has no start, so line AB and line BA are the same endless line through A and B.', '직선은 시작점이 없으므로 직선 AB와 직선 BA는 A와 B를 지나는 같은 직선이다.'],
          ['A ray has a start and a direction, so ray AB heads from A toward B, while ray BA heads from B toward A.', '반직선은 시작점과 방향이 있어서, 반직선 AB는 A에서 B 쪽으로, 반직선 BA는 B에서 A 쪽으로 뻗는다.'],
          ['A segment has two ends and no direction, so segment AB and segment BA are the same piece.', '선분은 양 끝점만 있고 방향이 없으므로 선분 AB와 선분 BA는 같다.'],
        ] },
        { kind: 'check', q: ['A, B and C lie on a line in that order; is ray AB the same as ray AC, and is ray BA the same as ray BC?', '세 점 A, B, C가 이 순서로 한 직선 위에 있을 때, 반직선 AB와 반직선 AC, 반직선 BA와 반직선 BC는 각각 같을까?'], a: [
          ['Ray AB and ray AC are the same, since both start at A and head the same way.', '반직선 AB와 반직선 AC는 둘 다 A에서 시작하여 같은 방향으로 뻗으므로 같다.'],
          ['Ray BA and ray BC are not, because they head opposite ways from B.', '반직선 BA와 반직선 BC는 B에서 서로 반대 방향으로 뻗으므로 같지 않다.'],
        ] },
      ],
    },
    {
      title: ['Distance and the midpoint', '두 점 사이의 거리와 중점'],
      blocks: [
        { kind: 'p', s: [
          ['Of all the paths between two points A and B, segment AB is the shortest.', '두 점 A, B를 잇는 여러 선 중에서 가장 짧은 것은 선분 AB이다.'],
          ['Its length is the **distance** between A and B, and we write it as $AB$.', '선분 AB의 길이를 두 점 A, B 사이의 **거리**라 하고, $AB$로 나타낸다.'],
          ['The **midpoint** M of $\\overline{AB}$ is the point that cuts it into two equal parts, so $AM = MB = \\frac{1}{2}AB$.', '$\\overline{AB}$ 위의 점 M이 $\\overline{AB}$를 이등분할 때 점 M을 $\\overline{AB}$의 **중점**이라 하고, $AM = MB = \\frac{1}{2}AB$이다.'],
        ] },
        { kind: 'why', s: [
          ['Stretch a string between two pins and pull it tight: it becomes straight.', '두 핀 사이에 실을 걸고 팽팽하게 당기면 실이 곧게 펴진다.'],
          ['Any bend would need more string, so the straight segment is the shortest way.', '조금이라도 굽으면 실이 더 필요하므로 곧은 선분이 가장 짧은 길이다.'],
          ['That is why we call the length of the segment, not of a curved path, the distance.', '그래서 굽은 길이 아니라 선분의 길이를 두 점 사이의 거리라고 한다.'],
        ] },
        { kind: 'example', q: ['M is the midpoint of $\\overline{AB}$ and N is the midpoint of $\\overline{AM}$; if $AB = 20$ cm, how long is $\\overline{NB}$?', '점 M이 $\\overline{AB}$의 중점이고 점 N이 $\\overline{AM}$의 중점일 때, $AB = 20$ cm이면 $\\overline{NB}$의 길이는 몇 cm일까?'], steps: [
          ['M halves $\\overline{AB}$, so $AM = MB = \\frac{1}{2} × 20 = 10$ cm.', '점 M이 $\\overline{AB}$를 이등분하므로 $AM = MB = \\frac{1}{2} × 20 = 10$ cm이다.'],
          ['N halves $\\overline{AM}$, so $NM = \\frac{1}{2} × 10 = 5$ cm.', '점 N이 $\\overline{AM}$을 이등분하므로 $NM = \\frac{1}{2} × 10 = 5$ cm이다.'],
          ['So $NB = NM + MB = 5 + 10 = 15$ cm.', '따라서 $NB = NM + MB = 5 + 10 = 15$ cm이다.'],
        ] },
      ],
    },
    {
      title: ['Angles and vertical angles', '각과 맞꼭지각'],
      blocks: [
        { kind: 'p', s: [
          ['Two rays OA and OB with the same starting point O make an **angle**, written $∠AOB$, and its size is how far ray OA turns about O to reach ray OB.', '한 점 O에서 시작하는 두 반직선 OA, OB로 이루어진 도형을 **각**이라 하고 $∠AOB$로 나타내며, 그 크기는 반직선 OA가 점 O를 중심으로 반직선 OB까지 회전한 양이다.'],
        ] },
        { kind: 'list', s: [
          ['A **straight angle** is $180°$: its two rays point in opposite directions and make a straight line.', '**평각**은 크기가 $180°$인 각으로, 두 반직선이 서로 반대 방향이어서 한 직선을 이룬다.'],
          ['A **right angle** is half of a straight angle, $90°$.', '**직각**은 평각의 절반인 $90°$인 각이다.'],
          ['An **acute angle** is between $0°$ and $90°$, and an **obtuse angle** is between $90°$ and $180°$.', '**예각**은 $0°$보다 크고 $90°$보다 작은 각이고, **둔각**은 $90°$보다 크고 $180°$보다 작은 각이다.'],
        ] },
        { kind: 'p', s: [
          ['When two lines cross, they make four angles, and two angles that face each other across the crossing point are **vertical angles**.', '두 직선이 한 점에서 만나면 네 개의 각이 생기는데, 이 중 서로 마주 보는 두 각을 **맞꼭지각**이라고 한다.'],
        ] },
        { kind: 'figure', w: 240, h: 160, caption: ['$∠a$ and $∠c$ are vertical angles, and so are $∠b$ and $∠d$.', '$∠a$와 $∠c$는 맞꼭지각이고, $∠b$와 $∠d$도 맞꼭지각이다.'], svg: `
          <line class="ln" x1="26" y1="114.2" x2="214" y2="45.8"/>
          <line class="ln" x1="82.5" y1="15" x2="157.5" y2="145"/>
          <path class="acc none" d="M114,69.6 A12,12 0 0,0 108.72,84.1"/>
          <path class="acc none" d="M126,90.39 A12,12 0 0,0 131.28,75.9"/>
          <path class="ln none" d="M129.4,76.58 A10,10 0 0,0 115,71.34"/>
          <text class="it" x="97" y="77" text-anchor="middle">a</text>
          <text class="it" x="128" y="61" text-anchor="middle">b</text>
          <text class="it" x="143" y="92" text-anchor="middle">c</text>
          <text class="it" x="112" y="107" text-anchor="middle">d</text>` },
        { kind: 'why', s: [
          ['Why are vertical angles always equal?', '맞꼭지각의 크기는 왜 항상 같을까?'],
          ['$∠a$ and $∠b$ together make a straight angle, so $∠a + ∠b = 180°$.', '$∠a$와 $∠b$를 합하면 평각이므로 $∠a + ∠b = 180°$이다.'],
          ['$∠b$ and $∠c$ also make a straight angle, so $∠b + ∠c = 180°$.', '$∠b$와 $∠c$를 합해도 평각이므로 $∠b + ∠c = 180°$이다.'],
          ['Both sums are $180°$ and share the same $∠b$, so $∠a = ∠c$, and in the same way $∠b = ∠d$.', '두 합이 모두 $180°$이고 같은 $∠b$가 들어 있으므로 $∠a = ∠c$이고, 같은 방법으로 $∠b = ∠d$이다.'],
        ] },
        { kind: 'example', q: ['Two lines cross; one angle is $3x°$ and the angle facing it is $(x + 40)°$; find $x$.', '두 직선이 만나서 생긴 각 중 하나가 $3x°$이고 그 맞꼭지각이 $(x + 40)°$일 때, $x$의 값을 구하여라.'], steps: [
          ['Vertical angles are equal, so $3x = x + 40$.', '맞꼭지각의 크기는 같으므로 $3x = x + 40$이다.'],
          ['Then $2x = 40$ and $x = 20$, so both angles are $60°$.', '$2x = 40$이므로 $x = 20$이고, 두 각의 크기는 모두 $60°$이다.'],
        ] },
      ],
    },
    {
      title: ['Perpendicular lines', '수직과 수선'],
      blocks: [
        { kind: 'p', s: [
          ['Two lines AB and CD that meet at a right angle are **perpendicular**, and we write $AB ⊥ CD$.', '두 직선 AB, CD가 직각으로 만날 때 두 직선은 서로 **수직**이라 하고, 기호로 $AB ⊥ CD$와 같이 나타낸다.'],
          ['Then each line is a **perpendicular line** to the other.', '이때 한 직선을 다른 직선의 **수선**이라고 한다.'],
          ['The line through the midpoint of $\\overline{AB}$ and perpendicular to it is the **perpendicular bisector** of $\\overline{AB}$.', '$\\overline{AB}$의 중점을 지나고 $\\overline{AB}$에 수직인 직선을 $\\overline{AB}$의 **수직이등분선**이라고 한다.'],
          ['The perpendicular line from a point P to a line $l$ meets $l$ at H, the **foot of the perpendicular**, and $PH$ is the distance between P and $l$.', '점 P에서 직선 $l$에 그은 수선이 $l$과 만나는 점 H를 **수선의 발**이라 하고, $PH$를 점 P와 직선 $l$ 사이의 거리라고 한다.'],
        ] },
        { kind: 'figure', w: 240, h: 150, caption: ['Folding along $l$ sends P to P′, and the straight path from P to P′ is shorter than the bent one through A.', '$l$을 따라 접으면 P가 P′으로 가고, P에서 P′까지의 곧은 길은 A를 지나는 꺾인 길보다 짧다.'], svg: `
          <line class="ln" x1="15" y1="75" x2="225" y2="75"/>
          <text class="it" x="222" y="68" text-anchor="end">l</text>
          <line class="acc" x1="90" y1="30" x2="90" y2="75"/>
          <line class="acc dash" x1="90" y1="75" x2="90" y2="120"/>
          <line class="ln" x1="90" y1="30" x2="170" y2="75"/>
          <line class="ln dash" x1="170" y1="75" x2="90" y2="120"/>
          <polyline class="ln none" points="90,65 100,65 100,75"/>
          <circle class="dot" cx="90" cy="30" r="3"/><text class="lbl" x="90" y="22" text-anchor="middle">P</text>
          <circle class="dot" cx="90" cy="75" r="3"/><text class="lbl" x="82" y="90" text-anchor="end">H</text>
          <circle class="dot" cx="90" cy="120" r="3"/><text class="lbl" x="90" y="138" text-anchor="middle">P′</text>
          <circle class="dot" cx="170" cy="75" r="3"/><text class="lbl" x="172" y="92" text-anchor="middle">A</text>` },
        { kind: 'why', s: [
          ['Why is $\\overline{PH}$ the shortest segment from P to $l$?', '왜 $\\overline{PH}$가 점 P에서 직선 $l$까지 가장 짧은 선분일까?'],
          ['Fold the page along $l$ and call the point where P lands P′; then $PH = P′H$, and $PA = P′A$ for any other point A on $l$.', '직선 $l$을 따라 종이를 접어 점 P가 닿는 점을 P′이라 하면, $PH = P′H$이고 $l$ 위의 다른 점 A에 대하여 $PA = P′A$이다.'],
          ['The fold puts $∠PHA = 90°$ onto $∠P′HA$, so the two make $180°$ and P, H, P′ lie on one straight line.', '접으면 $∠PHA = 90°$가 $∠P′HA$와 겹치므로 두 각의 합이 $180°$가 되어 세 점 P, H, P′은 한 직선 위에 있다.'],
          ['So the path through H is the straight segment $\\overline{PP′}$, while the path through A bends and is longer.', '그래서 H를 지나는 길은 곧은 선분 $\\overline{PP′}$이고, A를 지나는 길은 꺾이므로 더 길다.'],
          ['The two paths are $2PH$ and $2PA$ long, so $PH$ is shorter than $PA$.', '두 길의 길이는 각각 $2PH$, $2PA$이므로 $PH$가 $PA$보다 짧다.'],
        ] },
        { kind: 'check', q: ['In a rectangle ABCD with $AB = 6$ cm and $BC = 8$ cm, what is the distance between the point A and the line BC?', '$AB = 6$ cm, $BC = 8$ cm인 직사각형 ABCD에서 점 A와 직선 BC 사이의 거리는 몇 cm일까?'], a: [
          ['$\\overline{AB} ⊥ \\overline{BC}$, so B is the foot of the perpendicular from A, and the distance is $AB = 6$ cm.', '$\\overline{AB} ⊥ \\overline{BC}$이므로 점 A에서 직선 BC에 내린 수선의 발은 점 B이고, 거리는 $AB = 6$ cm이다.'],
        ] },
      ],
    },
    {
      title: ['How points, lines and planes can sit', '점, 직선, 평면의 위치 관계'],
      blocks: [
        { kind: 'p', s: [
          ['A point is either on a line or not on it, and the same is true for a point and a plane.', '점은 직선 위에 있거나 있지 않으며, 점과 평면 사이도 마찬가지이다.'],
          ['In a plane, two lines meet at one point, are **parallel**, or are the same line; parallel lines never meet, and we write $l ∥ m$.', '한 평면 위에서 두 직선은 한 점에서 만나거나, **평행**하거나, 일치하며, 평행한 두 직선은 만나지 않고 기호로 $l ∥ m$과 같이 나타낸다.'],
          ['In space there is one more case: two lines that neither meet nor are parallel are in a **skew** position.', '공간에서는 한 가지 경우가 더 있어서, 만나지도 않고 평행하지도 않은 두 직선은 **꼬인 위치**에 있다고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Lay one pencil flat on a desk and hold another above it, pointing a different way.', '연필 하나를 책상 위에 놓고, 다른 연필을 그 위에서 다른 방향을 향하도록 들어 보자.'],
          ['They point different ways, so they are not parallel, but one is above the other, so they never meet.', '두 연필은 방향이 달라 평행하지 않지만, 하나가 다른 하나의 위에 있어서 만나지 않는다.'],
          ['No flat plane holds both of them, which is why this cannot happen inside one plane.', '두 연필을 모두 담는 평면은 없으므로, 한 평면 위에서는 이런 일이 생기지 않는다.'],
        ] },
        { kind: 'list', s: [
          ['A line and a plane: the line meets the plane at one point, is parallel to it, or lies in it.', '직선과 평면: 직선이 평면과 한 점에서 만나거나, 평행하거나, 평면에 포함된다.'],
          ['Two planes: they meet in a line of intersection, are parallel, or are the same plane.', '두 평면: 한 직선(교선)에서 만나거나, 평행하거나, 일치한다.'],
        ] },
        { kind: 'check', q: ['A box (a cuboid) has $12$ edges; how many of them are skew to one chosen edge?', '직육면체의 모서리 $12$개 중에서 한 모서리와 꼬인 위치에 있는 모서리는 몇 개일까?'], a: [
          ['Of the other $11$ edges, $4$ meet the chosen edge, two at each end, and $3$ are parallel to it.', '나머지 $11$개의 모서리 중 $4$개는 양 끝에서 두 개씩 그 모서리와 만나고, $3$개는 평행하다.'],
          ['The remaining $11 - 4 - 3 = 4$ edges are skew to it.', '남은 $11 - 4 - 3 = 4$개의 모서리가 꼬인 위치에 있다.'],
        ] },
      ],
    },
    {
      title: ['Parallel lines and the angles they make', '평행선과 동위각, 엇각'],
      blocks: [
        { kind: 'p', s: [
          ['When a line $n$ crosses two lines $l$ and $m$, it makes eight angles.', '두 직선 $l$, $m$이 다른 한 직선 $n$과 만나면 여덟 개의 각이 생긴다.'],
          ['Two angles in the same position at the two crossings, like $∠a$ and $∠e$ below, are **corresponding angles**.', '아래 그림의 $∠a$와 $∠e$처럼 두 교점에서 같은 위치에 있는 두 각을 **동위각**이라고 한다.'],
          ['Two angles between $l$ and $m$ on opposite sides of $n$, like $∠c$ and $∠e$, are **alternate angles**.', '$∠c$와 $∠e$처럼 $l$과 $m$ 사이에서 $n$의 서로 반대쪽에 있는 두 각을 **엇각**이라고 한다.'],
        ] },
        { kind: 'figure', w: 240, h: 160, caption: ['When $l ∥ m$, the corresponding angles $∠a$ and $∠e$ are equal, and $∠c = ∠a$ as vertical angles.', '$l ∥ m$이면 동위각인 $∠a$와 $∠e$의 크기가 같고, 맞꼭지각이므로 $∠c = ∠a$이다.'], svg: `
          <line class="ln" x1="15" y1="50" x2="225" y2="50"/>
          <line class="ln" x1="15" y1="110" x2="225" y2="110"/>
          <line class="ln" x1="147.5" y1="15" x2="82.5" y2="145"/>
          <polyline class="ln none" points="40,46 46,50 40,54"/>
          <polyline class="ln none" points="40,106 46,110 40,114"/>
          <text class="it" x="222" y="44" text-anchor="end">l</text>
          <text class="it" x="222" y="104" text-anchor="end">m</text>
          <text class="it" x="153" y="24">n</text>
          <path class="acc none" d="M134.03,41.95 A9,9 0 0,0 121,50"/>
          <path class="ln none" d="M125.98,58.05 A9,9 0 0,0 139,50"/>
          <path class="acc none" d="M104.03,101.95 A9,9 0 0,0 91,110"/>
          <text class="it" x="121" y="40" text-anchor="middle">a</text>
          <text class="it" x="139" y="68" text-anchor="middle">c</text>
          <text class="it" x="91" y="100" text-anchor="middle">e</text>` },
        { kind: 'why', s: [
          ['Slide line $l$ along $n$, without turning it, until it lies on top of $m$.', '직선 $l$을 돌리지 않고 $n$을 따라 미끄러지듯 옮겨 $m$에 겹쳐 보자.'],
          ['Because $l ∥ m$, the moved line fits exactly on $m$, so $∠a$ lands on $∠e$ and $∠a = ∠e$.', '$l ∥ m$이므로 옮긴 직선이 $m$과 꼭 겹치고, $∠a$가 $∠e$에 겹치므로 $∠a = ∠e$이다.'],
          ['Since $∠c = ∠a$ as vertical angles, the alternate angles are equal too: $∠c = ∠e$.', '맞꼭지각이므로 $∠c = ∠a$이고, 따라서 엇각인 $∠c$와 $∠e$의 크기도 같다.'],
          ['It also works backwards: if $∠a = ∠e$, sliding $l$ along $n$ puts it exactly on $m$, so $m$ is $l$ moved without turning, and the two never meet.', '거꾸로 $∠a = ∠e$이면 $l$을 $n$을 따라 옮길 때 $m$에 꼭 겹치므로, $m$은 $l$을 돌리지 않고 옮긴 직선이고 두 직선은 만나지 않는다.'],
        ] },
        { kind: 'list', s: [
          ['If two parallel lines are cut by another line, corresponding angles are equal and alternate angles are equal.', '평행한 두 직선이 다른 한 직선과 만날 때, 동위각의 크기는 서로 같고 엇각의 크기도 서로 같다.'],
          ['If corresponding angles or alternate angles are equal, the two lines are parallel.', '두 직선이 다른 한 직선과 만날 때 동위각 또는 엇각의 크기가 같으면 두 직선은 평행하다.'],
        ] },
        { kind: 'example', q: ['In the figure, $l ∥ m$ and $∠a = 115°$; find $∠e$, $∠c$ and the angle next to $∠a$ on line $l$.', '그림에서 $l ∥ m$이고 $∠a = 115°$일 때, $∠e$, $∠c$와 직선 $l$ 위에서 $∠a$의 이웃한 각의 크기를 구하여라.'], steps: [
          ['$∠e = ∠a = 115°$, because they are corresponding angles and $l ∥ m$.', '$l ∥ m$이고 $∠e$와 $∠a$는 동위각이므로 $∠e = ∠a = 115°$이다.'],
          ['$∠c = ∠a = 115°$, because they are vertical angles.', '$∠c$와 $∠a$는 맞꼭지각이므로 $∠c = ∠a = 115°$이다.'],
          ['The angle next to $∠a$ makes a straight angle with it, so it is $180° - 115° = 65°$.', '$∠a$의 이웃한 각은 $∠a$와 합하여 평각을 이루므로 $180° - 115° = 65°$이다.'],
        ] },
        { kind: 'check', q: ['Two lines $l$ and $m$ are cut by a line $n$, and a pair of alternate angles are $72°$ and $73°$; are $l$ and $m$ parallel?', '두 직선 $l$, $m$이 직선 $n$과 만나서 생긴 엇각의 크기가 $72°$와 $73°$일 때, $l$과 $m$은 평행할까?'], a: [
          ['No: parallel lines would make equal alternate angles, so $l$ and $m$ must meet somewhere, even if far away.', '아니다. 평행하다면 엇각의 크기가 같아야 하므로, $l$과 $m$은 멀리 떨어진 곳에서라도 반드시 만난다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['intersection point', '교점'],
    ['line of intersection', '교선'],
    ['line', '직선'],
    ['ray', '반직선'],
    ['segment', '선분'],
    ['distance', '두 점 사이의 거리'],
    ['midpoint', '중점'],
    ['angle', '각'],
    ['straight angle', '평각'],
    ['right angle', '직각'],
    ['acute angle', '예각'],
    ['obtuse angle', '둔각'],
    ['vertical angles', '맞꼭지각'],
    ['perpendicular', '수직'],
    ['perpendicular line', '수선'],
    ['perpendicular bisector', '수직이등분선'],
    ['foot of the perpendicular', '수선의 발'],
    ['parallel', '평행'],
    ['skew', '꼬인 위치'],
    ['corresponding angles', '동위각'],
    ['alternate angles', '엇각'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 7: Angles, Triangles, and Prisms', url: 'https://im.kendallhunt.com/MS/students/2/7/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 1: Rigid Transformations and Congruence', url: 'https://im.kendallhunt.com/MS/students/3/1/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 9.3 Use Properties of Angles, Triangles, and the Pythagorean Theorem', url: 'https://openstax.org/books/prealgebra-2e/pages/9-3-use-properties-of-angles-triangles-and-the-pythagorean-theorem', licence: 'CC BY-NC-SA 4.0' },
  ],
};
