import type { Chapter } from '../types';

// Written for Math Note. Adapted from IM 9–12 Math, Geometry, Unit 4 (similar right triangles share their ratios, half a
// square and half an equilateral triangle, sine of one angle is the cosine of the other, a table of ratios).
export const chapter: Chapter = {
  id: 'trig-ratios',
  bigIdea: [
    'In a right triangle, the ratio of two sides depends only on the angle, so one measured angle lets you find lengths you cannot reach.',
    '직각삼각형에서 두 변의 길이의 비는 각의 크기에만 달려 있으므로, 각 하나만 재면 직접 잴 수 없는 길이도 구할 수 있다.',
  ],
  sections: [
    {
      title: ['Sine, cosine and tangent', '삼각비의 뜻'],
      blocks: [
        { kind: 'p', s: [
          ['From a point $20$ m away from a building, you see its top $35°$ above the ground; how tall is the building?', '건물에서 $20$ m 떨어진 지점에서 건물 꼭대기가 지면에서 $35°$ 위로 보인다면, 건물의 높이는 얼마일까?'],
          ['The angle between the ground and your line of sight up to the top is called the **angle of elevation**.', '지면과 꼭대기를 올려다보는 시선이 이루는 각을 **올려본각**이라고 한다.'],
          ['The ground, the wall and the line of sight make a right triangle $ABC$ with $∠C = 90°$, as in the figure.', '그림과 같이 지면, 건물의 벽, 시선은 $∠C = 90°$인 직각삼각형 $ABC$를 이룬다.'],
        ] },
        { kind: 'figure', w: 320, h: 200, caption: ['The building seen from $A$: the small triangle $AB′C′$ has the same angles as $△ABC$.', '점 $A$에서 본 건물: 작은 삼각형 $AB′C′$의 세 각의 크기는 $△ABC$와 같다.'], svg: `
          <rect class="soft none" x="230" y="30" width="60" height="140"/>
          <line class="ln" x1="12" y1="170" x2="308" y2="170"/>
          <polygon class="ln acc none" points="30,170 230,170 230,30"/>
          <line class="ln dash" x1="130" y1="170" x2="130" y2="100"/>
          <path class="ln none" d="M220 170 L220 160 L230 160"/>
          <path class="ln none" d="M120 170 L120 160 L130 160"/>
          <path class="ln none" d="M64 170 A34 34 0 0 0 57.9 150.5"/>
          <circle class="dot" cx="30" cy="170" r="3"/>
          <text class="lbl" x="22" y="166" text-anchor="end">A</text>
          <text class="lbl" x="224" y="26" text-anchor="end">B</text>
          <text class="lbl" x="236" y="186">C</text>
          <text class="lbl" x="125" y="93" text-anchor="end">B′</text>
          <text class="lbl" x="130" y="186" text-anchor="middle">C′</text>
          <text class="sm" x="70" y="162">35°</text>
          <text class="sm" x="175" y="58" text-anchor="middle" transform="rotate(-35 175 58)">hypotenuse</text>
          <text class="sm" x="224" y="120" text-anchor="end">opposite</text>
          <text class="sm" x="185" y="188" text-anchor="middle">adjacent, 20 m</text>` },
        { kind: 'p', s: [
          ['Seen from $∠A$, the side $AB$ across from the right angle is the **hypotenuse**, $BC$ is the side opposite $∠A$ (the height), and $AC$ is the side adjacent to $∠A$ (the base).', '$∠A$를 기준으로 할 때, 직각과 마주 보는 변 $AB$는 **빗변**, $BC$는 $∠A$와 마주 보는 변(높이), $AC$는 $∠A$를 낀 변(밑변)이다.'],
          ['The three ratios below are the **sine**, **cosine** and **tangent** of $∠A$, and together they are called its **trigonometric ratios**.', '아래의 세 비를 각각 $∠A$의 **사인**, **코사인**, **탄젠트**라 하고, 이들을 통틀어 $∠A$의 **삼각비**라고 한다.'],
        ] },
        { kind: 'math', lines: [
          'sin A = \\frac{BC}{AB} = \\frac{\\text{opposite}}{\\text{hypotenuse}}',
          'cos A = \\frac{AC}{AB} = \\frac{\\text{adjacent}}{\\text{hypotenuse}}',
          'tan A = \\frac{BC}{AC} = \\frac{\\text{opposite}}{\\text{adjacent}}',
        ] },
        { kind: 'why', s: [
          ['Why is $sin A$ a property of the angle, not of one particular triangle?', '$sin A$가 어느 한 삼각형이 아니라 각의 성질인 이유는 무엇일까?'],
          ['Two right triangles with the same acute angle $A$ also share the right angle, so they are similar by AA (Chapter 18).', '예각 $A$의 크기가 같은 두 직각삼각형은 직각도 같으므로 AA 닮음이다(18단원).'],
          ['Similar triangles keep the ratios of their sides, so $\\frac{BC}{AB} = \\frac{B′C′}{AB′}$ in the figure.', '닮은 삼각형은 변의 길이의 비가 같으므로 그림에서 $\\frac{BC}{AB} = \\frac{B′C′}{AB′}$이다.'],
          ['So every right triangle with a $35°$ angle gives the same three ratios, however big or small it is.', '그래서 $35°$인 각을 가진 직각삼각형은 크기에 관계없이 모두 같은 세 비를 가진다.'],
        ] },
        { kind: 'example', q: ['A right triangle $ABC$ has $∠C = 90°$, $BC = 3$, $AC = 4$ and $AB = 5$; find the trigonometric ratios of $∠A$ and $∠B$.', '$∠C = 90°$, $BC = 3$, $AC = 4$, $AB = 5$인 직각삼각형 $ABC$에서 $∠A$와 $∠B$의 삼각비를 구하여라.'], steps: [
          ['$sin A = \\frac{3}{5}$, $cos A = \\frac{4}{5}$ and $tan A = \\frac{3}{4}$.', '$sin A = \\frac{3}{5}$, $cos A = \\frac{4}{5}$, $tan A = \\frac{3}{4}$이다.'],
          ['For $∠B$ the opposite and adjacent sides swap: $sin B = \\frac{4}{5}$, $cos B = \\frac{3}{5}$ and $tan B = \\frac{4}{3}$.', '$∠B$에서는 마주 보는 변과 낀 변이 서로 바뀌어 $sin B = \\frac{4}{5}$, $cos B = \\frac{3}{5}$, $tan B = \\frac{4}{3}$이다.'],
        ] },
        { kind: 'check', q: ['A right triangle $ABC$ has $∠C = 90°$, $AC = 12$ and $AB = 13$; find $tan A$.', '$∠C = 90°$, $AC = 12$, $AB = 13$인 직각삼각형 $ABC$에서 $tan A$의 값을 구하여라.'], a: [
          ['$BC = \\sqrt{13^2 - 12^2} = \\sqrt{25} = 5$, so $tan A = \\frac{5}{12}$.', '$BC = \\sqrt{13^2 - 12^2} = \\sqrt{25} = 5$이므로 $tan A = \\frac{5}{12}$이다.'],
        ] },
      ],
    },
    {
      title: ['From one ratio to the others', '한 삼각비로 다른 삼각비 구하기'],
      blocks: [
        { kind: 'p', s: [
          ['If you know one trigonometric ratio of an acute angle, draw a right triangle with that ratio and find its third side by the Pythagorean theorem.', '예각의 삼각비 하나를 알면, 그 비를 가지는 직각삼각형을 그리고 피타고라스 정리로 나머지 한 변의 길이를 구한다.'],
        ] },
        { kind: 'why', s: [
          ['Why may we choose the size of the triangle freely?', '왜 삼각형의 크기를 마음대로 정해도 될까?'],
          ['The ratios depend only on the angle, so every triangle we could draw gives the same answers.', '삼각비는 각의 크기에만 달려 있으므로 어떤 크기의 삼각형을 그려도 같은 답이 나온다.'],
          ['So we pick the simplest one, whose sides are the numbers in the given ratio.', '그래서 주어진 비의 수를 그대로 변의 길이로 하는 가장 간단한 삼각형을 고른다.'],
        ] },
        { kind: 'example', q: ['If $sin A = \\frac{2}{3}$ for an acute angle $A$, find $cos A$ and $tan A$.', '$∠A$가 예각이고 $sin A = \\frac{2}{3}$일 때, $cos A$와 $tan A$의 값을 구하여라.'], steps: [
          ['Draw a right triangle $ABC$ with $∠C = 90°$, $BC = 2$ and $AB = 3$.', '$∠C = 90°$, $BC = 2$, $AB = 3$인 직각삼각형 $ABC$를 그린다.'],
          ['Then $AC = \\sqrt{3^2 - 2^2} = \\sqrt{5}$.', '그러면 $AC = \\sqrt{3^2 - 2^2} = \\sqrt{5}$이다.'],
          ['So $cos A = \\frac{\\sqrt{5}}{3}$ and $tan A = \\frac{2}{\\sqrt{5}} = \\frac{2\\sqrt{5}}{5}$.', '따라서 $cos A = \\frac{\\sqrt{5}}{3}$이고 $tan A = \\frac{2}{\\sqrt{5}} = \\frac{2\\sqrt{5}}{5}$이다.'],
        ] },
        { kind: 'check', q: ['If $tan A = 2$ for an acute angle $A$, find $sin A$ and $cos A$.', '$∠A$가 예각이고 $tan A = 2$일 때, $sin A$와 $cos A$의 값을 구하여라.'], a: [
          ['Take $BC = 2$ and $AC = 1$; then $AB = \\sqrt{2^2 + 1^2} = \\sqrt{5}$.', '$BC = 2$, $AC = 1$로 놓으면 $AB = \\sqrt{2^2 + 1^2} = \\sqrt{5}$이다.'],
          ['So $sin A = \\frac{2}{\\sqrt{5}} = \\frac{2\\sqrt{5}}{5}$ and $cos A = \\frac{1}{\\sqrt{5}} = \\frac{\\sqrt{5}}{5}$.', '따라서 $sin A = \\frac{2}{\\sqrt{5}} = \\frac{2\\sqrt{5}}{5}$, $cos A = \\frac{1}{\\sqrt{5}} = \\frac{\\sqrt{5}}{5}$이다.'],
        ] },
      ],
    },
    {
      title: ['The ratios of $30°$, $45°$ and $60°$', '$30°$, $45°$, $60°$의 삼각비의 값'],
      blocks: [
        { kind: 'p', s: [
          ['Two familiar shapes give exact ratios for $30°$, $45°$ and $60°$.', '익숙한 두 도형에서 $30°$, $45°$, $60°$의 정확한 삼각비의 값을 얻을 수 있다.'],
        ] },
        { kind: 'figure', w: 320, h: 170, caption: ['Half of a square with side $1$, and half of an equilateral triangle with side $2$.', '한 변의 길이가 $1$인 정사각형의 절반과, 한 변의 길이가 $2$인 정삼각형의 절반이다.'], svg: `
          <line class="soft dash" x1="30" y1="40" x2="130" y2="40"/>
          <line class="soft dash" x1="130" y1="40" x2="130" y2="140"/>
          <polygon class="ln acc none" points="30,140 130,140 30,40"/>
          <path class="ln none" d="M30 130 L40 130 L40 140"/>
          <text class="lbl" x="80" y="157" text-anchor="middle">1</text>
          <text class="lbl" x="22" y="95" text-anchor="end">1</text>
          <text class="lbl" x="84" y="88">√2</text>
          <text class="sm" x="106" y="134" text-anchor="end">45°</text>
          <text class="sm" x="34" y="78">45°</text>
          <line class="soft dash" x1="240" y1="36.1" x2="180" y2="140"/>
          <line class="soft dash" x1="180" y1="140" x2="240" y2="140"/>
          <polygon class="ln acc none" points="240,140 300,140 240,36.1"/>
          <path class="ln none" d="M240 130 L250 130 L250 140"/>
          <text class="lbl" x="270" y="157" text-anchor="middle">1</text>
          <text class="lbl" x="281" y="85">2</text>
          <text class="lbl" x="234" y="94" text-anchor="end">√3</text>
          <text class="sm" x="286" y="135" text-anchor="end">60°</text>
          <text class="sm" x="243" y="88">30°</text>` },
        { kind: 'why', s: [
          ['Cut a square with side $1$ along a diagonal: you get a right triangle with two $45°$ angles and two sides of length $1$.', '한 변의 길이가 $1$인 정사각형을 대각선으로 자르면, 두 각이 $45°$이고 직각을 낀 두 변의 길이가 $1$인 직각삼각형이 생긴다.'],
          ['By the Pythagorean theorem its hypotenuse is $\\sqrt{1^2 + 1^2} = \\sqrt{2}$.', '피타고라스 정리에 의해 빗변의 길이는 $\\sqrt{1^2 + 1^2} = \\sqrt{2}$이다.'],
          ['Cut an equilateral triangle with side $2$ along its height, which halves the base: each half has angles $30°$, $60°$, $90°$, hypotenuse $2$ and shortest side $1$.', '한 변의 길이가 $2$인 정삼각형을 밑변을 이등분하는 높이를 따라 자르면, 각 절반은 세 각이 $30°$, $60°$, $90°$이고 빗변의 길이가 $2$, 가장 짧은 변의 길이가 $1$이다.'],
          ['Its height is $\\sqrt{2^2 - 1^2} = \\sqrt{3}$, and reading off the sides, with denominators rationalized, gives every value below.', '높이는 $\\sqrt{2^2 - 1^2} = \\sqrt{3}$이고, 변의 길이를 읽어 분모를 유리화하면 아래의 값을 모두 얻는다.'],
        ] },
        { kind: 'math', lines: [
          'sin 30° = \\frac{1}{2},  sin 45° = \\frac{\\sqrt{2}}{2},  sin 60° = \\frac{\\sqrt{3}}{2}',
          'cos 30° = \\frac{\\sqrt{3}}{2},  cos 45° = \\frac{\\sqrt{2}}{2},  cos 60° = \\frac{1}{2}',
          'tan 30° = \\frac{\\sqrt{3}}{3},  tan 45° = 1,  tan 60° = \\sqrt{3}',
        ] },
        { kind: 'p', s: [
          ['Notice that $sin 30° = cos 60°$: in the half triangle, the side opposite $30°$ is the side adjacent to $60°$.', '반쪽 삼각형에서 $30°$와 마주 보는 변이 바로 $60°$를 낀 변이므로 $sin 30° = cos 60°$이다.'],
        ] },
        { kind: 'example', q: ['A right triangle has hypotenuse $8$ and an angle of $30°$; find the other two sides.', '빗변의 길이가 $8$이고 한 예각의 크기가 $30°$인 직각삼각형에서 나머지 두 변의 길이를 구하여라.'], steps: [
          ['The side opposite $30°$ is $8 × sin 30° = 8 × \\frac{1}{2} = 4$.', '$30°$와 마주 보는 변의 길이는 $8 × sin 30° = 8 × \\frac{1}{2} = 4$이다.'],
          ['The side adjacent to $30°$ is $8 × cos 30° = 8 × \\frac{\\sqrt{3}}{2} = 4\\sqrt{3}$.', '$30°$를 낀 변의 길이는 $8 × cos 30° = 8 × \\frac{\\sqrt{3}}{2} = 4\\sqrt{3}$이다.'],
        ] },
        { kind: 'check', q: ['Find $sin 60° × tan 30° + cos 45° × sin 45°$.', '$sin 60° × tan 30° + cos 45° × sin 45°$의 값을 구하여라.'], a: [
          ['$\\frac{\\sqrt{3}}{2} × \\frac{\\sqrt{3}}{3} + \\frac{\\sqrt{2}}{2} × \\frac{\\sqrt{2}}{2} = \\frac{1}{2} + \\frac{1}{2} = 1$.', '$\\frac{\\sqrt{3}}{2} × \\frac{\\sqrt{3}}{3} + \\frac{\\sqrt{2}}{2} × \\frac{\\sqrt{2}}{2} = \\frac{1}{2} + \\frac{1}{2} = 1$.'],
        ] },
      ],
    },
    {
      title: ['Ratios on a circle of radius $1$', '사분원을 이용한 삼각비의 값'],
      blocks: [
        { kind: 'p', s: [
          ['Draw a quarter circle with centre $O$ and radius $1$, and take a point $P$ on it with $∠POA = x$, as in the figure.', '그림과 같이 중심이 $O$이고 반지름의 길이가 $1$인 사분원 위에 $∠POA = x$가 되도록 점 $P$를 잡자.'],
          ['Let $H$ be the foot of the perpendicular from $P$ to $\\overline{OA}$, and let $T$ be the point where the line $OP$ meets the line through $A$ perpendicular to $\\overline{OA}$.', '점 $P$에서 $\\overline{OA}$에 내린 수선의 발을 $H$, 점 $A$를 지나고 $\\overline{OA}$에 수직인 직선이 직선 $OP$와 만나는 점을 $T$라고 하자.'],
        ] },
        { kind: 'figure', w: 260, h: 248, caption: ['With radius $1$, the lengths $PH$, $OH$ and $AT$ are exactly $sin x$, $cos x$ and $tan x$.', '반지름의 길이가 $1$이면 길이 $PH$, $OH$, $AT$가 바로 $sin x$, $cos x$, $tan x$이다.'], svg: `
          <line class="ln" x1="20" y1="220" x2="246" y2="220"/>
          <line class="ln" x1="30" y1="232" x2="30" y2="26"/>
          <line class="soft" x1="210" y1="232" x2="210" y2="26"/>
          <path class="ln none" d="M210 220 A180 180 0 0 0 30 40"/>
          <line class="ln" x1="30" y1="220" x2="210" y2="69"/>
          <line class="ln acc" x1="30" y1="220" x2="167.9" y2="220"/>
          <line class="ln acc" x1="167.9" y1="104.3" x2="167.9" y2="220"/>
          <line class="ln acc" x1="210" y1="69" x2="210" y2="220"/>
          <path class="ln none" d="M157.9 220 L157.9 210 L167.9 210"/>
          <path class="ln none" d="M200 220 L200 210 L210 210"/>
          <path class="ln none" d="M60 220 A30 30 0 0 0 53 200.7"/>
          <circle class="dot" cx="167.9" cy="104.3" r="3"/>
          <circle class="dot" cx="210" cy="69" r="3"/>
          <text class="lbl" x="24" y="236" text-anchor="end">O</text>
          <text class="lbl" x="168" y="236" text-anchor="middle">H</text>
          <text class="lbl" x="214" y="236">A</text>
          <text class="lbl" x="153" y="106" text-anchor="end">P</text>
          <text class="lbl" x="216" y="66">T</text>
          <text class="it" x="66" y="213">x</text>
          <text class="lbl" x="92" y="156" text-anchor="middle">1</text>
          <text class="sm" x="162" y="170" text-anchor="end">sin x</text>
          <text class="sm" x="99" y="236" text-anchor="middle">cos x</text>
          <text class="sm" x="216" y="148">tan x</text>` },
        { kind: 'why', s: [
          ['In $△POH$ the hypotenuse is $OP = 1$, so $sin x = \\frac{PH}{1} = PH$ and $cos x = \\frac{OH}{1} = OH$.', '$△POH$에서 빗변이 $OP = 1$이므로 $sin x = \\frac{PH}{1} = PH$, $cos x = \\frac{OH}{1} = OH$이다.'],
          ['In $△TOA$ the side adjacent to $x$ is $OA = 1$, so $tan x = \\frac{AT}{1} = AT$.', '$△TOA$에서 $x$를 낀 변이 $OA = 1$이므로 $tan x = \\frac{AT}{1} = AT$이다.'],
          ['So if $O$ is the origin and $A$ is $(1, 0)$, then $P$ is the point $(cos x, sin x)$.', '그래서 $O$가 원점이고 $A$의 좌표가 $(1, 0)$이면 점 $P$의 좌표는 $(cos x, sin x)$이다.'],
        ] },
        { kind: 'p', s: [
          ['Now shrink $x$ toward $0°$: $P$ slides down to $A$, so $PH$ shrinks to $0$, $OH$ grows to $1$ and $AT$ shrinks to $0$.', '이제 $x$를 $0°$에 가깝게 줄이면 점 $P$가 $A$로 내려오므로 $PH$는 $0$, $OH$는 $1$, $AT$는 $0$에 가까워진다.'],
          ['Grow $x$ toward $90°$: $P$ climbs to the top of the arc, so $PH$ grows to $1$ and $OH$ shrinks to $0$.', '$x$를 $90°$에 가깝게 키우면 점 $P$가 호의 맨 위로 올라가므로 $PH$는 $1$, $OH$는 $0$에 가까워진다.'],
        ] },
        { kind: 'math', lines: ['sin 0° = 0,  cos 0° = 1,  tan 0° = 0', 'sin 90° = 1,  cos 90° = 0'] },
        { kind: 'why', s: [
          ['Why does $tan 90°$ have no value?', '왜 $tan 90°$의 값은 정할 수 없을까?'],
          ['As $x$ nears $90°$, the line $OP$ stands almost upright, and $T$ climbs higher and higher.', '$x$가 $90°$에 가까워질수록 직선 $OP$는 거의 수직으로 서고, 점 $T$는 한없이 높이 올라간다.'],
          ['When $x = 90°$, the line $OP$ is parallel to the line through $A$, so they never meet: there is no $T$ and no length $AT$.', '$x = 90°$이면 직선 $OP$가 점 $A$를 지나는 직선과 평행하여 만나지 않으므로, 점 $T$도 길이 $AT$도 없다.'],
        ] },
        { kind: 'p', s: [
          ['As $x$ grows from $0°$ to $90°$, $sin x$ grows from $0$ to $1$, $cos x$ falls from $1$ to $0$, and $tan x$ grows without limit.', '$x$의 크기가 $0°$에서 $90°$까지 커지면 $sin x$의 값은 $0$에서 $1$까지 커지고, $cos x$의 값은 $1$에서 $0$까지 작아지며, $tan x$의 값은 한없이 커진다.'],
        ] },
        { kind: 'check', q: ['Which is larger, $sin 50°$ or $cos 50°$?', '$sin 50°$와 $cos 50°$ 중에서 어느 것이 더 클까?'], a: [
          ['$sin 45° = cos 45°$, and past $45°$ the sine keeps growing while the cosine keeps falling, so $sin 50° > cos 50°$.', '$sin 45° = cos 45°$이고 $45°$를 넘으면 사인의 값은 계속 커지고 코사인의 값은 계속 작아지므로 $sin 50° > cos 50°$이다.'],
        ] },
      ],
    },
    {
      title: ['The table of ratios, and finding lengths', '삼각비의 표와 길이 구하기'],
      blocks: [
        { kind: 'p', s: [
          ['For most angles the ratios are not neat numbers, so they are collected, rounded to four decimal places, in a **table of trigonometric ratios**.', '대부분의 각에 대한 삼각비의 값은 간단한 수가 아니어서, 소수점 아래 넷째 자리까지 반올림한 값을 모아 **삼각비의 표**로 만들어 두었다.'],
          ['Here are three rows of the table, from $35°$ to $37°$.', '다음은 삼각비의 표에서 $35°$부터 $37°$까지의 세 줄이다.'],
        ] },
        { kind: 'math', lines: [
          'sin 35° ≈ 0.5736,  cos 35° ≈ 0.8192,  tan 35° ≈ 0.7002',
          'sin 36° ≈ 0.5878,  cos 36° ≈ 0.8090,  tan 36° ≈ 0.7265',
          'sin 37° ≈ 0.6018,  cos 37° ≈ 0.7986,  tan 37° ≈ 0.7536',
        ] },
        { kind: 'p', s: [
          ['You can also read the table backwards: if $sin x = 0.6018$, then $x = 37°$.', '표를 거꾸로 읽으면 $sin x = 0.6018$일 때 $x = 37°$임을 알 수 있다.'],
        ] },
        { kind: 'why', s: [
          ['Why do one angle and one length fix the building’s height?', '왜 각 하나와 길이 하나로 건물의 높이가 정해질까?'],
          ['In the first figure, $tan 35° = \\frac{BC}{AC}$ holds for every right triangle with a $35°$ angle, so $BC = AC × tan 35°$.', '첫 번째 그림에서 $35°$인 각을 가진 모든 직각삼각형에 대해 $tan 35° = \\frac{BC}{AC}$이므로 $BC = AC × tan 35°$이다.'],
        ] },
        { kind: 'example', q: ['Answer the opening question: with $AC = 20$ m and an angle of elevation of $35°$, how tall is the building?', '$AC = 20$ m이고 올려본각의 크기가 $35°$일 때, 처음 질문의 건물 높이를 구하여라.'], steps: [
          ['$BC = 20 × tan 35° ≈ 20 × 0.7002 = 14.004$', '$BC = 20 × tan 35° ≈ 20 × 0.7002 = 14.004$'],
          ['The building is about $14.0$ m tall.', '건물의 높이는 약 $14.0$ m이다.'],
        ] },
        { kind: 'check', q: ['A $10$ m ladder leans on a wall at $37°$ to the ground; how high up the wall does it reach?', '길이가 $10$ m인 사다리가 지면과 $37°$를 이루며 벽에 기대어 있을 때, 사다리는 벽의 몇 m 높이까지 닿을까?'], a: [
          ['The ladder is the hypotenuse, so the height is $10 × sin 37° ≈ 10 × 0.6018 = 6.018$, about $6.0$ m.', '사다리가 빗변이므로 높이는 $10 × sin 37° ≈ 10 × 0.6018 = 6.018$, 즉 약 $6.0$ m이다.'],
        ] },
      ],
    },
    {
      title: ['The area of a triangle', '삼각형의 넓이'],
      blocks: [
        { kind: 'p', s: [
          ['If you know two sides of a triangle and the **included angle** between them, you can find its area without measuring the height.', '삼각형의 두 변의 길이와 그 **끼인각**의 크기를 알면 높이를 재지 않고도 넓이를 구할 수 있다.'],
        ] },
        { kind: 'why', s: [
          ['In $△ABC$ with an acute angle $C$, let $BC = a$ and $CA = b$, and draw the height $\\overline{AH}$ from $A$ to $\\overline{BC}$.', '$∠C$가 예각인 $△ABC$에서 $BC = a$, $CA = b$라 하고, 꼭짓점 $A$에서 $\\overline{BC}$에 수선 $\\overline{AH}$를 내리자.'],
          ['In the right triangle $AHC$, $sin C = \\frac{AH}{b}$, so the height is $AH = b sin C$.', '직각삼각형 $AHC$에서 $sin C = \\frac{AH}{b}$이므로 높이는 $AH = b sin C$이다.'],
          ['So the area, half of base times height, is $\\frac{1}{2} × a × b sin C$.', '따라서 넓이는 밑변의 길이와 높이의 곱의 절반인 $\\frac{1}{2} × a × b sin C$이다.'],
        ] },
        { kind: 'math', lines: ['S = \\frac{1}{2}ab sin C'] },
        { kind: 'p', s: [
          ['If $∠C$ is obtuse, the foot $H$ falls outside the triangle, and the same steps give $S = \\frac{1}{2}ab sin(180° - C)$.', '$∠C$가 둔각이면 수선의 발 $H$가 삼각형의 밖에 생기고, 같은 방법으로 $S = \\frac{1}{2}ab sin(180° - C)$를 얻는다.'],
        ] },
        { kind: 'example', q: ['Find the area of $△ABC$ with $BC = 6$, $CA = 5$ and $∠C = 60°$.', '$BC = 6$, $CA = 5$, $∠C = 60°$인 $△ABC$의 넓이를 구하여라.'], steps: [
          ['$S = \\frac{1}{2} × 6 × 5 × sin 60° = 15 × \\frac{\\sqrt{3}}{2} = \\frac{15\\sqrt{3}}{2}$', '$S = \\frac{1}{2} × 6 × 5 × sin 60° = 15 × \\frac{\\sqrt{3}}{2} = \\frac{15\\sqrt{3}}{2}$'],
          ['Since $\\sqrt{3} ≈ 1.732$, that is about $13.0$.', '$\\sqrt{3} ≈ 1.732$이므로 약 $13.0$이다.'],
        ] },
        { kind: 'check', q: ['Find the area of a triangle with sides $8$ and $10$ and an included angle of $30°$.', '두 변의 길이가 $8$, $10$이고 그 끼인각의 크기가 $30°$인 삼각형의 넓이를 구하여라.'], a: [
          ['$S = \\frac{1}{2} × 8 × 10 × sin 30° = 40 × \\frac{1}{2} = 20$.', '$S = \\frac{1}{2} × 8 × 10 × sin 30° = 40 × \\frac{1}{2} = 20$.'],
        ] },
      ],
    },
  ],
  terms: [
    ['angle of elevation', '올려본각'],
    ['hypotenuse', '빗변'],
    ['sine', '사인'],
    ['cosine', '코사인'],
    ['tangent', '탄젠트'],
    ['trigonometric ratio', '삼각비'],
    ['table of trigonometric ratios', '삼각비의 표'],
    ['included angle', '끼인각'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 9–12 Math, Geometry, Unit 4: Right Triangle Trigonometry', url: 'https://im.kendallhunt.com/HS/students/2/4/index.html', licence: 'CC BY 4.0' },
  ],
};
