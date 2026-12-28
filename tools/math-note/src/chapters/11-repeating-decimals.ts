import type { Chapter } from '../types';

// Written for Math Note. The zooming number line for 2/11 and the subtraction that turns a repeating decimal into a
// fraction are adapted from IM 6–8 Math, Grade 8, Unit 8 (CC BY 4.0). Further study: OpenStax Prealgebra 2e 5.3, 7.1.
export const chapter: Chapter = {
  id: 'repeating-decimals',
  bigIdea: [
    'Every fraction becomes a decimal that either ends or repeats forever, and every such decimal can be turned back into a fraction.',
    '모든 분수는 끝나거나 끝없이 되풀이되는 소수가 되고, 그런 소수는 모두 다시 분수로 바꿀 수 있다.',
  ],
  sections: [
    {
      title: ['Terminating and non-terminating decimals', '유한소수와 무한소수'],
      blocks: [
        { kind: 'p', s: [
          ['To write a fraction as a decimal, divide its numerator by its denominator.', '분수를 소수로 나타내려면 분자를 분모로 나누면 된다.'],
          ['For $\\frac{3}{8}$ the division stops, $3 ÷ 8 = 0.375$, but for $\\frac{1}{3}$ it never does: $1 ÷ 3 = 0.333…$.', '$\\frac{3}{8}$은 $3 ÷ 8 = 0.375$로 나눗셈이 끝나지만, $\\frac{1}{3}$은 $1 ÷ 3 = 0.333…$으로 나눗셈이 끝나지 않는다.'],
          ['A decimal with only finitely many nonzero digits after the decimal point is a **terminating decimal**.', '소수점 아래에 0이 아닌 숫자가 유한 개인 소수를 **유한소수**라고 한다.'],
          ['A decimal with infinitely many nonzero digits after the decimal point is a **non-terminating decimal**.', '소수점 아래에 0이 아닌 숫자가 무한히 많은 소수를 **무한소수**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Each digit of a decimal tells you more exactly where the number sits on the number line.', '소수의 각 자리 숫자는 그 수가 수직선 위 어디에 있는지를 더 정확하게 알려 준다.'],
          ['The first digit of $\\frac{2}{11} = 0.1818…$ puts it between $0.1$ and $0.2$, and the next digit puts it between $0.18$ and $0.19$.', '$\\frac{2}{11} = 0.1818…$의 첫째 자리 숫자는 이 수를 $0.1$과 $0.2$ 사이에, 둘째 자리 숫자는 $0.18$과 $0.19$ 사이에 놓는다.'],
          ['A terminating decimal lands exactly on a mark after a few zooms, but $\\frac{2}{11}$ never does, so its digits never stop.', '유한소수는 몇 번 확대하면 눈금에 정확히 놓이지만, $\\frac{2}{11}$는 결코 그렇지 않으므로 숫자가 끝없이 이어진다.'],
        ] },
        { kind: 'figure', w: 320, h: 130, caption: ['Zooming in on $\\frac{2}{11}$: it lies between $0.1$ and $0.2$, then between $0.18$ and $0.19$.', '$\\frac{2}{11}$를 확대해 보면 이 수는 $0.1$과 $0.2$ 사이에, 다시 $0.18$과 $0.19$ 사이에 있다.'], svg: `
          <line class="ln" x1="20" y1="30" x2="300" y2="30"/>
          <line class="ln" x1="20" y1="25" x2="20" y2="35"/><line class="ln" x1="48" y1="25" x2="48" y2="35"/>
          <line class="ln" x1="76" y1="25" x2="76" y2="35"/><line class="ln" x1="104" y1="25" x2="104" y2="35"/>
          <line class="ln" x1="132" y1="25" x2="132" y2="35"/><line class="ln" x1="160" y1="25" x2="160" y2="35"/>
          <line class="ln" x1="188" y1="25" x2="188" y2="35"/><line class="ln" x1="216" y1="25" x2="216" y2="35"/>
          <line class="ln" x1="244" y1="25" x2="244" y2="35"/><line class="ln" x1="272" y1="25" x2="272" y2="35"/>
          <line class="ln" x1="300" y1="25" x2="300" y2="35"/>
          <line class="ln acc" x1="48" y1="30" x2="76" y2="30"/>
          <circle class="dot acc" cx="71" cy="30" r="3"/>
          <text class="sm acc" x="71" y="19" text-anchor="middle">2/11</text>
          <text class="sm" x="20" y="48" text-anchor="middle">0</text>
          <text class="sm" x="48" y="48" text-anchor="middle">0.1</text>
          <text class="sm" x="76" y="48" text-anchor="middle">0.2</text>
          <text class="sm" x="300" y="48" text-anchor="middle">1</text>
          <line class="soft dash" x1="48" y1="53" x2="20" y2="92"/>
          <line class="soft dash" x1="76" y1="53" x2="300" y2="92"/>
          <line class="ln" x1="20" y1="100" x2="300" y2="100"/>
          <line class="ln" x1="20" y1="95" x2="20" y2="105"/><line class="ln" x1="48" y1="95" x2="48" y2="105"/>
          <line class="ln" x1="76" y1="95" x2="76" y2="105"/><line class="ln" x1="104" y1="95" x2="104" y2="105"/>
          <line class="ln" x1="132" y1="95" x2="132" y2="105"/><line class="ln" x1="160" y1="95" x2="160" y2="105"/>
          <line class="ln" x1="188" y1="95" x2="188" y2="105"/><line class="ln" x1="216" y1="95" x2="216" y2="105"/>
          <line class="ln" x1="244" y1="95" x2="244" y2="105"/><line class="ln" x1="272" y1="95" x2="272" y2="105"/>
          <line class="ln" x1="300" y1="95" x2="300" y2="105"/>
          <line class="ln acc" x1="244" y1="100" x2="272" y2="100"/>
          <circle class="dot acc" cx="249" cy="100" r="3"/>
          <text class="sm" x="20" y="118" text-anchor="middle">0.1</text>
          <text class="sm" x="244" y="118" text-anchor="middle">0.18</text>
          <text class="sm" x="272" y="118" text-anchor="middle">0.19</text>
          <text class="sm" x="300" y="118" text-anchor="middle">0.2</text>` },
        { kind: 'example', q: ['Write $\\frac{7}{20}$ and $\\frac{5}{6}$ as decimals, and say which one terminates.', '$\\frac{7}{20}$과 $\\frac{5}{6}$를 소수로 나타내고, 어느 것이 유한소수인지 말하여라.'], steps: [
          ['$7 ÷ 20 = 0.35$, so $\\frac{7}{20}$ is a terminating decimal.', '$7 ÷ 20 = 0.35$이므로 $\\frac{7}{20}$은 유한소수이다.'],
          ['$5 ÷ 6 = 0.8333…$: after the $8$ the remainder is always $2$, so the $3$s never stop and $\\frac{5}{6}$ is a non-terminating decimal.', '$5 ÷ 6 = 0.8333…$이다. $8$ 다음부터는 나머지가 늘 $2$여서 $3$이 끝없이 이어지므로 $\\frac{5}{6}$는 무한소수이다.'],
        ] },
      ],
    },
    {
      title: ['Repeating decimals and the repetend', '순환소수와 순환마디'],
      blocks: [
        { kind: 'p', s: [
          ['A non-terminating decimal in which a block of digits repeats forever from some place on is a **repeating decimal**.', '소수점 아래의 어떤 자리부터 일정한 숫자의 배열이 한없이 되풀이되는 무한소수를 **순환소수**라고 한다.'],
          ['The shortest block that repeats is its **repetend**: the repetend of $0.121212…$ is $12$, not $1212$.', '되풀이되는 가장 짧은 한 부분을 **순환마디**라고 한다. $0.121212…$의 순환마디는 $1212$가 아니라 $12$이다.'],
          ['In this book we draw a bar over the repetend: $0.1818… = 0.\\overline{18}$ and $0.8333… = 0.8\\overline{3}$.', '이 책에서는 순환마디 위에 선을 그어 나타낸다. $0.1818… = 0.\\overline{18}$, $0.8333… = 0.8\\overline{3}$이다.'],
          ['Korean textbooks put a dot over the first and the last digit of the repetend instead, so $0.\\overline{125}$ gets dots over its $1$ and its $5$.', '우리나라 교과서에서는 그 대신 순환마디의 처음과 끝 숫자 위에 점을 찍는다. 그래서 $0.\\overline{125}$는 $1$과 $5$ 위에 점을 찍어 나타낸다.'],
          ['The repetend starts where the repeating starts, so $0.3555… = 0.3\\overline{5}$, not $0.\\overline{35}$.', '순환마디는 되풀이가 시작되는 곳부터이므로 $0.3555…$는 $0.\\overline{35}$가 아니라 $0.3\\overline{5}$이다.'],
        ] },
        { kind: 'p', s: [
          ['Here is $1 ÷ 7$ by long division, one step per line: each line divides the last remainder times $10$ by $7$.', '다음은 $1 ÷ 7$을 한 줄에 한 단계씩 나눈 것이다. 각 줄에서는 앞의 나머지에 $10$을 곱한 수를 $7$로 나눈다.'],
        ] },
        { kind: 'math', lines: ['10 = 7 × 1 + 3', '30 = 7 × 4 + 2', '20 = 7 × 2 + 6', '60 = 7 × 8 + 4', '40 = 7 × 5 + 5', '50 = 7 × 7 + 1', '\\frac{1}{7} = 0.142857142857… = 0.\\overline{142857}'] },
        { kind: 'why', s: [
          ['Why must the decimal of a fraction repeat if it never ends?', '분수를 나타낸 소수가 끝나지 않는다면 왜 반드시 되풀이될까?'],
          ['Dividing by $7$ leaves a remainder at each step, and it can only be $0, 1, 2, 3, 4, 5$ or $6$.', '$7$로 나누면 단계마다 나머지가 생기는데, 나머지는 $0, 1, 2, 3, 4, 5, 6$ 중 하나뿐이다.'],
          ['A remainder of $0$ ends the division, so a decimal that never ends uses only the other six.', '나머지가 $0$이면 나눗셈이 끝나므로, 끝나지 않는 소수에서는 나머지 여섯 가지만 나온다.'],
          ['So by the seventh step some remainder has come back, and from there the division repeats the same steps.', '그래서 일곱째 단계까지는 어떤 나머지가 반드시 다시 나오고, 그때부터 나눗셈은 같은 과정을 되풀이한다.'],
          ['The quotients $1, 4, 2, 8, 5, 7$ then come back in the same order, which is why $\\frac{1}{7} = 0.\\overline{142857}$.', '그러면 몫 $1, 4, 2, 8, 5, 7$이 같은 순서로 다시 나오므로 $\\frac{1}{7} = 0.\\overline{142857}$이 된다.'],
          ['For any denominator $n$, a remainder other than $0$ can take only $n - 1$ values, so every fraction gives a decimal that ends or repeats.', '어떤 분모 $n$이라도 $0$이 아닌 나머지는 $n - 1$가지뿐이므로, 모든 분수는 끝나거나 되풀이되는 소수가 된다.'],
        ] },
        { kind: 'example', q: ['Write $\\frac{5}{12}$ as a repeating decimal and name its repetend.', '$\\frac{5}{12}$를 순환소수로 나타내고 순환마디를 말하여라.'], steps: [
          ['The first two steps give the digits $4$ and $1$ with remainders $2$ and $8$, and then $80 = 12 × 6 + 8$ repeats forever.', '처음 두 단계에서 몫 $4$와 $1$, 나머지 $2$와 $8$이 나오고, 그다음에는 $80 = 12 × 6 + 8$이 끝없이 되풀이된다.'],
          ['So $\\frac{5}{12} = 0.41666… = 0.41\\overline{6}$, and its repetend is $6$.', '따라서 $\\frac{5}{12} = 0.41666… = 0.41\\overline{6}$이고 순환마디는 $6$이다.'],
        ] },
        { kind: 'check', q: ['Write $0.272727…$ and $1.2343434…$ with a bar over the repetend.', '$0.272727…$과 $1.2343434…$를 순환마디 위에 선을 그어 나타내어라.'], a: [
          ['$0.272727… = 0.\\overline{27}$ and $1.2343434… = 1.2\\overline{34}$.', '$0.272727… = 0.\\overline{27}$이고 $1.2343434… = 1.2\\overline{34}$이다.'],
        ] },
      ],
    },
    {
      title: ['Which fractions terminate?', '유한소수로 나타낼 수 있는 분수'],
      blocks: [
        { kind: 'p', s: [
          ['A terminating decimal can be written as a fraction whose denominator is a power of $10$: $0.375 = \\frac{375}{1000}$.', '유한소수는 분모가 $10$의 거듭제곱인 분수로 나타낼 수 있다. 예를 들어 $0.375 = \\frac{375}{1000}$이다.'],
          ['Since $10 = 2 × 5$, powers of $10$ such as $100 = 2^2 × 5^2$ have no prime factors except $2$ and $5$.', '$10 = 2 × 5$이므로 $100 = 2^2 × 5^2$처럼 $10$의 거듭제곱에는 $2$와 $5$ 외의 소인수가 없다.'],
          ['A fraction is in **lowest terms** when its numerator and denominator are relatively prime.', '분자와 분모가 서로소인 분수를 **기약분수**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Take a fraction in lowest terms whose denominator has only $2$s and $5$s, such as $\\frac{3}{40} = \\frac{3}{2^3 × 5}$.', '분모의 소인수가 $2$와 $5$뿐인 기약분수, 예를 들어 $\\frac{3}{40} = \\frac{3}{2^3 × 5}$을 생각해 보자.'],
          ['Multiply the top and the bottom by $5^2$ to even up the $2$s and $5$s: $\\frac{3 × 5^2}{2^3 × 5^3} = \\frac{75}{1000} = 0.075$.', '$2$와 $5$의 개수가 같아지도록 분자와 분모에 $5^2$을 곱하면 $\\frac{3 × 5^2}{2^3 × 5^3} = \\frac{75}{1000} = 0.075$이다.'],
          ['This always works, so such a fraction is always a terminating decimal.', '이 방법은 언제나 통하므로 이런 분수는 언제나 유한소수가 된다.'],
          ['Now suppose the denominator has another prime factor, like the $3$ in $\\frac{1}{6}$.', '이제 분모에 다른 소인수가 있다고 하자. $\\frac{1}{6}$의 $3$이 그런 예이다.'],
          ['If $\\frac{1}{6} = \\frac{a}{10^k}$ for some natural numbers $a$ and $k$, then $10^k = 6 × a$ would have the prime factor $3$.', '만약 어떤 자연수 $a$, $k$에 대하여 $\\frac{1}{6} = \\frac{a}{10^k}$라면 $10^k = 6 × a$이므로 $10^k$은 소인수 $3$을 가져야 한다.'],
          ['But a power of $10$ has no prime factors except $2$ and $5$, so $\\frac{1}{6}$ can never be a terminating decimal.', '하지만 $10$의 거듭제곱에는 $2$와 $5$ 외의 소인수가 없으므로 $\\frac{1}{6}$은 결코 유한소수가 될 수 없다.'],
        ] },
        { kind: 'math', lines: ['\\frac{7}{20} = \\frac{7}{2^2 × 5} = 0.35', '\\frac{7}{30} = \\frac{7}{2 × 3 × 5} = 0.2333… = 0.2\\overline{3}'] },
        { kind: 'p', s: [
          ['So reduce a fraction to lowest terms and factor its denominator: only $2$s and $5$s means it terminates, and any other prime means it repeats.','그러므로 분수를 기약분수로 고친 다음 분모를 소인수분해한다. 분모의 소인수가 $2$나 $5$뿐이면 유한소수가 되고, 그렇지 않으면 순환소수가 된다.'],
          ['Reducing first matters: $\\frac{3}{12} = \\frac{1}{4} = 0.25$ terminates even though $12$ has the prime factor $3$.', '먼저 약분하는 것이 중요하다. $12$에는 소인수 $3$이 있지만 $\\frac{3}{12} = \\frac{1}{4} = 0.25$는 유한소수이다.'],
        ] },
        { kind: 'example', q: ['Which of $\\frac{21}{60}$ and $\\frac{5}{42}$ is a terminating decimal?', '$\\frac{21}{60}$과 $\\frac{5}{42}$ 중에서 유한소수로 나타낼 수 있는 것은 어느 것일까?'], steps: [
          ['$\\frac{21}{60} = \\frac{7}{20} = \\frac{7}{2^2 × 5}$, so it terminates: it is $0.35$.', '$\\frac{21}{60} = \\frac{7}{20} = \\frac{7}{2^2 × 5}$이므로 유한소수이고, 그 값은 $0.35$이다.'],
          ['$\\frac{5}{42}$ is already in lowest terms and $42 = 2 × 3 × 7$, so it does not terminate.', '$\\frac{5}{42}$는 이미 기약분수이고 $42 = 2 × 3 × 7$이므로 유한소수가 아니다.'],
        ] },
        { kind: 'check', q: ['What is the smallest natural number $a$ that makes $\\frac{a}{84}$ a terminating decimal?', '$\\frac{a}{84}$를 유한소수가 되게 하는 가장 작은 자연수 $a$는 무엇일까?'], a: [
          ['$84 = 2^2 × 3 × 7$, so $a$ must cancel both the $3$ and the $7$: it must be a multiple of $21$.', '$84 = 2^2 × 3 × 7$이므로 $a$가 $3$과 $7$을 모두 약분해야 한다. 즉 $a$는 $21$의 배수여야 한다.'],
          ['The smallest is $a = 21$, and indeed $\\frac{21}{84} = \\frac{1}{4} = 0.25$.', '가장 작은 수는 $a = 21$이고, 실제로 $\\frac{21}{84} = \\frac{1}{4} = 0.25$이다.'],
        ] },
      ],
    },
    {
      title: ['From a repeating decimal back to a fraction', '순환소수를 분수로 나타내기'],
      blocks: [
        { kind: 'p', s: [
          ['Let $x = 0.\\overline{18} = 0.181818…$, whose repetend has two digits.', '$x = 0.\\overline{18} = 0.181818…$이라 하자. 순환마디는 두 자리이다.'],
          ['Multiplying by $100$ moves the decimal point two places, exactly one repetend: $100x = 18.181818…$.', '$100$을 곱하면 소수점이 두 자리, 즉 순환마디 하나만큼 옮겨져서 $100x = 18.181818…$이 된다.'],
        ] },
        { kind: 'math', lines: ['100x = 18.181818…', 'x = 0.181818…', '100x - x = 18', '99x = 18, x = \\frac{18}{99} = \\frac{2}{11}'] },
        { kind: 'why', s: [
          ['After the decimal point, $100x$ and $x$ have exactly the same endless tail, $0.181818…$.', '소수점 아래에서 $100x$와 $x$는 끝없이 이어지는 똑같은 꼬리 $0.181818…$을 가진다.'],
          ['When we subtract, the two tails cancel completely, and only whole numbers are left.', '빼면 두 꼬리가 완전히 없어지고 정수만 남는다.'],
          ['So multiply by $10$, $100$ or $1000$ for a repetend of one, two or three digits: the tails line up after a shift of one repetend.', '그래서 순환마디가 한 자리, 두 자리, 세 자리이면 각각 $10$, $100$, $1000$을 곱한다. 순환마디 하나만큼 옮겨야 꼬리가 맞기 때문이다.'],
        ] },
        { kind: 'example', q: ['Write $0.1\\overline{6}$ as a fraction.', '$0.1\\overline{6}$을 분수로 나타내어라.'], steps: [
          ['Let $x = 0.1666…$; the $1$ does not repeat, so we look for two numbers with the same tail.', '$x = 0.1666…$이라 하자. $1$은 되풀이되지 않으므로 꼬리가 같은 두 수를 찾는다.'],
          ['$100x = 16.666…$ and $10x = 1.666…$ have the same tail.', '$100x = 16.666…$과 $10x = 1.666…$은 꼬리가 같다.'],
          ['Subtracting gives $90x = 15$, so $x = \\frac{15}{90} = \\frac{1}{6}$.', '빼면 $90x = 15$이므로 $x = \\frac{15}{90} = \\frac{1}{6}$이다.'],
        ] },
        { kind: 'p', s: [
          ['A shortcut follows: the denominator is a $9$ for each digit of the repetend, followed by a $0$ for each non-repeating digit after the point.', '여기서 지름길을 얻는다. 분모에는 순환마디의 숫자 개수만큼 $9$를 쓰고, 그 뒤에 소수점 아래에서 순환하지 않는 숫자 개수만큼 $0$을 쓴다.'],
          ['The numerator is the number written up to the end of the first repetend, minus the number written before the repetend.', '분자는 첫 순환마디 끝까지의 숫자로 이루어진 수에서 순환하지 않는 부분의 숫자로 이루어진 수를 뺀 것이다.'],
        ] },
        { kind: 'math', lines: ['0.\\overline{37} = \\frac{37}{99}', '0.1\\overline{6} = \\frac{16 - 1}{90} = \\frac{15}{90} = \\frac{1}{6}', '0.4\\overline{85} = \\frac{485 - 4}{990} = \\frac{481}{990}'] },
        { kind: 'check', q: ['Write $0.\\overline{45}$ and $2.\\overline{3}$ as fractions in lowest terms.', '$0.\\overline{45}$와 $2.\\overline{3}$을 기약분수로 나타내어라.'], a: [
          ['$0.\\overline{45} = \\frac{45}{99} = \\frac{5}{11}$.', '$0.\\overline{45} = \\frac{45}{99} = \\frac{5}{11}$.'],
          ['For $x = 2.\\overline{3}$, $10x - x = 23.333… - 2.333… = 21$, so $9x = 21$ and $x = \\frac{21}{9} = \\frac{7}{3}$.', '$x = 2.\\overline{3}$이라 하면 $10x - x = 23.333… - 2.333… = 21$이므로 $9x = 21$, $x = \\frac{21}{9} = \\frac{7}{3}$이다.'],
        ] },
      ],
    },
    {
      title: ['Why $0.\\overline{9} = 1$, and what rational numbers are', '$0.\\overline{9} = 1$인 까닭과 유리수'],
      blocks: [
        { kind: 'p', s: [
          ['Try the subtraction on $x = 0.\\overline{9}$: $10x - x = 9.999… - 0.999… = 9$, so $9x = 9$ and $x = 1$.', '$x = 0.\\overline{9}$에 같은 뺄셈을 해 보자. $10x - x = 9.999… - 0.999… = 9$이므로 $9x = 9$, $x = 1$이다.'],
          ['Many people feel that $0.999…$ must be a little less than $1$, so here are two more reasons.', '많은 사람이 $0.999…$는 $1$보다 조금 작아야 한다고 느끼므로, 이유를 두 가지 더 살펴보자.'],
        ] },
        { kind: 'why', s: [
          ['First, $\\frac{1}{3} = 0.333…$, and multiplying both sides by $3$ gives $1 = 0.999…$.', '첫째, $\\frac{1}{3} = 0.333…$이고 양변에 $3$을 곱하면 $1 = 0.999…$이다.'],
          ['Second, two different numbers always have a gap between them on the number line.', '둘째, 서로 다른 두 수 사이에는 수직선 위에서 언제나 틈이 있다.'],
          ['The gap between $0.9$ and $1$ is $0.1$, the gap between $0.99$ and $1$ is $0.01$, and each extra $9$ makes it ten times smaller.', '$0.9$와 $1$ 사이의 틈은 $0.1$, $0.99$와 $1$ 사이의 틈은 $0.01$이고, $9$가 하나 늘 때마다 틈은 $10$분의 $1$로 줄어든다.'],
          ['Whatever gap you name, even $0.000001$, the gap after seven $9$s is already smaller, so no gap is left and $0.\\overline{9} = 1$.', '어떤 틈을 말하더라도, 예를 들어 $0.000001$이라도, $9$가 일곱 개면 틈은 이미 그보다 작다. 그러므로 남는 틈이 없고 $0.\\overline{9} = 1$이다.'],
          ['So $0.\\overline{9}$ and $1$ are two names for one number, just as $\\frac{1}{2}$ and $\\frac{2}{4}$ are.', '그러므로 $0.\\overline{9}$와 $1$은 한 수의 두 이름이다. $\\frac{1}{2}$과 $\\frac{2}{4}$가 같은 수인 것과 마찬가지이다.'],
        ] },
        { kind: 'p', s: [
          ['A **rational number** is a number that can be written as a fraction $\\frac{a}{b}$, where $a$ and $b$ are integers and $b ≠ 0$.', '분수 $\\frac{a}{b}$ ($a$, $b$는 정수, $b ≠ 0$) 꼴로 나타낼 수 있는 수를 **유리수**라고 한다.'],
        ] },
        { kind: 'list', s: [
          ['Every rational number is an integer, a terminating decimal or a repeating decimal, because long division either stops or repeats.', '모든 유리수는 정수, 유한소수, 순환소수 중 하나로 나타낼 수 있다. 나눗셈은 끝나거나 되풀이되기 때문이다.'],
          ['Every terminating or repeating decimal is a rational number, because we can write it over a power of $10$ or use the subtraction.', '유한소수와 순환소수는 모두 유리수이다. $10$의 거듭제곱을 분모로 하는 분수로 쓰거나 뺄셈을 이용해 분수로 바꿀 수 있기 때문이다.'],
          ['So the rational numbers are exactly the numbers whose decimals end or repeat.', '따라서 유리수는 바로 유한소수나 순환소수로 나타낼 수 있는 수이다.'],
        ] },
        { kind: 'p', s: [
          ['A decimal like $π = 3.14159…$ goes on forever without repeating, so it is not a rational number; you will meet such numbers in Year 3.', '$π = 3.14159…$처럼 되풀이되지 않고 끝없이 이어지는 소수는 유리수가 아니다. 이런 수는 3학년에서 배운다.'],
        ] },
        { kind: 'check', q: ['Is $0.\\overline{142857}$ a rational number, and if so, which fraction is it?', '$0.\\overline{142857}$은 유리수일까? 그렇다면 어떤 분수일까?'], a: [
          ['Yes: it equals $\\frac{142857}{999999}$, and since $142857 × 7 = 999999$, this is $\\frac{1}{7}$.', '그렇다. $\\frac{142857}{999999}$과 같고, $142857 × 7 = 999999$이므로 이 수는 $\\frac{1}{7}$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['terminating decimal', '유한소수'],
    ['non-terminating decimal', '무한소수'],
    ['repeating decimal', '순환소수'],
    ['repetend', '순환마디'],
    ['lowest terms', '기약분수'],
    ['rational number', '유리수'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 8: Pythagorean Theorem and Irrational Numbers (decimal representations of rational numbers)', url: 'https://im.kendallhunt.com/MS/students/3/8/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'IM 6–8 Math, Grade 7, Unit 5: Rational Number Arithmetic', url: 'https://im.kendallhunt.com/MS/students/2/5/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 5.3 Decimals and Fractions', url: 'https://openstax.org/books/prealgebra-2e/pages/5-3-decimals-and-fractions', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 7.1 Rational and Irrational Numbers', url: 'https://openstax.org/books/prealgebra-2e/pages/7-1-rational-and-irrational-numbers', licence: 'CC BY-NC-SA 4.0' },
  ],
};
