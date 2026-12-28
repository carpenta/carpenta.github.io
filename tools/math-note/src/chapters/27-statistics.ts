import type { Chapter } from '../types';

// Written for Math Note. Adapted in part from IM 6–8 Math, Grade 6, Unit 8 (same mean, different spread; box plots),
// Grade 8, Unit 6 (scatter plots, trend lines) and IM 9–12 Math, Algebra 1, Units 1 and 3 (standard deviation;
// correlation is not cause), all CC BY 4.0.
export const chapter: Chapter = {
  id: 'statistics',
  bigIdea: [
    'To describe data well, you need more than its centre: you need how widely it spreads, and whether two quantities change together.',
    '자료를 제대로 설명하려면 중심뿐 아니라 자료가 흩어진 정도와 두 양이 함께 변하는 관계도 알아야 한다.',
  ],
  sections: [
    {
      title: ['Same centre, different spread', '대푯값이 같아도 흩어진 정도는 다르다'],
      blocks: [
        { kind: 'p', s: [
          ['In five basketball games, player A scored $7, 9, 10, 11, 13$ points and player B scored $4, 8, 10, 12, 16$ points.', '농구 경기 다섯 번에서 A 선수는 $7, 9, 10, 11, 13$점을, B 선수는 $4, 8, 10, 12, 16$점을 얻었다.'],
          ['Both players have a mean of $10$ points and a median of $10$ points, so their **representative values** are the same.', '두 선수 모두 평균이 $10$점, 중앙값이 $10$점이므로 **대푯값**이 같다.'],
          ['Yet the picture shows that A’s points stay close to $10$, while B’s points lie far from it.', '하지만 그림을 보면 A 선수의 점수는 $10$ 가까이에 모여 있고, B 선수의 점수는 $10$에서 멀리 흩어져 있다.'],
        ] },
        { kind: 'figure', w: 330, h: 112, caption: ['Both players average $10$ points (dashed line), but B’s points lie farther from the mean.', '두 선수 모두 평균은 $10$점(점선)이지만, B 선수의 점수가 평균에서 더 멀리 떨어져 있다.'], svg: `
          <text class="lbl" x="18" y="37" text-anchor="middle">A</text>
          <text class="lbl" x="18" y="67" text-anchor="middle">B</text>
          <line class="acc dash" x1="176" y1="18" x2="176" y2="82"/>
          <circle class="dot" cx="125" cy="32" r="3"/>
          <circle class="dot" cx="159" cy="32" r="3"/>
          <circle class="dot" cx="176" cy="32" r="3"/>
          <circle class="dot" cx="193" cy="32" r="3"/>
          <circle class="dot" cx="227" cy="32" r="3"/>
          <circle class="dot" cx="74" cy="62" r="3"/>
          <circle class="dot" cx="142" cy="62" r="3"/>
          <circle class="dot" cx="176" cy="62" r="3"/>
          <circle class="dot" cx="210" cy="62" r="3"/>
          <circle class="dot" cx="278" cy="62" r="3"/>
          <line class="ln" x1="30" y1="82" x2="322" y2="82"/>
          <line class="ln" x1="40" y1="78" x2="40" y2="86"/>
          <line class="ln" x1="74" y1="78" x2="74" y2="86"/>
          <line class="ln" x1="108" y1="78" x2="108" y2="86"/>
          <line class="ln" x1="142" y1="78" x2="142" y2="86"/>
          <line class="ln" x1="176" y1="78" x2="176" y2="86"/>
          <line class="ln" x1="210" y1="78" x2="210" y2="86"/>
          <line class="ln" x1="244" y1="78" x2="244" y2="86"/>
          <line class="ln" x1="278" y1="78" x2="278" y2="86"/>
          <line class="ln" x1="312" y1="78" x2="312" y2="86"/>
          <text class="sm" x="40" y="100" text-anchor="middle">2</text>
          <text class="sm" x="74" y="100" text-anchor="middle">4</text>
          <text class="sm" x="108" y="100" text-anchor="middle">6</text>
          <text class="sm" x="142" y="100" text-anchor="middle">8</text>
          <text class="sm" x="176" y="100" text-anchor="middle">10</text>
          <text class="sm" x="210" y="100" text-anchor="middle">12</text>
          <text class="sm" x="244" y="100" text-anchor="middle">14</text>
          <text class="sm" x="278" y="100" text-anchor="middle">16</text>
          <text class="sm" x="312" y="100" text-anchor="middle">18</text>` },
        { kind: 'why', s: [
          ['A representative value tells you where the centre of the data is, but not how far the values wander from it.', '대푯값은 자료의 중심이 어디인지는 알려 주지만, 값들이 중심에서 얼마나 떨어져 있는지는 알려 주지 않는다.'],
          ['So we also need one number that tells how widely the data are scattered, and such a number is called a **measure of spread**.', '그래서 자료가 흩어져 있는 정도를 하나의 수로 나타낸 값도 필요한데, 이러한 값을 **산포도**라고 한다.'],
        ] },
      ],
    },
    {
      title: ['Deviation: how far each value is from the mean', '편차: 각 변량이 평균에서 떨어진 정도'],
      blocks: [
        { kind: 'p', s: [
          ['Each number in a data set is called a **data value**.', '자료를 수량으로 나타낸 것을 **변량**이라고 한다.'],
          ['The **deviation** of a data value is the data value minus the mean.', '각 변량에서 평균을 뺀 값을 그 변량의 **편차**라고 한다.'],
        ] },
        { kind: 'math', lines: ['(\\text{deviation}) = (\\text{data value}) - (\\text{mean})'] },
        { kind: 'p', s: [
          ['A’s deviations are $7 - 10 = -3$, $9 - 10 = -1$, $0$, $1$ and $3$.', 'A 선수의 점수의 편차는 $7 - 10 = -3$, $9 - 10 = -1$, $0$, $1$, $3$이다.'],
          ['A positive deviation means the value is above the mean, a negative one means it is below, and a larger absolute value means it is farther away.', '편차가 양수이면 변량이 평균보다 크고 음수이면 평균보다 작으며, 편차의 절댓값이 클수록 변량이 평균에서 멀리 떨어져 있다.'],
        ] },
        { kind: 'why', s: [
          ['Add A’s deviations: $(-3) + (-1) + 0 + 1 + 3 = 0$.', 'A 선수의 편차를 모두 더하면 $(-3) + (-1) + 0 + 1 + 3 = 0$이다.'],
          ['This is no accident: if $n$ data values have mean $m$, their total is exactly $n × m$, since that is how the mean is defined.', '이것은 우연이 아니라, $n$개의 변량의 평균이 $m$이면 평균의 뜻에 따라 변량의 총합이 정확히 $n × m$이기 때문이다.'],
          ['Taking $m$ away from each of the $n$ values takes away $n × m$ in all, which leaves $0$.', '각 변량에서 $m$을 하나씩 빼면 모두 $n × m$을 빼는 셈이므로 $0$이 남는다.'],
          ['So the deviations always add up to $0$, and their mean is always $0$, which tells us nothing about spread.', '따라서 편차의 총합은 항상 $0$이고 편차의 평균도 항상 $0$이어서, 흩어진 정도에 대해 아무것도 알려 주지 않는다.'],
        ] },
        { kind: 'check', q: ['The deviations of five data values are $-2$, $x$, $3$, $1$ and $-4$; find $x$.', '다섯 개의 변량의 편차가 $-2$, $x$, $3$, $1$, $-4$일 때, $x$의 값을 구하여라.'], a: [
          ['The deviations add up to $0$, so $-2 + x + 3 + 1 - 4 = 0$.', '편차의 총합은 $0$이므로 $-2 + x + 3 + 1 - 4 = 0$이다.'],
          ['That is $x - 2 = 0$, so $x = 2$.', '즉 $x - 2 = 0$이므로 $x = 2$이다.'],
        ] },
      ],
    },
    {
      title: ['Variance and standard deviation', '분산과 표준편차'],
      blocks: [
        { kind: 'p', s: [
          ['To stop positive and negative deviations from cancelling out, we square each one, because a square is never negative.', '제곱한 값은 음수가 아니므로, 양수인 편차와 음수인 편차가 서로 지워지지 않도록 각 편차를 제곱한다.'],
          ['The mean of the squared deviations is called the **variance**.', '편차를 제곱한 값의 평균을 **분산**이라고 한다.'],
          ['The non-negative square root of the variance is called the **standard deviation**.', '분산의 음이 아닌 제곱근을 **표준편차**라고 한다.'],
        ] },
        { kind: 'math', lines: ['(\\text{variance}) = \\frac{(\\text{sum of the squared deviations})}{(\\text{number of data values})}', '(\\text{standard deviation}) = \\sqrt{(\\text{variance})}'] },
        { kind: 'why', s: [
          ['Squaring also changes the unit: if the data are in points, the variance is in “points squared”, which has no plain meaning.', '제곱하면 단위도 바뀌어서, 자료의 단위가 점일 때 분산의 단위는 뜻이 분명하지 않은 “점의 제곱”이 된다.'],
          ['Taking the square root brings the unit back to points, so the standard deviation can be compared with the data directly.', '제곱근을 구하면 단위가 다시 점으로 돌아오므로 표준편차는 자료와 바로 비교할 수 있다.'],
          ['Roughly, it tells you how far a typical value lies from the mean.', '대략 말하면 표준편차는 보통의 변량이 평균에서 얼마나 떨어져 있는지를 나타낸다.'],
        ] },
        { kind: 'example', q: ['Find the variance and the standard deviation of A’s points and of B’s points.', 'A 선수와 B 선수의 점수의 분산과 표준편차를 각각 구하여라.'], steps: [
          ['A’s squared deviations are $9, 1, 0, 1, 9$, so A’s variance is $\\frac{20}{5} = 4$ and A’s standard deviation is $\\sqrt{4} = 2$ points.', 'A 선수의 편차의 제곱은 $9, 1, 0, 1, 9$이므로 분산은 $\\frac{20}{5} = 4$이고, 표준편차는 $\\sqrt{4} = 2$점이다.'],
          ['B’s deviations are $-6, -2, 0, 2, 6$, so B’s variance is $\\frac{36 + 4 + 0 + 4 + 36}{5} = 16$.', 'B 선수의 편차는 $-6, -2, 0, 2, 6$이므로 분산은 $\\frac{36 + 4 + 0 + 4 + 36}{5} = 16$이다.'],
          ['B’s standard deviation is $\\sqrt{16} = 4$ points, twice A’s, which matches the picture: B’s points are more spread out.', 'B 선수의 표준편차는 $\\sqrt{16} = 4$점으로 A 선수의 $2$배이며, 그림에서 본 것처럼 B 선수의 점수가 더 많이 흩어져 있다.'],
        ] },
        { kind: 'p', s: [
          ['A small standard deviation means the values crowd around the mean, a large one means they are scattered, and $0$ means they all equal the mean.', '표준편차가 작을수록 변량들이 평균 가까이에 모여 있고 클수록 넓게 흩어져 있으며, $0$이면 모든 변량이 평균과 같다.'],
        ] },
        { kind: 'check', q: ['Find the standard deviation of $2, 4, 4, 4, 5, 5, 7, 9$.', '변량 $2, 4, 4, 4, 5, 5, 7, 9$의 표준편차를 구하여라.'], a: [
          ['The mean is $\\frac{40}{8} = 5$, so the deviations are $-3, -1, -1, -1, 0, 0, 2, 4$.', '평균은 $\\frac{40}{8} = 5$이므로 편차는 $-3, -1, -1, -1, 0, 0, 2, 4$이다.'],
          ['The squared deviations add up to $9 + 1 + 1 + 1 + 0 + 0 + 4 + 16 = 32$.', '편차의 제곱의 합은 $9 + 1 + 1 + 1 + 0 + 0 + 4 + 16 = 32$이다.'],
          ['So the variance is $\\frac{32}{8} = 4$ and the standard deviation is $\\sqrt{4} = 2$.', '따라서 분산은 $\\frac{32}{8} = 4$이고 표준편차는 $\\sqrt{4} = 2$이다.'],
        ] },
      ],
    },
    {
      title: ['Quartiles and box plots', '사분위수와 상자그림'],
      blocks: [
        { kind: 'p', s: [
          ['Put the data in order and cut it into four parts with the same number of values; the three cutting points are the **quartiles**.', '자료를 작은 값부터 크기순으로 나열하여 개수가 같은 네 부분으로 나눌 때, 그 경계에 있는 세 값을 **사분위수**라고 한다.'],
          ['The second quartile $Q_2$ is the median; the first quartile $Q_1$ is the median of the values below the median, and the third quartile $Q_3$ is the median of the values above it.', '제2사분위수 $Q_2$는 중앙값이고, 제1사분위수 $Q_1$은 중앙값보다 작은 쪽 자료의 중앙값, 제3사분위수 $Q_3$은 중앙값보다 큰 쪽 자료의 중앙값이다.'],
          ['A **box plot** draws a box from $Q_1$ to $Q_3$ with a line at the median, and whiskers out to the minimum and the maximum.', '**상자그림**은 $Q_1$부터 $Q_3$까지 상자를 그리고 중앙값의 위치에 선을 그은 뒤, 상자의 양 끝에서 최솟값과 최댓값까지 선분을 그어 나타낸 그림이다.'],
        ] },
        { kind: 'example', q: ['In Class 1, $12$ students read $3, 5, 6, 8, 9, 10, 12, 13, 14, 16, 18, 22$ books in a term; find the five numbers for a box plot.', '1반 학생 $12$명이 한 학기 동안 읽은 책의 수가 $3, 5, 6, 8, 9, 10, 12, 13, 14, 16, 18, 22$일 때, 상자그림을 그리는 데 필요한 다섯 수를 구하여라.'], steps: [
          ['The median is the mean of the 6th and 7th values: $\\frac{10 + 12}{2} = 11$.', '중앙값은 $6$번째와 $7$번째 값의 평균인 $\\frac{10 + 12}{2} = 11$이다.'],
          ['The lower half, $3, 5, 6, 8, 9, 10$, has median $Q_1 = \\frac{6 + 8}{2} = 7$.', '작은 쪽 자료 $3, 5, 6, 8, 9, 10$의 중앙값은 $Q_1 = \\frac{6 + 8}{2} = 7$이다.'],
          ['The upper half, $12, 13, 14, 16, 18, 22$, has median $Q_3 = \\frac{14 + 16}{2} = 15$.', '큰 쪽 자료 $12, 13, 14, 16, 18, 22$의 중앙값은 $Q_3 = \\frac{14 + 16}{2} = 15$이다.'],
          ['With the minimum $3$ and the maximum $22$, the five numbers are $3, 7, 11, 15, 22$.', '최솟값 $3$, 최댓값 $22$와 함께 다섯 수는 $3, 7, 11, 15, 22$이다.'],
        ] },
        { kind: 'p', s: [
          ['In Class 2 the five numbers are $5, 9, 10, 12, 15$, and the picture sets the two box plots on one scale.', '2반의 다섯 수는 $5, 9, 10, 12, 15$이고, 아래 그림은 두 반의 상자그림을 같은 눈금 위에 나타낸 것이다.'],
        ] },
        { kind: 'figure', w: 350, h: 150, caption: ['Books read in Class 1 and Class 2: the medians are close, but Class 1’s box and whiskers are much longer.', '1반과 2반이 읽은 책의 수: 중앙값은 비슷하지만 1반의 상자와 양쪽 선분이 훨씬 길다.'], svg: `
          <text class="sm" x="30" y="20">Class 1</text>
          <line class="ln" x1="66" y1="40" x2="114" y2="40"/>
          <line class="ln" x1="210" y1="40" x2="294" y2="40"/>
          <line class="ln" x1="66" y1="33" x2="66" y2="47"/>
          <line class="ln" x1="294" y1="33" x2="294" y2="47"/>
          <rect class="fill" x="114" y="28" width="96" height="24"/>
          <rect class="acc none" x="114" y="28" width="96" height="24"/>
          <line class="acc" x1="162" y1="28" x2="162" y2="52"/>
          <text class="sm" x="30" y="72">Class 2</text>
          <line class="ln" x1="90" y1="92" x2="138" y2="92"/>
          <line class="ln" x1="174" y1="92" x2="210" y2="92"/>
          <line class="ln" x1="90" y1="85" x2="90" y2="99"/>
          <line class="ln" x1="210" y1="85" x2="210" y2="99"/>
          <rect class="fill" x="138" y="80" width="36" height="24"/>
          <rect class="acc none" x="138" y="80" width="36" height="24"/>
          <line class="acc" x1="150" y1="80" x2="150" y2="104"/>
          <line class="ln" x1="30" y1="122" x2="330" y2="122"/>
          <line class="ln" x1="30" y1="118" x2="30" y2="126"/>
          <line class="ln" x1="90" y1="118" x2="90" y2="126"/>
          <line class="ln" x1="150" y1="118" x2="150" y2="126"/>
          <line class="ln" x1="210" y1="118" x2="210" y2="126"/>
          <line class="ln" x1="270" y1="118" x2="270" y2="126"/>
          <line class="ln" x1="330" y1="118" x2="330" y2="126"/>
          <text class="sm" x="30" y="140" text-anchor="middle">0</text>
          <text class="sm" x="90" y="140" text-anchor="middle">5</text>
          <text class="sm" x="150" y="140" text-anchor="middle">10</text>
          <text class="sm" x="210" y="140" text-anchor="middle">15</text>
          <text class="sm" x="270" y="140" text-anchor="middle">20</text>
          <text class="sm" x="330" y="140" text-anchor="middle">25</text>` },
        { kind: 'why', s: [
          ['Each of the four parts holds a quarter of the data, so the box holds the middle half and each whisker a quarter.', '네 부분에는 각각 자료의 $\\frac{1}{4}$씩 들어 있으므로, 상자에는 가운데 절반의 자료가, 양쪽 선분에는 각각 $\\frac{1}{4}$의 자료가 들어 있다.'],
          ['So a long box or whisker means the values in that part are spread out, and a short one means they are bunched together.', '그래서 상자나 선분이 길면 그 부분의 값들이 흩어져 있고, 짧으면 값들이 모여 있다는 뜻이다.'],
          ['The length of the box, $Q_3 - Q_1$, is called the **interquartile range**.', '상자의 길이 $Q_3 - Q_1$을 **사분위범위**라고 한다.'],
        ] },
        { kind: 'p', s: [
          ['The medians, $11$ and $10$, are close, but Class 1’s box is $15 - 7 = 8$ books long and Class 2’s only $12 - 9 = 3$.', '두 반의 중앙값 $11$과 $10$은 비슷하지만, 1반의 상자의 길이는 $15 - 7 = 8$권이고 2반은 $12 - 9 = 3$권뿐이다.'],
          ['So the middle half of Class 1 is far more spread out than that of Class 2.', '따라서 1반의 가운데 절반의 자료가 2반보다 훨씬 넓게 흩어져 있다.'],
        ] },
        { kind: 'check', q: ['Find the five numbers for a box plot of $2, 3, 5, 6, 8, 9, 11, 14$.', '자료 $2, 3, 5, 6, 8, 9, 11, 14$의 상자그림을 그리는 데 필요한 다섯 수를 구하여라.'], a: [
          ['The median is $\\frac{6 + 8}{2} = 7$, $Q_1 = \\frac{3 + 5}{2} = 4$ and $Q_3 = \\frac{9 + 11}{2} = 10$.', '중앙값은 $\\frac{6 + 8}{2} = 7$, $Q_1 = \\frac{3 + 5}{2} = 4$, $Q_3 = \\frac{9 + 11}{2} = 10$이다.'],
          ['So the five numbers are $2, 4, 7, 10, 14$.', '따라서 다섯 수는 $2, 4, 7, 10, 14$이다.'],
        ] },
      ],
    },
    {
      title: ['Scatter plots and correlation', '산점도와 상관관계'],
      blocks: [
        { kind: 'p', s: [
          ['To see how two quantities are related, we plot each person as a point $(x, y)$, and the picture is called a **scatter plot**.', '두 양 사이의 관계를 알아보기 위해 각 사람의 두 값을 순서쌍 $(x, y)$로 하는 점을 좌표평면 위에 나타낸 그림을 **산점도**라고 한다.'],
          ['The scatter plot below shows the weekly study hours $x$ and the test scores $y$ of $10$ students.', '아래 산점도는 학생 $10$명의 일주일 공부 시간 $x$와 시험 점수 $y$를 나타낸 것이다.'],
        ] },
        { kind: 'figure', w: 300, h: 245, caption: ['The points rise to the right; the solid line is a trend line, and the dashed guides read about $75$ points at $6$ hours.', '점들이 오른쪽 위로 올라가고 실선은 추세선이며, 점선을 따라가면 $6$시간일 때 약 $75$점을 읽을 수 있다.'], svg: `
          <line class="ln" x1="50" y1="200" x2="290" y2="200"/>
          <line class="ln" x1="50" y1="200" x2="50" y2="25"/>
          <text class="sm" x="56" y="22">score</text>
          <text class="sm" x="290" y="233" text-anchor="end">hours per week</text>
          <line class="ln" x1="96" y1="200" x2="96" y2="205"/>
          <line class="ln" x1="142" y1="200" x2="142" y2="205"/>
          <line class="ln" x1="188" y1="200" x2="188" y2="205"/>
          <line class="ln" x1="234" y1="200" x2="234" y2="205"/>
          <line class="ln" x1="280" y1="200" x2="280" y2="205"/>
          <text class="sm" x="50" y="218" text-anchor="middle">0</text>
          <text class="sm" x="96" y="218" text-anchor="middle">2</text>
          <text class="sm" x="142" y="218" text-anchor="middle">4</text>
          <text class="sm" x="188" y="218" text-anchor="middle">6</text>
          <text class="sm" x="234" y="218" text-anchor="middle">8</text>
          <text class="sm" x="280" y="218" text-anchor="middle">10</text>
          <line class="ln" x1="45" y1="144" x2="50" y2="144"/>
          <line class="ln" x1="45" y1="88" x2="50" y2="88"/>
          <line class="ln" x1="45" y1="32" x2="50" y2="32"/>
          <text class="sm" x="40" y="204" text-anchor="end">40</text>
          <text class="sm" x="40" y="148" text-anchor="end">60</text>
          <text class="sm" x="40" y="92" text-anchor="end">80</text>
          <text class="sm" x="40" y="36" text-anchor="end">100</text>
          <line class="soft dash" x1="188" y1="200" x2="188" y2="102"/>
          <line class="soft dash" x1="50" y1="102" x2="188" y2="102"/>
          <text class="sm" x="40" y="106" text-anchor="end">75</text>
          <line class="acc" x1="61.5" y1="179" x2="286.9" y2="41.8"/>
          <circle class="dot" cx="73" cy="166.4" r="3"/>
          <circle class="dot" cx="96" cy="163.6" r="3"/>
          <circle class="dot" cx="119" cy="138.4" r="3"/>
          <circle class="dot" cx="119" cy="152.4" r="3"/>
          <circle class="dot" cx="142" cy="127.2" r="3"/>
          <circle class="dot" cx="165" cy="121.6" r="3"/>
          <circle class="dot" cx="211" cy="82.4" r="3"/>
          <circle class="dot" cx="234" cy="79.6" r="3"/>
          <circle class="dot" cx="257" cy="54.4" r="3"/>
          <circle class="dot" cx="280" cy="51.6" r="3"/>
          <circle class="dot acc" cx="188" cy="102" r="3"/>` },
        { kind: 'p', s: [
          ['When one quantity tends to change as the other changes, we say there is a **correlation** between them.', '두 양 중 한쪽의 값이 변함에 따라 다른 쪽의 값이 대체로 변하는 경향이 있을 때, 두 양 사이에 **상관관계**가 있다고 한다.'],
        ] },
        { kind: 'list', s: [
          ['**Positive correlation**: as $x$ increases, $y$ tends to increase too, and the points rise to the right.', '**양의 상관관계**: $x$의 값이 증가함에 따라 $y$의 값도 대체로 증가하며, 점들이 오른쪽 위로 올라가는 모양이다.'],
          ['**Negative correlation**: as $x$ increases, $y$ tends to decrease, and the points fall to the right.', '**음의 상관관계**: $x$의 값이 증가함에 따라 $y$의 값은 대체로 감소하며, 점들이 오른쪽 아래로 내려가는 모양이다.'],
          ['No correlation: as $x$ increases, $y$ shows no such tendency.', '상관관계가 없다: $x$의 값이 증가해도 $y$의 값이 증가하거나 감소하는 경향이 없다.'],
        ] },
        { kind: 'why', s: [
          ['If the points sat exactly on a line, knowing $x$ would tell you $y$ exactly.', '점들이 한 직선 위에 정확히 놓여 있다면 $x$의 값만 알아도 $y$의 값을 정확히 알 수 있다.'],
          ['The wider the band of points, the less $x$ tells you about $y$, so a tight band shows a strong correlation and a wide cloud a weak one.', '점들이 넓게 퍼질수록 $x$의 값이 $y$의 값에 대해 알려 주는 것이 줄어들므로, 점들이 한 직선 가까이에 모여 있을수록 상관관계가 강하고 넓게 흩어져 있을수록 약하다.'],
        ] },
        { kind: 'check', q: ['What kind of correlation would you expect between height and shoe size, outdoor temperature and heating cost, and height and math score?', '키와 신발 크기, 바깥 기온과 난방비, 키와 수학 점수 사이에는 각각 어떤 상관관계가 있을지 말하여라.'], a: [
          ['Height and shoe size: positive, since taller people tend to have bigger feet.', '키와 신발 크기: 키가 클수록 대체로 발도 크므로 양의 상관관계가 있다.'],
          ['Temperature and heating cost: negative, since warmer days need less heating.', '기온과 난방비: 기온이 높을수록 난방이 덜 필요하므로 음의 상관관계가 있다.'],
          ['Height and math score: no correlation, since one does not tend to change with the other.', '키와 수학 점수: 한쪽이 변해도 다른 쪽이 따라 변하는 경향이 없으므로 상관관계가 없다.'],
        ] },
      ],
    },
    {
      title: ['Trend lines, and a warning about causes', '추세선과 원인에 대한 주의'],
      blocks: [
        { kind: 'p', s: [
          ['When the points lie roughly along a line, you can draw a line by eye with about as many points above it as below it.', '점들이 대체로 한 직선 주위에 놓여 있으면, 직선의 위와 아래에 점이 비슷한 개수만큼 있도록 눈대중으로 직선을 그을 수 있다.'],
          ['Such a line is a **trend line**, and it lets you predict values you did not measure.', '이러한 직선을 **추세선**이라고 하며, 추세선을 이용하면 측정하지 않은 값을 예측할 수 있다.'],
        ] },
        { kind: 'example', q: ['Use the trend line in the scatter plot to predict the score of a student who studies $6$ hours a week.', '산점도의 추세선을 이용하여 일주일에 $6$시간 공부하는 학생의 점수를 예측하여라.'], steps: [
          ['The trend line passes through about $(2, 55)$ and $(10, 95)$, so its slope is $\\frac{95 - 55}{10 - 2} = 5$.', '추세선은 대략 두 점 $(2, 55)$, $(10, 95)$를 지나므로 기울기는 $\\frac{95 - 55}{10 - 2} = 5$이다.'],
          ['Since $55 = 5 × 2 + 45$, the line is $y = 5x + 45$.', '$55 = 5 × 2 + 45$이므로 추세선의 식은 $y = 5x + 45$이다.'],
          ['At $x = 6$, $y = 5 × 6 + 45 = 75$, so we predict about $75$ points, as the guide lines in the plot show.', '$x = 6$일 때 $y = 5 × 6 + 45 = 75$이므로, 산점도의 점선이 보여 주듯이 약 $75$점으로 예측할 수 있다.'],
        ] },
        { kind: 'why', s: [
          ['A correlation shows that two quantities change together, but not that one causes the other.', '상관관계는 두 양이 함께 변한다는 것을 보여 줄 뿐, 한쪽이 다른 쪽의 원인이라는 것을 보여 주지는 않는다.'],
          ['From September to January, hot chocolate sales and snowboard rentals both rise, so they have a positive correlation.', '9월부터 1월까지 핫초코 판매량과 스노보드 대여 수는 함께 늘어나므로 양의 상관관계가 있다.'],
          ['But buying hot chocolate does not make people rent snowboards: cold weather drives both of them.', '하지만 핫초코를 산다고 스노보드를 빌리게 되는 것은 아니며, 추운 날씨가 둘 다 늘어나게 한 것이다.'],
          ['To show a cause, you need more than a scatter plot, such as an experiment that changes one quantity and watches the other.', '원인임을 보이려면 산점도만으로는 부족하고, 한 양을 바꾸면서 다른 양을 관찰하는 실험과 같은 방법이 필요하다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['representative value', '대푯값'],
    ['measure of spread', '산포도'],
    ['data value', '변량'],
    ['deviation', '편차'],
    ['variance', '분산'],
    ['standard deviation', '표준편차'],
    ['quartile', '사분위수'],
    ['box plot', '상자그림'],
    ['interquartile range', '사분위범위'],
    ['scatter plot', '산점도'],
    ['correlation', '상관관계'],
    ['positive correlation', '양의 상관관계'],
    ['negative correlation', '음의 상관관계'],
    ['trend line', '추세선'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 6, Unit 8: Data Sets and Distributions', url: 'https://im.kendallhunt.com/MS/students/1/8/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 6: Associations in Data', url: 'https://im.kendallhunt.com/MS/students/3/6/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 9–12 Math, Algebra 1, Unit 1: One-variable Statistics', url: 'https://im.kendallhunt.com/HS/students/1/1/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 9–12 Math, Algebra 1, Unit 3: Two-variable Statistics', url: 'https://im.kendallhunt.com/HS/students/1/3/index.html', licence: 'CC BY 4.0' },
  ],
};
