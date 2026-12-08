import type { Chapter } from '../types';

// Written for Math Note. Further study: IM 6–8 Math 6.7 (common factors and multiples), OpenStax Prealgebra 2e 2.4–2.5.
export const chapter: Chapter = {
  id: 'prime-factorization',
  bigIdea: [
    'Every whole number greater than 1 is built from primes in exactly one way, and that one way tells you almost everything about the number.',
    '1보다 큰 모든 자연수는 소수들의 곱으로 꼭 한 가지 방법으로 만들어지고, 그 한 가지 방법이 그 수에 대해 거의 모든 것을 알려 준다.',
  ],
  sections: [
    {
      title: ['Primes: numbers that cannot be broken down', '소수: 더 쪼갤 수 없는 수'],
      blocks: [
        { kind: 'p', s: [
          ['You can make $12$ by multiplying smaller numbers: $12 = 3 × 4$ and $4 = 2 × 2$.', '$12$는 더 작은 수들을 곱해서 만들 수 있다. $12 = 3 × 4$이고 $4 = 2 × 2$이다.'],
          ['But you cannot make $7$ that way, except as $1 × 7$.', '하지만 $7$은 $1 × 7$ 말고는 그렇게 만들 수 없다.'],
          ['A number that divides another number exactly is called a **factor** of it.', '어떤 수를 나누어떨어지게 하는 수를 그 수의 **약수**라고 한다.'],
          ['A **prime number** is a whole number greater than $1$ whose only factors are $1$ and itself.', '**소수**는 1보다 큰 자연수 중에서 약수가 $1$과 자기 자신뿐인 수이다.'],
          ['A whole number greater than $1$ that is not prime is a **composite number**.', '1보다 큰 자연수 중에서 소수가 아닌 수를 **합성수**라고 한다.'],
          ['The first primes are $2, 3, 5, 7, 11, 13, 17, 19, 23$ and $29$.', '처음 몇 개의 소수는 $2, 3, 5, 7, 11, 13, 17, 19, 23, 29$이다.'],
        ] },
        { kind: 'why', s: [
          ['Why is $1$ not a prime number?', '왜 $1$은 소수가 아닐까?'],
          ['Primes are the building blocks of numbers, and each number should have one list of blocks.', '소수는 수를 만드는 블록이고, 각 수는 블록 목록이 하나여야 한다.'],
          ['If $1$ were prime, we could write $6 = 2 × 3 = 1 × 2 × 3 = 1 × 1 × 2 × 3$, and the list would never end.', '만약 $1$이 소수라면 $6 = 2 × 3 = 1 × 2 × 3 = 1 × 1 × 2 × 3$처럼 쓸 수 있어서 목록이 끝없이 늘어난다.'],
          ['So $1$ is neither prime nor composite: it is a number of its own kind.', '그래서 $1$은 소수도 합성수도 아닌, 그 자체로 특별한 수이다.'],
        ] },
        { kind: 'p', s: [
          ['To test whether a number is prime, try dividing it by the primes $2, 3, 5, 7, …$ in order.', '어떤 수가 소수인지 알아보려면 $2, 3, 5, 7, …$ 같은 소수로 차례대로 나누어 본다.'],
          ['You can stop as soon as the square of the prime is bigger than the number.', '소수를 제곱한 값이 그 수보다 커지면 바로 멈추어도 된다.'],
        ] },
        { kind: 'why', s: [
          ['Suppose $n = a × b$ with two factors that are both bigger than $\\sqrt{n}$.', '$n = a × b$이고 두 약수가 모두 $\\sqrt{n}$보다 크다고 해 보자.'],
          ['Then $a × b$ would be bigger than $n$, which is impossible.', '그러면 $a × b$는 $n$보다 커지므로 그럴 수 없다.'],
          ['So if $n$ has a factor other than $1$ and itself, it has one whose square is at most $n$.', '따라서 $n$에 $1$과 자기 자신이 아닌 약수가 있다면, 제곱해서 $n$ 이하가 되는 약수가 반드시 있다.'],
          ['That factor’s prime factors are no bigger than it, so some prime whose square is at most $n$ also divides $n$.', '그 약수의 소인수는 그 약수보다 크지 않으므로, 제곱해서 $n$ 이하가 되는 소수 중에도 $n$을 나누어떨어지게 하는 것이 반드시 있다.'],
        ] },
        { kind: 'example', q: ['Is $91$ prime?', '$91$은 소수일까?'], steps: [
          ['Since $10 × 10 = 100$ is bigger than $91$, we only need to try $2, 3, 5$ and $7$.', '$10 × 10 = 100$이 $91$보다 크므로 $2, 3, 5, 7$로만 나누어 보면 된다.'],
          ['$91$ is odd, its digits add up to $10$, and it does not end in $0$ or $5$, so $2, 3$ and $5$ do not divide it.', '$91$은 홀수이고, 각 자리 숫자의 합이 $10$이며, 일의 자리가 $0$이나 $5$가 아니므로 $2, 3, 5$로 나누어떨어지지 않는다.'],
          ['But $91 ÷ 7 = 13$, so $91 = 7 × 13$ is a composite number.', '하지만 $91 ÷ 7 = 13$이므로 $91 = 7 × 13$은 합성수이다.'],
        ] },
        { kind: 'check', q: ['Which of $51$, $53$ and $57$ is prime?', '$51$, $53$, $57$ 중에서 소수는 어느 것일까?'], a: [
          ['Only $53$ is prime.', '$53$만 소수이다.'],
          ['$51 = 3 × 17$ and $57 = 3 × 19$, while no prime up to $7$ divides $53$.', '$51 = 3 × 17$이고 $57 = 3 × 19$이지만, $53$은 $7$ 이하의 어떤 소수로도 나누어떨어지지 않는다.'],
        ] },
      ],
    },
    {
      title: ['Powers: a short way to write repeated factors', '거듭제곱: 같은 수를 여러 번 곱한 것을 짧게 쓰기'],
      blocks: [
        { kind: 'p', s: [
          ['When the same number is multiplied again and again, we write it as a **power**.', '같은 수를 거듭해서 곱할 때 그것을 **거듭제곱**으로 나타낸다.'],
          ['In $2^5$, the number $2$ is the **base** and the small number $5$ is the **exponent**.', '$2^5$에서 $2$를 **밑**, 작은 수 $5$를 **지수**라고 한다.'],
          ['We read $2^5$ as “two to the fifth power”, $3^2$ as “three squared” and $4^3$ as “four cubed”.', '$2^5$는 “2의 5제곱”, $3^2$은 “3의 제곱”, $4^3$은 “4의 세제곱”이라고 읽는다.'],
        ] },
        { kind: 'math', lines: ['2 × 2 × 2 × 2 × 2 = 2^5 = 32', '3 × 3 × 5 × 5 × 5 = 3^2 × 5^3'] },
        { kind: 'why', s: [
          ['The exponent counts how many times the base is used as a factor.', '지수는 밑을 몇 번 곱했는지를 센 것이다.'],
          ['It does not multiply the base by the exponent, so $2^3$ is $2 × 2 × 2 = 8$, not $2 × 3 = 6$.', '밑에 지수를 곱하는 것이 아니므로 $2^3$은 $2 × 3 = 6$이 아니라 $2 × 2 × 2 = 8$이다.'],
          ['Counting factors is also why squares and cubes are named after shapes: $3^2$ small squares fill a $3$ by $3$ square, and $4^3$ small cubes fill a $4$ by $4$ by $4$ cube.', '인수의 개수를 세는 것이기 때문에 제곱과 세제곱에 도형 이름이 붙었다. 작은 정사각형 $3^2$개는 가로세로 $3$인 정사각형을, 작은 정육면체 $4^3$개는 가로세로높이 $4$인 정육면체를 채운다.'],
        ] },
        { kind: 'check', q: ['Write $7 × 7 × 7 × 7$ as a power, and find its value.', '$7 × 7 × 7 × 7$을 거듭제곱으로 나타내고 그 값을 구하여라.'], a: [
          ['It is $7^4$, and $7^4 = 49 × 49 = 2401$.', '$7^4$이고, $7^4 = 49 × 49 = 2401$이다.'],
        ] },
      ],
    },
    {
      title: ['Prime factorization: breaking a number into primes', '소인수분해: 수를 소수의 곱으로 나누기'],
      blocks: [
        { kind: 'p', s: [
          ['A **prime factor** of a number is a factor of it that is also a prime.', '어떤 수의 약수 중에서 소수인 것을 그 수의 **소인수**라고 한다.'],
          ['Writing a number as a product of its prime factors is called **prime factorization**.', '어떤 수를 소인수만의 곱으로 나타내는 것을 **소인수분해**라고 한다.'],
          ['One way is a factor tree: split the number into two factors, and keep splitting until every branch ends in a prime.', '한 가지 방법은 가지치기이다. 수를 두 약수의 곱으로 나누고, 모든 가지 끝이 소수가 될 때까지 계속 나눈다.'],
        ] },
        { kind: 'figure', w: 240, h: 150, caption: ['A factor tree for $60$: every branch ends in a prime.', '$60$의 가지치기: 모든 가지가 소수로 끝난다.'], svg: `
          <text class="lbl" x="120" y="22" text-anchor="middle">60</text>
          <line class="ln" x1="110" y1="29" x2="82" y2="51"/>
          <line class="ln" x1="130" y1="29" x2="158" y2="51"/>
          <text class="lbl" x="72" y="68" text-anchor="middle">6</text>
          <text class="lbl" x="168" y="68" text-anchor="middle">10</text>
          <line class="ln" x1="64" y1="75" x2="52" y2="96"/>
          <line class="ln" x1="80" y1="75" x2="92" y2="96"/>
          <line class="ln" x1="160" y1="75" x2="148" y2="96"/>
          <line class="ln" x1="176" y1="75" x2="188" y2="96"/>
          <circle class="acc none" cx="46" cy="109" r="11"/><text class="lbl" x="46" y="114" text-anchor="middle">2</text>
          <circle class="acc none" cx="98" cy="109" r="11"/><text class="lbl" x="98" y="114" text-anchor="middle">3</text>
          <circle class="acc none" cx="142" cy="109" r="11"/><text class="lbl" x="142" y="114" text-anchor="middle">2</text>
          <circle class="acc none" cx="194" cy="109" r="11"/><text class="lbl" x="194" y="114" text-anchor="middle">5</text>
          <text class="sm" x="120" y="142" text-anchor="middle">60 = 2 × 2 × 3 × 5</text>` },
        { kind: 'why', s: [
          ['You could also start with $60 = 4 × 15$ or $60 = 2 × 30$.', '$60 = 4 × 15$나 $60 = 2 × 30$으로 시작할 수도 있다.'],
          ['Try it: every tree ends with the same primes, two $2$s, one $3$ and one $5$.', '해 보면 어느 가지치기든 같은 소수, 즉 $2$ 두 개, $3$ 한 개, $5$ 한 개로 끝난다.'],
          ['This is always true, and it is one of the most important facts about numbers: the prime factorization of a number is unique.', '이것은 언제나 성립하며, 수에 대한 가장 중요한 사실 중 하나이다. 어떤 수의 소인수분해는 오직 한 가지뿐이다.'],
          ['So the prime factorization works like an ID card: it names exactly one number, and each number has exactly one.', '그래서 소인수분해는 신분증처럼 작동한다. 하나의 수만을 가리키고, 각 수는 하나만 가진다.'],
        ] },
        { kind: 'p', s: [
          ['Another way is to divide by the smallest prime that works, again and again, until you reach $1$.', '또 다른 방법은 나누어떨어지는 가장 작은 소수로 $1$이 될 때까지 계속 나누는 것이다.'],
          ['We write the primes in order from smallest to largest and group repeated ones as powers.', '소인수는 작은 것부터 차례로 쓰고, 같은 것이 여러 번 나오면 거듭제곱으로 묶는다.'],
        ] },
        { kind: 'example', q: ['Find the prime factorization of $360$.', '$360$을 소인수분해하여라.'], steps: [
          ['$360 ÷ 2 = 180$, $180 ÷ 2 = 90$ and $90 ÷ 2 = 45$.', '$360 ÷ 2 = 180$, $180 ÷ 2 = 90$, $90 ÷ 2 = 45$이다.'],
          ['$45$ is odd, so we move on to $3$: $45 ÷ 3 = 15$ and $15 ÷ 3 = 5$.', '$45$는 홀수이므로 $3$으로 넘어간다. $45 ÷ 3 = 15$, $15 ÷ 3 = 5$이다.'],
          ['$5$ is prime, and $5 ÷ 5 = 1$.', '$5$는 소수이고 $5 ÷ 5 = 1$이다.'],
          ['We divided by three $2$s, two $3$s and one $5$, so $360 = 2^3 × 3^2 × 5$.', '$2$로 세 번, $3$으로 두 번, $5$로 한 번 나누었으므로 $360 = 2^3 × 3^2 × 5$이다.'],
        ] },
        { kind: 'check', q: ['Find the prime factorization of $84$.', '$84$를 소인수분해하여라.'], a: [
          ['$84 = 2 × 42 = 2 × 2 × 21 = 2 × 2 × 3 × 7$, so $84 = 2^2 × 3 × 7$.', '$84 = 2 × 42 = 2 × 2 × 21 = 2 × 2 × 3 × 7$이므로 $84 = 2^2 × 3 × 7$이다.'],
        ] },
      ],
    },
    {
      title: ['What the primes tell you: all the factors', '소인수가 알려 주는 것: 모든 약수'],
      blocks: [
        { kind: 'p', s: [
          ['Take $72 = 2^3 × 3^2$.', '$72 = 2^3 × 3^2$을 살펴보자.'],
          ['Every factor of $72$ is made of the same primes, with no more of each prime than $72$ has.', '$72$의 모든 약수는 같은 소수들로 이루어지고, 각 소수의 개수는 $72$가 가진 것보다 많지 않다.'],
          ['For example, $2^2 × 3 = 12$ is a factor of $72$, but $2^4 = 16$ is not, because $72$ has only three $2$s.', '예를 들어 $2^2 × 3 = 12$는 $72$의 약수이지만, $72$에는 $2$가 세 개뿐이므로 $2^4 = 16$은 약수가 아니다.'],
        ] },
        { kind: 'why', s: [
          ['To build a factor of $72$, choose how many $2$s it has and how many $3$s it has.', '$72$의 약수를 만들려면 $2$를 몇 개 쓸지와 $3$을 몇 개 쓸지를 고르면 된다.'],
          ['There are $4$ choices for the $2$s ($0$, $1$, $2$ or $3$ of them) and $3$ choices for the $3$s ($0$, $1$ or $2$).', '$2$의 개수는 $0$, $1$, $2$, $3$의 $4$가지이고, $3$의 개수는 $0$, $1$, $2$의 $3$가지이다.'],
          ['Each pair of choices gives a different factor, so $72$ has $4 × 3 = 12$ factors.', '고른 것의 짝마다 서로 다른 약수가 나오므로 $72$의 약수는 $4 × 3 = 12$개이다.'],
          ['In general, add $1$ to each exponent and multiply the results.', '일반적으로 각 지수에 $1$을 더한 뒤 그 값들을 곱하면 된다.'],
        ] },
        { kind: 'math', lines: ['72 = 2^3 × 3^2', '\\text{number of factors} = (3 + 1) × (2 + 1) = 12'] },
        { kind: 'example', q: ['How many factors does $200$ have?', '$200$의 약수는 몇 개일까?'], steps: [
          ['First, $200 = 2^3 × 5^2$.', '먼저 $200 = 2^3 × 5^2$이다.'],
          ['So $200$ has $(3 + 1) × (2 + 1) = 12$ factors.', '따라서 $200$의 약수는 $(3 + 1) × (2 + 1) = 12$개이다.'],
          ['You can check by listing them: $1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 200$.', '모두 적어서 확인할 수 있다: $1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 200$.'],
        ] },
        { kind: 'check', q: ['Is $2^2 × 3^3$ a factor of $2^3 × 3^2 × 5$?', '$2^2 × 3^3$은 $2^3 × 3^2 × 5$의 약수일까?'], a: [
          ['No. It needs three $3$s, but $2^3 × 3^2 × 5$ has only two.', '아니다. $3$이 세 개 필요하지만 $2^3 × 3^2 × 5$에는 두 개뿐이다.'],
        ] },
      ],
    },
    {
      title: ['Greatest common factor and least common multiple', '최대공약수와 최소공배수'],
      blocks: [
        { kind: 'p', s: [
          ['A **common factor** of two numbers divides both of them, and the largest one is their **greatest common factor**.', '두 수를 모두 나누어떨어지게 하는 수를 **공약수**라고 하고, 그중 가장 큰 수를 **최대공약수**라고 한다.'],
          ['A **multiple** of a number is that number times a natural number $1, 2, 3, …$.', '어떤 수에 자연수 $1, 2, 3, …$을 곱한 수를 그 수의 **배수**라고 한다.'],
          ['A **common multiple** of two numbers is a multiple of both, and the smallest one is their **least common multiple**.', '두 수의 배수가 되는 수를 **공배수**라고 하고, 그중 가장 작은 수를 **최소공배수**라고 한다.'],
          ['Two numbers whose greatest common factor is $1$ are called **relatively prime**.', '최대공약수가 $1$인 두 수를 **서로소**라고 한다.'],
        ] },
        { kind: 'math', lines: ['24 = 2^3 × 3', '36 = 2^2 × 3^2', '\\text{GCF} = 2^2 × 3 = 12', '\\text{LCM} = 2^3 × 3^2 = 72'] },
        { kind: 'why', s: [
          ['A common factor can have no more of each prime than either number has.', '공약수는 각 소수를 두 수 중 어느 쪽보다도 많이 가질 수 없다.'],
          ['So the greatest common factor takes each shared prime with the smaller exponent.', '그래서 최대공약수는 공통인 소수마다 더 작은 지수를 택한다.'],
          ['A common multiple must hold enough of each prime for both numbers.', '공배수는 두 수 모두에 필요한 만큼 각 소수를 가지고 있어야 한다.'],
          ['So the least common multiple takes every prime with the larger exponent, and nothing more.', '그래서 최소공배수는 모든 소수마다 더 큰 지수를 택하고, 그 이상은 넣지 않는다.'],
        ] },
        { kind: 'why', s: [
          ['Here is a surprise: $12 × 72 = 864$ and $24 × 36 = 864$.', '놀랍게도 $12 × 72 = 864$이고 $24 × 36 = 864$이다.'],
          ['For each prime, one of the two numbers gives the smaller exponent to the GCF and the other gives the larger one to the LCM.', '각 소수마다 두 수 중 하나는 작은 지수를 최대공약수에, 다른 하나는 큰 지수를 최소공배수에 준다.'],
          ['So the GCF and the LCM together hold exactly the primes of the two numbers, and their products are equal.', '그래서 최대공약수와 최소공배수를 합치면 두 수의 소인수를 정확히 다 가지게 되고, 두 곱은 같아진다.'],
        ] },
        { kind: 'example', q: ['One bus leaves every $12$ minutes and another every $18$ minutes; both leave at 8:00, so when do they next leave together?', '한 버스는 $12$분마다, 다른 버스는 $18$분마다 출발한다. 두 버스가 8시에 함께 출발했다면 다음에 함께 출발하는 때는 언제일까?'], steps: [
          ['They leave together at the common multiples of $12$ and $18$, so we need the least one.', '두 버스는 $12$와 $18$의 공배수인 때에 함께 출발하므로 최소공배수를 구하면 된다.'],
          ['$12 = 2^2 × 3$ and $18 = 2 × 3^2$, so the LCM is $2^2 × 3^2 = 36$.', '$12 = 2^2 × 3$, $18 = 2 × 3^2$이므로 최소공배수는 $2^2 × 3^2 = 36$이다.'],
          ['They next leave together $36$ minutes later, at 8:36.', '두 버스는 $36$분 뒤인 8시 36분에 다시 함께 출발한다.'],
        ] },
        { kind: 'example', q: ['A $48$ cm ribbon and a $60$ cm ribbon are cut into pieces of the same length with nothing left over; how long can the longest pieces be?', '$48$ cm 리본과 $60$ cm 리본을 남김없이 같은 길이로 자르려고 한다. 조각의 길이는 최대 몇 cm일까?'], steps: [
          ['The length must divide both $48$ and $60$, so it is a common factor.', '조각의 길이는 $48$과 $60$을 모두 나누어떨어지게 해야 하므로 공약수이다.'],
          ['$48 = 2^4 × 3$ and $60 = 2^2 × 3 × 5$, so the GCF is $2^2 × 3 = 12$.', '$48 = 2^4 × 3$, $60 = 2^2 × 3 × 5$이므로 최대공약수는 $2^2 × 3 = 12$이다.'],
          ['The longest pieces are $12$ cm: $4$ pieces from the first ribbon and $5$ from the second.', '가장 긴 조각은 $12$ cm이고, 첫 리본에서 $4$조각, 둘째 리본에서 $5$조각이 나온다.'],
        ] },
        { kind: 'check', q: ['Find the GCF and the LCM of $18$ and $30$.', '$18$과 $30$의 최대공약수와 최소공배수를 구하여라.'], a: [
          ['$18 = 2 × 3^2$ and $30 = 2 × 3 × 5$.', '$18 = 2 × 3^2$, $30 = 2 × 3 × 5$이다.'],
          ['The GCF is $2 × 3 = 6$ and the LCM is $2 × 3^2 × 5 = 90$.', '최대공약수는 $2 × 3 = 6$이고 최소공배수는 $2 × 3^2 × 5 = 90$이다.'],
          ['Check: $6 × 90 = 540 = 18 × 30$.', '확인: $6 × 90 = 540 = 18 × 30$.'],
        ] },
        { kind: 'check', q: ['Are $14$ and $45$ relatively prime?', '$14$와 $45$는 서로소일까?'], a: [
          ['Yes. $14 = 2 × 7$ and $45 = 3^2 × 5$ share no prime, so their GCF is $1$.', '그렇다. $14 = 2 × 7$과 $45 = 3^2 × 5$는 공통인 소수가 없으므로 최대공약수가 $1$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['factor', '약수'],
    ['prime number', '소수'],
    ['composite number', '합성수'],
    ['power', '거듭제곱'],
    ['base', '밑'],
    ['exponent', '지수'],
    ['prime factor', '소인수'],
    ['prime factorization', '소인수분해'],
    ['common factor', '공약수'],
    ['greatest common factor', '최대공약수'],
    ['multiple', '배수'],
    ['common multiple', '공배수'],
    ['least common multiple', '최소공배수'],
    ['relatively prime', '서로소'],
  ],
  sources: [
    { use: 'link', title: 'IM 6–8 Math, Grade 6, Unit 7: Rational Numbers (common factors and common multiples)', url: 'https://im.kendallhunt.com/MS/students/1/7/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 2.4 Find Multiples and Factors', url: 'https://openstax.org/books/prealgebra-2e/pages/2-4-find-multiples-and-factors', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 2.5 Prime Factorization and the Least Common Multiple', url: 'https://openstax.org/books/prealgebra-2e/pages/2-5-prime-factorization-and-the-least-common-multiple', licence: 'CC BY-NC-SA 4.0' },
  ],
};
