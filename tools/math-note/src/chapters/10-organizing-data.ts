import type { Chapter } from '../types';

// Written for Math Note. The mean as a fair share and a balance point, the runner's week, and the pull of extreme
// values on the mean but not the median are adapted from IM 6–8 Math 6.8 (CC BY 4.0).
export const chapter: Chapter = {
  id: 'organizing-data',
  bigIdea: [
    'A long list of numbers becomes easy to read once you sum it up in one value, sort it into classes and draw it.',
    '긴 숫자 목록도 하나의 값으로 요약하고, 계급으로 나누어 정리하고, 그림으로 나타내면 쉽게 읽을 수 있다.',
  ],
  sections: [
    {
      title: ['Representative values: mean, median and mode', '대푯값: 평균, 중앙값, 최빈값'],
      blocks: [
        { kind: 'p', s: [
          ['Each number in a set of data is a **data value**, and one number chosen to describe the whole set is a **representative value**.', '자료를 수량으로 나타낸 것을 **변량**이라 하고, 자료 전체의 특징을 대표하는 하나의 값을 **대푯값**이라고 한다.'],
          ['The **mean** is the sum of the values divided by the number of values.', '변량의 총합을 변량의 개수로 나눈 값을 **평균**이라고 한다.'],
          ['The **median** is the middle value when the values are put in order, and with an even number of values it is the mean of the two middle ones.', '변량을 작은 값부터 크기순으로 나열할 때 한가운데 있는 값을 **중앙값**이라 하며, 변량의 개수가 짝수이면 한가운데 있는 두 값의 평균을 중앙값으로 한다.'],
          ['The **mode** is the value that appears most often, and if several values tie, there is more than one mode.', '자료에서 가장 많이 나타나는 값을 **최빈값**이라 하며, 가장 많이 나타나는 값이 여러 개이면 최빈값도 여러 개이다.'],
        ] },
        { kind: 'why', s: [
          ['The mean is a fair share: if everyone put their values together and split them evenly, each would get the mean.', '평균은 공평하게 나눈 몫이다: 모두가 자기 값을 한데 모아 똑같이 나누면 각자 평균만큼 갖게 된다.'],
          ['A runner who ran $3$, $4$, $3$, $1$ and $5$ km in five days ran $16$ km in all, or $16 ÷ 5 = 3.2$ km a day on average.', '닷새 동안 $3$, $4$, $3$, $1$, $5$ km를 달린 사람은 모두 $16$ km를 달렸으므로 하루 평균 $16 ÷ 5 = 3.2$ km를 달린 셈이다.'],
          ['The mean is also the balance point of the data, like the pivot of a seesaw.', '평균은 시소의 받침점처럼 자료의 균형을 잡는 점이기도 하다.'],
          ['Above $3.2$, the values stick out by $0.8 + 1.8 = 2.6$, and below it by $0.2 + 0.2 + 2.2 = 2.6$, so the two sides balance.', '$3.2$보다 큰 값들은 모두 $0.8 + 1.8 = 2.6$만큼, 작은 값들은 모두 $0.2 + 0.2 + 2.2 = 2.6$만큼 떨어져 있으므로 양쪽이 균형을 이룬다.'],
          ['The median marks the middle of the order instead: half of the values are at or below it, and half are at or above it.', '중앙값은 그와 달리 순서의 한가운데를 나타낸다: 변량의 절반은 중앙값 이하이고, 나머지 절반은 중앙값 이상이다.'],
        ] },
        { kind: 'example', q: ['Find the mean, the median and the mode of $5, 8, 6, 5, 9, 7, 5, 11$.', '자료 $5, 8, 6, 5, 9, 7, 5, 11$의 평균, 중앙값, 최빈값을 구하여라.'], steps: [
          ['The sum is $56$ and there are $8$ values, so the mean is $56 ÷ 8 = 7$.', '변량의 총합은 $56$이고 변량은 $8$개이므로 평균은 $56 ÷ 8 = 7$이다.'],
          ['In order they are $5, 5, 5, 6, 7, 8, 9, 11$, and with $8$ values the median is $\\frac{6 + 7}{2} = 6.5$.', '크기순으로 나열하면 $5, 5, 5, 6, 7, 8, 9, 11$이고, 변량이 $8$개이므로 중앙값은 $\\frac{6 + 7}{2} = 6.5$이다.'],
          ['The value $5$ appears three times, more than any other, so the mode is $5$.', '$5$가 세 번으로 가장 많이 나타나므로 최빈값은 $5$이다.'],
        ] },
      ],
    },
    {
      title: ['Which representative value to use', '어떤 대푯값을 쓸까'],
      blocks: [
        { kind: 'p', s: [
          ['A value that is far from the rest of the data is called an **outlier**.', '다른 변량들에 비해 매우 크거나 매우 작은 값을 **이상값**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Say five friends get $3$, $4$, $4$, $5$ and $34$ thousand won of pocket money a week.', '다섯 친구가 일주일에 받는 용돈이 각각 $3$, $4$, $4$, $5$, $34$(천 원)이라고 하자.'],
          ['The mean is $50 ÷ 5 = 10$ thousand won, more than four of the five friends get.', '평균은 $50 ÷ 5 = 10$(천 원)으로, 다섯 명 중 네 명이 받는 용돈보다 많다.'],
          ['The outlier $34$ pulls the mean up, because the mean uses the size of every value.', '평균은 모든 변량의 크기를 그대로 쓰기 때문에 이상값 $34$가 평균을 끌어올린 것이다.'],
          ['The median is $4$, and it would stay $4$ even if $34$ were $340$, because it only asks which value is in the middle.', '중앙값은 $4$인데, 한가운데에 어떤 값이 있는지만 보기 때문에 $34$가 $340$이 되어도 그대로 $4$이다.'],
        ] },
        { kind: 'list', s: [
          ['Use the mean when there are no outliers, since it takes every value into account.', '이상값이 없으면 모든 변량을 반영하는 평균을 쓴다.'],
          ['Use the median when there are outliers or the data lean to one side.', '이상값이 있거나 자료가 한쪽으로 치우쳐 있으면 중앙값을 쓴다.'],
          ['Use the mode for data that are not numbers, like favorite colors, or to find the most popular choice.', '좋아하는 색처럼 수로 나타낼 수 없는 자료이거나 가장 많이 선택된 것을 알고 싶을 때는 최빈값을 쓴다.'],
        ] },
        { kind: 'check', q: ['A shop sold shoes in sizes $240$, $235$, $240$, $250$, $240$ and $245$ mm today; which representative value tells it which size to stock most, and what is it?', '어느 가게에서 오늘 팔린 신발의 치수가 $240$, $235$, $240$, $250$, $240$, $245$ mm일 때, 가장 많이 갖추어 둘 치수를 정하려면 어떤 대푯값을 써야 하고, 그 값은 얼마일까?'], a: [
          ['The mode, $240$ mm, because that size sold three times, more often than any other.', '최빈값을 써야 하고, $240$ mm가 세 번으로 가장 많이 팔렸으므로 최빈값은 $240$ mm이다.'],
        ] },
      ],
    },
    {
      title: ['Stem-and-leaf plots', '줄기와 잎 그림'],
      blocks: [
        { kind: 'p', s: [
          ['In a **stem-and-leaf plot**, each value is split into a **stem**, here its tens digit, and a **leaf**, its ones digit.', '**줄기와 잎 그림**은 각 변량을 **줄기**와 **잎**으로 나누어 나타낸 그림으로, 여기서는 십의 자리 숫자가 줄기, 일의 자리 숫자가 잎이다.'],
          ['The stems go down the left in order, and each leaf is written beside its stem, from smallest to largest.', '줄기는 왼쪽에 세로로 크기순으로 쓰고, 잎은 해당 줄기의 오른쪽에 작은 값부터 차례로 쓴다.'],
        ] },
        { kind: 'figure', w: 220, h: 125, caption: ['The minutes that $15$ students spent reading yesterday, where $1 | 2$ means $12$ minutes.', '학생 $15$명이 어제 책을 읽은 시간(분)을 나타낸 것으로, $1 | 2$는 $12$분을 뜻한다.'], svg: `
          <text class="sm" x="40" y="22" text-anchor="middle">stem</text>
          <text class="sm" x="116" y="22" text-anchor="middle">leaf</text>
          <line class="ln" x1="20" y1="30" x2="200" y2="30"/>
          <line class="ln" x1="62" y1="12" x2="62" y2="115"/>
          <text class="lbl" x="40" y="48" text-anchor="middle">1</text>
          <text class="lbl" x="80" y="48" text-anchor="middle">2</text>
          <text class="lbl" x="98" y="48" text-anchor="middle">5</text>
          <text class="lbl" x="116" y="48" text-anchor="middle">8</text>
          <text class="lbl" x="40" y="68" text-anchor="middle">2</text>
          <text class="lbl" x="80" y="68" text-anchor="middle">0</text>
          <text class="lbl" x="98" y="68" text-anchor="middle">3</text>
          <text class="lbl" x="116" y="68" text-anchor="middle">3</text>
          <text class="lbl" x="134" y="68" text-anchor="middle">7</text>
          <text class="lbl" x="152" y="68" text-anchor="middle">9</text>
          <text class="lbl" x="40" y="88" text-anchor="middle">3</text>
          <text class="lbl" x="80" y="88" text-anchor="middle">1</text>
          <text class="lbl acc" x="98" y="88" text-anchor="middle">4</text>
          <text class="lbl acc" x="116" y="88" text-anchor="middle">4</text>
          <text class="lbl acc" x="134" y="88" text-anchor="middle">4</text>
          <text class="lbl" x="152" y="88" text-anchor="middle">6</text>
          <text class="lbl" x="40" y="108" text-anchor="middle">4</text>
          <text class="lbl" x="80" y="108" text-anchor="middle">0</text>
          <text class="lbl" x="98" y="108" text-anchor="middle">5</text>` },
        { kind: 'why', s: [
          ['The plot keeps every value, so nothing is lost: the three $4$s beside stem $3$ are three students who read for $34$ minutes.', '이 그림에는 모든 변량이 그대로 남아 있다: 줄기 $3$ 옆의 잎 $4$ 세 개는 $34$분 동안 읽은 세 학생이다.'],
          ['At the same time, each row of leaves works like a bar, and a long row shows where many values gather.', '동시에 잎이 늘어선 줄은 막대처럼 보여서, 줄이 길수록 그 구간에 변량이 많이 모여 있음을 알 수 있다.'],
          ['Since the leaves are in order, you can count straight to the median.', '잎이 크기순으로 놓여 있으므로 중앙값도 바로 세어서 찾을 수 있다.'],
        ] },
        { kind: 'check', q: ['In the plot, how many students read for $30$ minutes or more, and what is the median?', '위의 그림에서 $30$분 이상 책을 읽은 학생은 몇 명이고, 중앙값은 얼마일까?'], a: [
          ['Stems $3$ and $4$ hold $5 + 2 = 7$ students.', '줄기 $3$과 $4$에 $5 + 2 = 7$명이 있다.'],
          ['The median is the $8$th of the $15$ values in order, which is $29$ minutes.', '중앙값은 크기순으로 $8$번째 값인 $29$분이다.'],
        ] },
      ],
    },
    {
      title: ['Frequency tables', '도수분포표'],
      blocks: [
        { kind: 'p', s: [
          ['When there are many values, we group them into intervals of the same width, called **classes**.', '변량이 많을 때는 변량을 일정한 간격으로 나눈 구간으로 묶는데, 이 구간을 **계급**이라고 한다.'],
          ['The width of a class is the **class width**, and the number of values in a class is its **frequency**.', '구간의 너비를 **계급의 크기**, 각 계급에 속하는 변량의 개수를 그 계급의 **도수**라고 한다.'],
          ['A table that lists the classes with their frequencies is a **frequency table**.', '자료를 몇 개의 계급으로 나누고 각 계급의 도수를 나타낸 표를 **도수분포표**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['A class like “$10$ to less than $20$” holds $10$ but not $20$, and $20$ starts the next class.', '“$10$ 이상 $20$ 미만”인 계급은 $10$은 포함하지만 $20$은 포함하지 않고, $20$은 다음 계급에 들어간다.'],
          ['That way each value lands in exactly one class, so no value is counted twice or left out.', '이렇게 하면 각 변량이 꼭 한 계급에만 들어가므로, 두 번 세거나 빠뜨리는 변량이 없다.'],
          ['A frequency table hides the exact values, but it shows at a glance how the data are spread out.', '도수분포표에서는 각 변량의 정확한 값을 알 수 없지만, 자료가 퍼져 있는 모양을 한눈에 볼 수 있다.'],
        ] },
        { kind: 'p', s: [
          ['Here are the daily exercise times of the $40$ students in group A, in classes of $10$ minutes.', 'A 집단 학생 $40$명의 하루 운동 시간을 계급의 크기가 $10$분이 되도록 정리하면 다음과 같다.'],
        ] },
        { kind: 'math', lines: [
          '10\\text{ to less than }20\\text{ minutes: } 2',
          '20\\text{ to less than }30\\text{ minutes: } 6',
          '30\\text{ to less than }40\\text{ minutes: } 12',
          '40\\text{ to less than }50\\text{ minutes: } 10',
          '50\\text{ to less than }60\\text{ minutes: } 8',
          '60\\text{ to less than }70\\text{ minutes: } 2',
          '\\text{total: } 40',
        ] },
        { kind: 'check', q: ['Make a frequency table of the reading times in the stem-and-leaf plot, with a class width of $10$ minutes.', '줄기와 잎 그림의 독서 시간을 계급의 크기가 $10$분인 도수분포표로 나타내어라.'], a: [
          ['$10$ to less than $20$: $3$; $20$ to less than $30$: $5$; $30$ to less than $40$: $5$; $40$ to less than $50$: $2$; the total is $15$.', '$10$ 이상 $20$ 미만: $3$, $20$ 이상 $30$ 미만: $5$, $30$ 이상 $40$ 미만: $5$, $40$ 이상 $50$ 미만: $2$이고, 도수의 총합은 $15$이다.'],
        ] },
      ],
    },
    {
      title: ['Histograms and frequency polygons', '히스토그램과 도수분포다각형'],
      blocks: [
        { kind: 'p', s: [
          ['A **histogram** draws a frequency table as bars side by side, with the classes along the bottom and each bar as tall as its frequency.', '도수분포표의 각 계급을 가로로, 도수를 세로로 하는 직사각형을 차례로 붙여 그린 그래프를 **히스토그램**이라고 한다.'],
          ['Join the midpoints of the tops of the bars, plus a point at frequency $0$ in an empty class at each end, and you get a **frequency polygon**.', '히스토그램에서 각 직사각형의 윗변의 중점을 차례로 잇고, 양 끝에 도수가 $0$인 계급을 하나씩 더 생각하여 그 중점까지 이은 그래프를 **도수분포다각형**이라고 한다.'],
        ] },
        { kind: 'figure', w: 320, h: 205, caption: ['Group A’s daily exercise times in minutes: the bars are the histogram, and the line joining the midpoints of their tops is the frequency polygon.', 'A 집단의 하루 운동 시간(분): 직사각형들이 히스토그램이고, 그 윗변의 중점을 이은 선이 도수분포다각형이다.'], svg: `
          <line class="soft" x1="40" y1="128" x2="296" y2="128"/>
          <line class="soft" x1="40" y1="80" x2="296" y2="80"/>
          <line class="soft" x1="40" y1="32" x2="296" y2="32"/>
          <rect class="fill" x="72" y="152" width="32" height="24"/>
          <rect class="fill" x="104" y="104" width="32" height="72"/>
          <rect class="fill" x="136" y="32" width="32" height="144"/>
          <rect class="fill" x="168" y="56" width="32" height="120"/>
          <rect class="fill" x="200" y="80" width="32" height="96"/>
          <rect class="fill" x="232" y="152" width="32" height="24"/>
          <rect class="ln none" x="72" y="152" width="32" height="24"/>
          <rect class="ln none" x="104" y="104" width="32" height="72"/>
          <rect class="ln none" x="136" y="32" width="32" height="144"/>
          <rect class="ln none" x="168" y="56" width="32" height="120"/>
          <rect class="ln none" x="200" y="80" width="32" height="96"/>
          <rect class="ln none" x="232" y="152" width="32" height="24"/>
          <polyline class="ln acc none" points="56,176 88,152 120,104 152,32 184,56 216,80 248,152 280,176"/>
          <circle class="dot acc" cx="56" cy="176" r="3"/>
          <circle class="dot acc" cx="88" cy="152" r="3"/>
          <circle class="dot acc" cx="120" cy="104" r="3"/>
          <circle class="dot acc" cx="152" cy="32" r="3"/>
          <circle class="dot acc" cx="184" cy="56" r="3"/>
          <circle class="dot acc" cx="216" cy="80" r="3"/>
          <circle class="dot acc" cx="248" cy="152" r="3"/>
          <circle class="dot acc" cx="280" cy="176" r="3"/>
          <line class="ln" x1="40" y1="176" x2="300" y2="176"/>
          <line class="ln" x1="40" y1="176" x2="40" y2="20"/>
          <text class="sm" x="34" y="132" text-anchor="end">4</text>
          <text class="sm" x="34" y="84" text-anchor="end">8</text>
          <text class="sm" x="34" y="36" text-anchor="end">12</text>
          <text class="sm" x="40" y="192" text-anchor="middle">0</text>
          <text class="sm" x="72" y="192" text-anchor="middle">10</text>
          <text class="sm" x="104" y="192" text-anchor="middle">20</text>
          <text class="sm" x="136" y="192" text-anchor="middle">30</text>
          <text class="sm" x="168" y="192" text-anchor="middle">40</text>
          <text class="sm" x="200" y="192" text-anchor="middle">50</text>
          <text class="sm" x="232" y="192" text-anchor="middle">60</text>
          <text class="sm" x="264" y="192" text-anchor="middle">70</text>
          <text class="sm" x="296" y="192" text-anchor="middle">80</text>` },
        { kind: 'why', s: [
          ['Every bar has the same width, so a bar’s area is the class width times its frequency.', '직사각형의 가로의 길이가 모두 같으므로 각 직사각형의 넓이는 계급의 크기와 도수의 곱이다.'],
          ['So the areas are proportional to the frequencies: a bar twice as tall stands for twice as many students.', '그래서 넓이는 도수에 정비례하여, 높이가 두 배인 직사각형은 두 배만큼의 학생을 나타낸다.'],
          ['The whole histogram has area $10 × 40 = 400$, the class width times the total frequency.', '히스토그램 전체의 넓이는 계급의 크기와 도수의 총합의 곱인 $10 × 40 = 400$이다.'],
        ] },
        { kind: 'why', s: [
          ['Where the polygon crosses the line between two bars, it cuts a small triangle off one bar and adds a triangle beside it.', '도수분포다각형은 이웃한 두 직사각형의 경계를 지나면서 한쪽 직사각형에서 작은 삼각형을 잘라 내고 그 옆에 삼각형을 하나 더한다.'],
          ['It crosses exactly halfway between the two midpoints, so the two triangles have the same size and shape.', '선분은 두 중점의 정확히 가운데에서 경계를 지나므로 두 삼각형은 크기와 모양이 같다.'],
          ['Every piece cut off is added back, so the area under the frequency polygon equals the area of the histogram.', '잘라 낸 만큼 다시 더해지므로, 도수분포다각형과 가로축으로 둘러싸인 부분의 넓이는 히스토그램의 넓이와 같다.'],
        ] },
        { kind: 'check', q: ['How many students in group A exercise less than $30$ minutes a day, and what is the area under the frequency polygon?', 'A 집단에서 하루 운동 시간이 $30$분 미만인 학생은 몇 명이고, 도수분포다각형과 가로축으로 둘러싸인 부분의 넓이는 얼마일까?'], a: [
          ['There are $2 + 6 = 8$ such students, and the area is $400$, the same as the histogram’s.', '$2 + 6 = 8$명이고, 넓이는 히스토그램의 넓이와 같은 $400$이다.'],
        ] },
      ],
    },
    {
      title: ['Relative frequency: comparing groups of different sizes', '상대도수: 크기가 다른 집단 비교하기'],
      blocks: [
        { kind: 'p', s: [
          ['The **relative frequency** of a class is its frequency divided by the total frequency.', '각 계급의 도수를 도수의 총합으로 나눈 값을 그 계급의 **상대도수**라고 한다.'],
        ] },
        { kind: 'math', lines: ['(\\text{relative frequency}) = \\frac{(\\text{frequency of the class})}{(\\text{total frequency})}'] },
        { kind: 'why', s: [
          ['A relative frequency is the fraction of the whole group that falls in a class.', '상대도수는 그 계급에 속하는 변량이 전체에서 차지하는 비율이다.'],
          ['The frequencies add up to the total, so the relative frequencies of all the classes always add up to $1$.', '각 계급의 도수를 모두 더하면 도수의 총합이 되므로, 상대도수를 모두 더하면 항상 $1$이다.'],
          ['Because it is a fraction of the whole, it lets you compare groups of different sizes fairly.', '전체에 대한 비율이므로 도수의 총합이 다른 두 집단도 공정하게 비교할 수 있다.'],
        ] },
        { kind: 'example', q: ['In group A, $10$ of the $40$ students exercise $40$ to less than $50$ minutes a day, and in group B, $8$ of the $25$ students do; which group has the larger share?', 'A 집단은 학생 $40$명 중 $10$명이, B 집단은 학생 $25$명 중 $8$명이 하루에 $40$분 이상 $50$분 미만 운동할 때, 그 비율은 어느 집단이 더 클까?'], steps: [
          ['The relative frequencies are $\\frac{10}{40} = 0.25$ for group A and $\\frac{8}{25} = 0.32$ for group B.', '상대도수는 A 집단이 $\\frac{10}{40} = 0.25$, B 집단이 $\\frac{8}{25} = 0.32$이다.'],
          ['Group A has more students in this class, but group B has a larger share of its students there.', '이 계급의 학생 수는 A 집단이 더 많지만, 전체에서 차지하는 비율은 B 집단이 더 크다.'],
        ] },
        { kind: 'p', s: [
          ['A graph of relative frequencies, drawn like a frequency polygon, puts both groups on one scale so that their shapes can be compared.', '상대도수의 분포를 도수분포다각형 모양으로 나타낸 그래프는 두 집단을 같은 기준으로 그려서 분포의 모양을 비교할 수 있게 해 준다.'],
        ] },
        { kind: 'figure', w: 320, h: 195, caption: ['Relative frequencies of daily exercise times in minutes for group A ($40$ students, dashed) and group B ($25$ students, solid).', 'A 집단(학생 $40$명, 점선)과 B 집단(학생 $25$명, 실선)의 하루 운동 시간(분)에 대한 상대도수의 분포를 나타낸 그래프.'], svg: `
          <line class="soft" x1="40" y1="130" x2="296" y2="130"/>
          <line class="soft" x1="40" y1="90" x2="296" y2="90"/>
          <line class="soft" x1="40" y1="50" x2="296" y2="50"/>
          <polyline class="ln dash none" points="56,170 88,150 120,110 152,50 184,70 216,90 248,150 280,170"/>
          <polyline class="ln acc none" points="56,170 88,154 120,122 152,74 184,42 216,90 248,138 280,170"/>
          <line class="ln" x1="40" y1="170" x2="300" y2="170"/>
          <line class="ln" x1="40" y1="170" x2="40" y2="30"/>
          <text class="lbl" x="144" y="46" text-anchor="end">A</text>
          <text class="lbl acc" x="192" y="40" text-anchor="start">B</text>
          <text class="sm" x="34" y="134" text-anchor="end">0.1</text>
          <text class="sm" x="34" y="94" text-anchor="end">0.2</text>
          <text class="sm" x="34" y="54" text-anchor="end">0.3</text>
          <text class="sm" x="40" y="186" text-anchor="middle">0</text>
          <text class="sm" x="72" y="186" text-anchor="middle">10</text>
          <text class="sm" x="104" y="186" text-anchor="middle">20</text>
          <text class="sm" x="136" y="186" text-anchor="middle">30</text>
          <text class="sm" x="168" y="186" text-anchor="middle">40</text>
          <text class="sm" x="200" y="186" text-anchor="middle">50</text>
          <text class="sm" x="232" y="186" text-anchor="middle">60</text>
          <text class="sm" x="264" y="186" text-anchor="middle">70</text>
          <text class="sm" x="296" y="186" text-anchor="middle">80</text>` },
        { kind: 'check', q: ['From the graph, which group has a larger share of students who exercise $40$ minutes or more?', '그래프에서 하루에 $40$분 이상 운동하는 학생의 비율은 어느 집단이 더 클까?'], a: [
          ['Group B: its relative frequencies from $40$ minutes up add to $0.32 + 0.2 + 0.08 = 0.6$, against $0.25 + 0.2 + 0.05 = 0.5$ for group A.', 'B 집단이다: B 집단의 $40$분 이상인 계급의 상대도수의 합은 $0.32 + 0.2 + 0.08 = 0.6$이고, A 집단은 $0.25 + 0.2 + 0.05 = 0.5$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['data value', '변량'],
    ['representative value', '대푯값'],
    ['mean', '평균'],
    ['median', '중앙값'],
    ['mode', '최빈값'],
    ['outlier', '이상값'],
    ['stem-and-leaf plot', '줄기와 잎 그림'],
    ['stem', '줄기'],
    ['leaf', '잎'],
    ['class', '계급'],
    ['class width', '계급의 크기'],
    ['frequency', '도수'],
    ['frequency table', '도수분포표'],
    ['histogram', '히스토그램'],
    ['frequency polygon', '도수분포다각형'],
    ['relative frequency', '상대도수'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 6, Unit 8: Data Sets and Distributions', url: 'https://im.kendallhunt.com/MS/students/1/8/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 5.5 Averages and Probability', url: 'https://openstax.org/books/prealgebra-2e/pages/5-5-averages-and-probability', licence: 'CC BY-NC-SA 4.0' },
  ],
};
