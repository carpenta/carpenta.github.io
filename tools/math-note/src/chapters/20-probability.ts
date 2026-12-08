import type { Chapter } from '../types';

// Written for Math Note. Tree diagrams, the coin-and-die sample space and the 0-to-1 scale are adapted from
// IM 6–8 Math, Grade 7, Unit 8 (CC BY 4.0). Further study: OpenStax Prealgebra 2e 5.5.
export const chapter: Chapter = {
  id: 'probability',
  bigIdea: [
    'How can we count the ways something can happen without listing them all, and turn that count into a number that says how likely it is?',
    '어떤 일이 일어나는 경우를 일일이 나열하지 않고 세는 방법과, 그 수로 일어날 가능성을 나타내는 방법은 무엇일까?',
  ],
  sections: [
    {
      title: ['Counting outcomes: the sum rule and the product rule', '경우의 수: 합의 법칙과 곱의 법칙'],
      blocks: [
        { kind: 'p', s: [
          ['A result of an experiment or observation that can be repeated under the same conditions is called an **event**.', '같은 조건에서 반복할 수 있는 실험이나 관찰에서 나타나는 결과를 **사건**이라고 한다.'],
          ['The number of ways an event can happen is called its **number of outcomes**.', '어떤 사건이 일어나는 가짓수를 그 사건이 일어나는 **경우의 수**라고 한다.'],
          ['When you roll a die, “an even number comes up” is an event, and its number of outcomes is $3$: $2$, $4$ or $6$.', '주사위 한 개를 던질 때 “짝수의 눈이 나온다”는 사건이고, 그 경우는 $2$, $4$, $6$이므로 경우의 수는 $3$이다.'],
          ['A shelf holds $3$ novels and $4$ comic books, so you can take one book in $3 + 4 = 7$ ways.', '책꽂이에 소설책 $3$권과 만화책 $4$권이 있으므로, 이 중 한 권을 꺼내는 경우의 수는 $3 + 4 = 7$이다.'],
          ['This is the **sum rule**: when two events cannot happen at the same time, the ways for one or the other add up.', '이처럼 두 사건이 동시에 일어나지 않을 때 어느 한 사건이 일어나는 경우의 수가 각 경우의 수의 합이 된다는 것을 **합의 법칙**이라고 한다.'],
        ] },
        { kind: 'math', lines: ['A: m \\text{ ways}, B: n \\text{ ways, never at the same time}', '(\\text{ways for } A \\text{ or } B) = m + n'] },
        { kind: 'why', s: [
          ['Adding is right only when the two events share no outcome.', '두 사건에 겹치는 경우가 없을 때에만 더하는 것이 맞다.'],
          ['On a die, “even” happens in $3$ ways and “a multiple of $3$” in $2$ ways.', '주사위에서 “짝수의 눈”이 나오는 경우는 $3$가지, “$3$의 배수의 눈”이 나오는 경우는 $2$가지이다.'],
          ['But “even or a multiple of $3$” happens in only $4$ ways, not $3 + 2 = 5$, because $6$ is in both lists and would be counted twice.', '하지만 $6$이 두 사건에 모두 들어 있어 두 번 세어지므로, “짝수 또는 $3$의 배수의 눈”이 나오는 경우는 $3 + 2 = 5$가지가 아니라 $4$가지뿐이다.'],
        ] },
        { kind: 'p', s: [
          ['Now choose one of $3$ shirts and one of $2$ pairs of pants, and show every outfit in a **tree diagram**.', '이번에는 셔츠 $3$벌과 바지 $2$벌 중에서 하나씩 골라 입는 경우를 **수형도**로 나타내 보자.'],
        ] },
        { kind: 'figure', w: 250, h: 210, caption: ['Each of the $3$ shirts has the same $2$ branches, so the tree ends in $3 × 2 = 6$ outfits.', '셔츠 $3$벌마다 똑같이 $2$개의 가지가 뻗으므로 수형도의 끝에는 $3 × 2 = 6$가지 옷차림이 나온다.'], svg: `
          <text class="sm" x="90" y="20" text-anchor="middle">shirt</text>
          <text class="sm" x="170" y="20" text-anchor="middle">pants</text>
          <text class="sm" x="222" y="20" text-anchor="middle">outfit</text>
          <circle class="dot" cx="20" cy="115" r="3"/>
          <line class="ln" x1="23" y1="115" x2="82" y2="57"/>
          <line class="ln" x1="23" y1="115" x2="82" y2="115"/>
          <line class="ln" x1="23" y1="115" x2="82" y2="173"/>
          <text class="lbl" x="90" y="60" text-anchor="middle">A</text>
          <text class="lbl" x="90" y="120" text-anchor="middle">B</text>
          <text class="lbl" x="90" y="180" text-anchor="middle">C</text>
          <line class="ln" x1="98" y1="55" x2="160" y2="42"/>
          <line class="ln" x1="98" y1="55" x2="160" y2="68"/>
          <line class="ln" x1="98" y1="115" x2="160" y2="102"/>
          <line class="ln" x1="98" y1="115" x2="160" y2="128"/>
          <line class="ln" x1="98" y1="175" x2="160" y2="162"/>
          <line class="ln" x1="98" y1="175" x2="160" y2="188"/>
          <text class="lbl" x="170" y="45" text-anchor="middle">1</text>
          <text class="lbl" x="170" y="75" text-anchor="middle">2</text>
          <text class="lbl" x="170" y="105" text-anchor="middle">1</text>
          <text class="lbl" x="170" y="135" text-anchor="middle">2</text>
          <text class="lbl" x="170" y="165" text-anchor="middle">1</text>
          <text class="lbl" x="170" y="195" text-anchor="middle">2</text>
          <text class="sm acc" x="222" y="45" text-anchor="middle">A1</text>
          <text class="sm acc" x="222" y="75" text-anchor="middle">A2</text>
          <text class="sm acc" x="222" y="105" text-anchor="middle">B1</text>
          <text class="sm acc" x="222" y="135" text-anchor="middle">B2</text>
          <text class="sm acc" x="222" y="165" text-anchor="middle">C1</text>
          <text class="sm acc" x="222" y="195" text-anchor="middle">C2</text>` },
        { kind: 'why', s: [
          ['Each of the $3$ shirts leads to the same $2$ choices of pants, so the tree ends in $3$ groups of $2$ branches.', '셔츠 $3$벌 각각에 대하여 바지를 고르는 경우가 똑같이 $2$가지이므로, 수형도의 끝에는 $2$개씩 묶인 가지가 $3$묶음 생긴다.'],
          ['Counting equal groups is multiplication, so there are $3 × 2 = 6$ outfits.', '같은 크기의 묶음을 세는 것은 곱셈이므로 옷을 입는 경우의 수는 $3 × 2 = 6$이다.'],
          ['We can multiply only because the second count is the same whatever the first choice was.', '첫 번째에 무엇을 고르든 그 각각에 대하여 두 번째 경우의 수가 같기 때문에 곱할 수 있는 것이다.'],
        ] },
        { kind: 'p', s: [
          ['This is the **product rule**: when each way for the first event comes with the same number of ways for the second, multiply.', '이처럼 첫 번째 사건이 일어나는 각각의 경우에 대하여 두 번째 사건이 일어나는 경우의 수가 같을 때 두 경우의 수를 곱하는 것을 **곱의 법칙**이라고 한다.'],
        ] },
        { kind: 'math', lines: ['A: m \\text{ ways, and for each of them } B: n \\text{ ways}', '(\\text{ways for } A \\text{ and } B) = m × n'] },
        { kind: 'check', q: ['A snack shop sells $4$ kinds of kimbap and $3$ kinds of drinks; how many ways are there to buy one item, and to buy one of each?', '분식점에서 김밥 $4$종류와 음료 $3$종류를 판다. 김밥이나 음료 중 하나만 사는 경우의 수와 김밥과 음료를 하나씩 사는 경우의 수를 각각 구하여라.'], a: [
          ['One item: $4 + 3 = 7$ ways by the sum rule; one of each: $4 × 3 = 12$ ways by the product rule.', '하나만 사는 경우의 수는 합의 법칙에 따라 $4 + 3 = 7$이고, 하나씩 사는 경우의 수는 곱의 법칙에 따라 $4 × 3 = 12$이다.'],
        ] },
      ],
    },
    {
      title: ['Lining up, choosing representatives and making numbers', '한 줄로 세우기, 대표 뽑기, 자연수 만들기'],
      blocks: [
        { kind: 'p', s: [
          ['In how many ways can $4$ students A, B, C and D stand in a line?', '학생 A, B, C, D $4$명을 한 줄로 세우는 경우의 수를 구해 보자.'],
          ['Any of the $4$ can stand first, then any of the $3$ left, then either of the $2$ left, and the last one goes last.', '첫째 자리에는 $4$명 중 누구나, 둘째 자리에는 남은 $3$명 중 한 명, 셋째 자리에는 남은 $2$명 중 한 명, 마지막 자리에는 남은 $1$명이 설 수 있다.'],
          ['By the product rule there are $4 × 3 × 2 × 1 = 24$ ways.', '곱의 법칙에 따라 경우의 수는 $4 × 3 × 2 × 1 = 24$이다.'],
        ] },
        { kind: 'why', s: [
          ['Each place is filled from the people not yet standing, so the number of choices drops by one at each place.', '각 자리는 아직 서지 않은 사람 중에서 채우므로, 자리를 하나 채울 때마다 고를 수 있는 사람이 한 명씩 줄어든다.'],
          ['Who stood first changes who is left, but not how many are left, so the product rule applies.', '앞자리에 누가 섰는지에 따라 남은 사람은 달라지지만 남은 사람의 수는 같으므로 곱의 법칙을 쓸 수 있다.'],
          ['To line up only $2$ of the $n$ people, stop after two places: $n × (n - 1)$ ways.', '$n$명 중 $2$명만 뽑아 한 줄로 세울 때는 두 자리까지만 채우면 되므로 경우의 수는 $n × (n - 1)$이다.'],
        ] },
        { kind: 'math', lines: ['(\\text{ways to line up } n \\text{ people}) = n × (n - 1) × (n - 2) × ⋯ × 2 × 1', '(\\text{ways to line up 2 of } n \\text{ people}) = n × (n - 1)'] },
        { kind: 'p', s: [
          ['Choosing a president and a vice president from $5$ students is lining up $2$ of them, so there are $5 × 4 = 20$ ways.', '학생 $5$명 중에서 회장 $1$명과 부회장 $1$명을 뽑는 것은 $2$명을 뽑아 한 줄로 세우는 것과 같으므로 경우의 수는 $5 × 4 = 20$이다.'],
          ['But choosing $2$ representatives with the same role gives only $20 ÷ 2 = 10$ ways.', '그러나 자격이 같은 대표 $2$명을 뽑는 경우의 수는 $20 ÷ 2 = 10$이다.'],
        ] },
        { kind: 'why', s: [
          ['In those $20$ ways, every pair appears twice: A as president with B as vice president, and B as president with A as vice president.', '앞의 $20$가지에는 A가 회장, B가 부회장인 경우와 B가 회장, A가 부회장인 경우처럼 모든 짝이 두 번씩 들어 있다.'],
          ['When the two roles are the same, those two orders are one choice, so we divide by $2$.', '두 사람의 자격이 같으면 이 두 경우는 같은 하나의 경우이므로 $2$로 나눈다.'],
        ] },
        { kind: 'p', s: [
          ['Two of the cards $1, 2, 3, 4$ make $4 × 3 = 12$ two-digit numbers: $4$ choices for the tens digit, then $3$ for the ones.', '$1, 2, 3, 4$가 각각 적힌 카드 중 $2$장으로 두 자리 자연수를 만들면, 십의 자리에 $4$가지, 일의 자리에 남은 $3$가지가 올 수 있으므로 $4 × 3 = 12$개이다.'],
        ] },
        { kind: 'why', s: [
          ['With the cards $0, 1, 2, 3$, the tens digit cannot be $0$, because $03$ is really the one-digit number $3$.', '카드가 $0, 1, 2, 3$이라면 $03$은 실제로 한 자리 수 $3$이므로 $0$은 십의 자리에 올 수 없다.'],
          ['So the tens digit has $3$ choices, and the ones digit again has $3$, since $0$ can now be used: $3 × 3 = 9$ numbers.', '그래서 십의 자리에는 $3$가지, 일의 자리에는 $0$을 포함하여 남은 $3$가지가 올 수 있으므로 $3 × 3 = 9$개이다.'],
        ] },
        { kind: 'example', q: ['Using three of the five cards $0, 1, 2, 3, 4$, how many three-digit numbers can you make?', '$0, 1, 2, 3, 4$가 각각 적힌 카드 $5$장 중에서 $3$장을 뽑아 만들 수 있는 세 자리 자연수는 몇 개일까?'], steps: [
          ['The hundreds digit cannot be $0$, so it has $4$ choices, and the tens digit can be any of the $4$ cards left, now including $0$.', '백의 자리에는 $0$이 올 수 없으므로 $4$가지, 십의 자리에는 $0$을 포함하여 남은 $4$가지가 올 수 있다.'],
          ['The ones digit can be any of the $3$ cards left, so there are $4 × 4 × 3 = 48$ numbers.', '일의 자리에는 남은 $3$가지가 올 수 있으므로 모두 $4 × 4 × 3 = 48$개이다.'],
        ] },
      ],
    },
    {
      title: ['What a probability is', '확률의 뜻과 성질'],
      blocks: [
        { kind: 'p', s: [
          ['Toss a coin many times, and the **relative frequency** of heads gets closer and closer to $0.5$.', '동전을 여러 번 던지면 앞면이 나오는 **상대도수**는 $0.5$에 점점 가까워진다.'],
          ['When the relative frequency of an event settles near a fixed number like this, that number is called the **probability** of the event.', '이처럼 어떤 사건이 일어나는 상대도수가 일정한 값에 가까워질 때, 이 값을 그 사건이 일어날 **확률**이라고 한다.'],
          ['If all $n$ outcomes are equally likely and $A$ happens in $a$ of them, the probability of $A$ is $p = \\frac{a}{n}$.', '각 경우가 일어날 가능성이 모두 같을 때, 모든 경우의 수가 $n$이고 사건 $A$가 일어나는 경우의 수가 $a$이면 사건 $A$가 일어날 확률은 $p = \\frac{a}{n}$이다.'],
        ] },
        { kind: 'math', lines: ['p = \\frac{\\text{number of outcomes for } A}{\\text{number of all outcomes}} = \\frac{a}{n}'] },
        { kind: 'why', s: [
          ['A spinner that is $\\frac{3}{4}$ red (R) and the rest blue (B) has $2$ colours, but red’s probability is not $\\frac{1}{2}$, since the colours are not equally likely.', '회전판의 $\\frac{3}{4}$이 빨간색(R), 나머지가 파란색(B)이면 색은 $2$가지이지만, 두 색이 나올 가능성이 같지 않으므로 빨간색이 나올 확률은 $\\frac{1}{2}$이 아니다.'],
          ['Split the circle into $4$ equal parts instead: these are equally likely, and red holds $3$ of them, so its probability is $\\frac{3}{4}$.', '대신 원을 크기가 같은 $4$부분으로 나누면 각 부분이 나올 가능성은 같고, 그중 $3$부분이 빨간색이므로 확률은 $\\frac{3}{4}$이다.'],
          ['Before you divide two counts, always check that the outcomes you counted are equally likely.', '경우의 수를 나누기 전에, 센 경우들이 일어날 가능성이 모두 같은지 반드시 확인해야 한다.'],
        ] },
        { kind: 'figure', w: 140, h: 130, caption: ['Red (R) holds $3$ of the $4$ equal parts, so red has probability $\\frac{3}{4}$, not $\\frac{1}{2}$.', '빨간색(R)은 크기가 같은 $4$부분 중 $3$부분을 차지하므로, 빨간색이 나올 확률은 $\\frac{1}{2}$이 아니라 $\\frac{3}{4}$이다.'], svg: `
          <path class="fill" d="M70 65 L70 15 A50 50 0 1 1 20 65 Z"/>
          <circle class="ln none" cx="70" cy="65" r="50"/>
          <line class="ln" x1="70" y1="65" x2="70" y2="15"/>
          <line class="ln" x1="70" y1="65" x2="20" y2="65"/>
          <line class="ln dash" x1="70" y1="65" x2="120" y2="65"/>
          <line class="ln dash" x1="70" y1="65" x2="70" y2="115"/>
          <text class="lbl" x="91" y="49" text-anchor="middle">R</text>
          <text class="lbl" x="91" y="91" text-anchor="middle">R</text>
          <text class="lbl" x="49" y="91" text-anchor="middle">R</text>
          <text class="lbl" x="49" y="49" text-anchor="middle">B</text>` },
        { kind: 'why', s: [
          ['The count $a$ is at least $0$ and at most $n$, so $\\frac{a}{n}$ is never below $0$ or above $1$.', '경우의 수 $a$는 $0$ 이상 $n$ 이하이므로 $\\frac{a}{n}$은 $0$보다 작거나 $1$보다 클 수 없다.'],
          ['An event that must happen fills all $n$ outcomes, giving $\\frac{n}{n} = 1$, and one that cannot happen fills none, giving $\\frac{0}{n} = 0$.', '반드시 일어나는 사건은 $n$가지 모두에서 일어나므로 확률이 $\\frac{n}{n} = 1$이고, 절대로 일어나지 않는 사건은 일어나는 경우가 없으므로 확률이 $\\frac{0}{n} = 0$이다.'],
        ] },
        { kind: 'math', lines: ['0 ≤ p ≤ 1'] },
        { kind: 'check', q: ['Two coins are tossed; what is the probability of one head and one tail?', '동전 두 개를 동시에 던질 때, 앞면과 뒷면이 하나씩 나올 확률을 구하여라.'], a: [
          ['The coins are two different objects, so with H for heads and T for tails the $4$ equally likely outcomes are HH, HT, TH and TT.', '두 동전은 서로 다른 물체이므로, 앞면을 H, 뒷면을 T라고 하면 일어날 가능성이 같은 경우는 HH, HT, TH, TT의 $4$가지이다.'],
          ['HT and TH both have one of each, so the probability is $\\frac{2}{4} = \\frac{1}{2}$, not $\\frac{1}{3}$.', 'HT와 TH가 앞면과 뒷면이 하나씩 나오는 경우이므로 확률은 $\\frac{1}{3}$이 아니라 $\\frac{2}{4} = \\frac{1}{2}$이다.'],
        ] },
      ],
    },
    {
      title: ['When an event does not happen', '어떤 사건이 일어나지 않을 확률'],
      blocks: [
        { kind: 'p', s: [
          ['If the probability of rain tomorrow is $0.3$, the probability of no rain is $1 - 0.3 = 0.7$.', '내일 비가 올 확률이 $0.3$이면 비가 오지 않을 확률은 $1 - 0.3 = 0.7$이다.'],
          ['In general, if the probability that $A$ happens is $p$, the probability that $A$ does not happen is $1 - p$.', '일반적으로 사건 $A$가 일어날 확률이 $p$이면, 사건 $A$가 일어나지 않을 확률은 $1 - p$이다.'],
        ] },
        { kind: 'why', s: [
          ['Each outcome either makes $A$ happen or does not, never both.', '각 경우는 사건 $A$가 일어나는 경우이거나 일어나지 않는 경우 중 하나이고, 둘 다일 수는 없다.'],
          ['So if $A$ happens in $a$ of the $n$ outcomes, it fails to happen in the other $n - a$.', '그래서 $n$가지 중 $a$가지에서 사건 $A$가 일어나면, 나머지 $n - a$가지에서는 일어나지 않는다.'],
          ['The probability that $A$ does not happen is then $\\frac{n - a}{n} = 1 - \\frac{a}{n} = 1 - p$.', '따라서 사건 $A$가 일어나지 않을 확률은 $\\frac{n - a}{n} = 1 - \\frac{a}{n} = 1 - p$이다.'],
        ] },
        { kind: 'math', lines: ['(\\text{probability that } A \\text{ does not happen}) = 1 - p'] },
        { kind: 'p', s: [
          ['This rule makes “at least one” questions quick, because the opposite of “at least one head” is the single case “no heads at all”.', '“적어도 한 개는 앞면”의 반대는 “모두 뒷면”이라는 한 가지 경우뿐이므로, 이 성질을 쓰면 “적어도 하나”가 들어간 문제를 빠르게 풀 수 있다.'],
        ] },
        { kind: 'example', q: ['Three coins are tossed; what is the probability that at least one lands heads?', '동전 세 개를 동시에 던질 때, 적어도 한 개는 앞면이 나올 확률을 구하여라.'], steps: [
          ['By the product rule there are $2 × 2 × 2 = 8$ equally likely outcomes.', '곱의 법칙에 따라 일어날 가능성이 같은 모든 경우는 $2 × 2 × 2 = 8$가지이다.'],
          ['Only TTT has no heads, so the probability of no heads is $\\frac{1}{8}$.', '모두 뒷면이 나오는 경우는 TTT뿐이므로 그 확률은 $\\frac{1}{8}$이다.'],
          ['So the probability of at least one head is $1 - \\frac{1}{8} = \\frac{7}{8}$.', '따라서 적어도 한 개는 앞면이 나올 확률은 $1 - \\frac{1}{8} = \\frac{7}{8}$이다.'],
        ] },
        { kind: 'check', q: ['Two different dice are rolled; what is the probability that they show different numbers?', '서로 다른 두 주사위를 동시에 던질 때, 서로 다른 눈이 나올 확률을 구하여라.'], a: [
          ['There are $6 × 6 = 36$ outcomes, and the two dice match in $6$ of them, from $(1, 1)$ to $(6, 6)$.', '모든 경우의 수는 $6 × 6 = 36$이고, 같은 눈이 나오는 경우는 $(1, 1)$부터 $(6, 6)$까지 $6$가지이다.'],
          ['So the probability of different numbers is $1 - \\frac{6}{36} = 1 - \\frac{1}{6} = \\frac{5}{6}$.', '따라서 서로 다른 눈이 나올 확률은 $1 - \\frac{6}{36} = 1 - \\frac{1}{6} = \\frac{5}{6}$이다.'],
        ] },
      ],
    },
    {
      title: ['Adding and multiplying probabilities', '확률의 덧셈과 곱셈'],
      blocks: [
        { kind: 'p', s: [
          ['A bag holds $3$ red, $2$ blue and $5$ white balls, and you take one without looking.', '주머니에 빨간 공 $3$개, 파란 공 $2$개, 흰 공 $5$개가 들어 있고, 이 중에서 한 개를 보지 않고 꺼낸다.'],
          ['The ball cannot be red and blue at once, so the probability of red or blue is $\\frac{3}{10} + \\frac{2}{10} = \\frac{1}{2}$.', '꺼낸 공이 빨간 공이면서 동시에 파란 공일 수는 없으므로, 빨간 공 또는 파란 공일 확률은 $\\frac{3}{10} + \\frac{2}{10} = \\frac{1}{2}$이다.'],
          ['In general, if $A$ and $B$ have probabilities $p$ and $q$ and cannot happen at the same time, $A$ or $B$ has probability $p + q$.', '일반적으로 두 사건 $A$, $B$가 일어날 확률이 각각 $p$, $q$이고 두 사건이 동시에 일어나지 않으면, 사건 $A$ 또는 사건 $B$가 일어날 확률은 $p + q$이다.'],
        ] },
        { kind: 'why', s: [
          ['The $3$ red ways and the $2$ blue ways do not overlap, so by the sum rule there are $3 + 2$ ways out of $10$.', '빨간 공의 $3$가지와 파란 공의 $2$가지는 겹치지 않으므로, 합의 법칙에 따라 $10$가지 중 $3 + 2$가지이다.'],
          ['And $\\frac{3 + 2}{10}$ is exactly $\\frac{3}{10} + \\frac{2}{10}$.', '그리고 $\\frac{3 + 2}{10}$은 바로 $\\frac{3}{10} + \\frac{2}{10}$이다.'],
        ] },
        { kind: 'p', s: [
          ['Now toss a coin and roll a die: the probability of heads and a $6$ is $\\frac{1}{2} × \\frac{1}{6} = \\frac{1}{12}$.', '이번에는 동전과 주사위를 함께 던질 때, 동전은 앞면이 나오고 주사위는 $6$의 눈이 나올 확률은 $\\frac{1}{2} × \\frac{1}{6} = \\frac{1}{12}$이다.'],
          ['In general, if $A$ and $B$ do not affect each other, the probability that both happen is $p × q$.', '일반적으로 두 사건 $A$, $B$가 서로 영향을 끼치지 않을 때, 두 사건 $A$와 $B$가 동시에 일어날 확률은 $p × q$이다.'],
        ] },
        { kind: 'why', s: [
          ['By the product rule, a coin and a die give $2 × 6 = 12$ equally likely outcomes, and $1 × 1 = 1$ of them is heads with a $6$.', '곱의 법칙에 따라 동전과 주사위를 던질 때 일어날 가능성이 같은 경우는 $2 × 6 = 12$가지이고, 그중 앞면과 $6$의 눈이 나오는 경우는 $1 × 1 = 1$가지이다.'],
          ['So the probability is $\\frac{1 × 1}{2 × 6}$, which is exactly $\\frac{1}{2} × \\frac{1}{6}$.', '따라서 확률은 $\\frac{1 × 1}{2 × 6}$이고, 이는 바로 $\\frac{1}{2} × \\frac{1}{6}$이다.'],
          ['This works because the coin does not change the chances for the die: the two events do not affect each other.', '이렇게 곱할 수 있는 것은 동전의 결과가 주사위의 눈이 나올 가능성을 바꾸지 않기 때문, 즉 두 사건이 서로 영향을 끼치지 않기 때문이다.'],
        ] },
        { kind: 'math', lines: ['(\\text{probability of } A \\text{ or } B) = p + q', '(\\text{probability of } A \\text{ and } B) = p × q'] },
        { kind: 'example', q: ['From a bag of $3$ red and $2$ blue balls, you draw one ball and then another; what is the probability that both are red?', '빨간 공 $3$개와 파란 공 $2$개가 들어 있는 주머니에서 공을 한 개씩 두 번 꺼낼 때, 두 번 모두 빨간 공일 확률을 구하여라.'], steps: [
          ['If you put the first ball back, the bag is the same both times, so the probability is $\\frac{3}{5} × \\frac{3}{5} = \\frac{9}{25}$.', '첫 번째 공을 다시 넣으면 두 번 모두 주머니 속이 같으므로 확률은 $\\frac{3}{5} × \\frac{3}{5} = \\frac{9}{25}$이다.'],
          ['If you keep the first red ball out, $2$ of the $4$ balls left are red, so the probability is $\\frac{3}{5} × \\frac{2}{4} = \\frac{3}{10}$.', '첫 번째로 꺼낸 빨간 공을 다시 넣지 않으면 남은 $4$개 중 빨간 공은 $2$개이므로 확률은 $\\frac{3}{5} × \\frac{2}{4} = \\frac{3}{10}$이다.'],
          ['Check by counting: of the $5 × 4 = 20$ ordered draws, $3 × 2 = 6$ are both red, and $\\frac{6}{20} = \\frac{3}{10}$.', '세어서 확인하면, 순서대로 두 번 꺼내는 $5 × 4 = 20$가지 중 두 번 모두 빨간 공인 경우가 $3 × 2 = 6$가지이므로 $\\frac{6}{20} = \\frac{3}{10}$이다.'],
        ] },
        { kind: 'check', q: ['Minsu gets a question right with probability $\\frac{2}{3}$ and Jiwoo, working alone, with probability $\\frac{3}{4}$; find the probability that both are right and that at least one is.', '민수와 지우가 어떤 문제를 맞힐 확률이 각각 $\\frac{2}{3}$, $\\frac{3}{4}$이고 서로 영향을 끼치지 않을 때, 두 사람 모두 맞힐 확률과 적어도 한 사람은 맞힐 확률을 각각 구하여라.'], a: [
          ['Both right: $\\frac{2}{3} × \\frac{3}{4} = \\frac{1}{2}$.', '두 사람 모두 맞힐 확률은 $\\frac{2}{3} × \\frac{3}{4} = \\frac{1}{2}$이다.'],
          ['Both wrong: $\\frac{1}{3} × \\frac{1}{4} = \\frac{1}{12}$, so at least one is right with probability $1 - \\frac{1}{12} = \\frac{11}{12}$.', '두 사람 모두 틀릴 확률은 $\\frac{1}{3} × \\frac{1}{4} = \\frac{1}{12}$이므로, 적어도 한 사람은 맞힐 확률은 $1 - \\frac{1}{12} = \\frac{11}{12}$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['event', '사건'],
    ['number of outcomes', '경우의 수'],
    ['sum rule', '합의 법칙'],
    ['tree diagram', '수형도'],
    ['product rule', '곱의 법칙'],
    ['relative frequency', '상대도수'],
    ['probability', '확률'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 8: Probability and Sampling', url: 'https://im.kendallhunt.com/MS/students/2/8/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 5.5 Averages and Probability', url: 'https://openstax.org/books/prealgebra-2e/pages/5-5-averages-and-probability', licence: 'CC BY-NC-SA 4.0' },
  ],
};
