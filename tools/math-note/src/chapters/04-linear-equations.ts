import type { Chapter } from '../types';

// Written for Math Note. The balance that stays level when both sides change alike, taking away equal weights and then
// splitting into equal shares, checking a solution in both sides, and the slip of not multiplying every term are
// adapted from IM 6–8 Math, Grade 6, Unit 6, Grade 7, Unit 6 and Grade 8, Unit 4 (CC BY 4.0).
// Further study: OpenStax Prealgebra 2e 8.1, 8.3, 8.4 and Elementary Algebra 2e 2.4.
export const chapter: Chapter = {
  id: 'linear-equations',
  bigIdea: [
    'An equation is a balance, and you solve it by doing the same thing to both sides until the unknown stands alone.',
    '방정식은 평형을 이룬 저울과 같아서, 양변에 같은 계산을 하여 미지수만 남을 때까지 정리하면 풀 수 있다.',
  ],
  sections: [
    {
      title: ['Equalities, equations and identities', '등식, 방정식, 항등식'],
      blocks: [
        { kind: 'p', s: [
          ['A statement that two quantities are equal, written with the sign $=$, is an **equality**, like $2 + 3 = 5$ or $x + 3 = 7$.', '$2 + 3 = 5$나 $x + 3 = 7$처럼 등호 $=$를 써서 두 수나 식이 서로 같음을 나타낸 식을 **등식**이라고 한다.'],
          ['The part to the left of $=$ is the **left side**, the part to the right is the **right side**, and the two together are **both sides**.', '등식에서 $=$의 왼쪽 부분을 **좌변**, 오른쪽 부분을 **우변**이라 하고, 이 둘을 통틀어 **양변**이라고 한다.'],
          ['An equality like $x + 3 = 7$, which is true for some values of $x$ and false for others, is an **equation** in $x$, and $x$ is its **unknown**.', '$x + 3 = 7$처럼 $x$의 값에 따라 참이 되기도 하고 거짓이 되기도 하는 등식을 $x$에 대한 **방정식**이라 하고, $x$를 **미지수**라고 한다.'],
          ['A value of $x$ that makes the equation true is a **solution**, also called a **root**, and finding it is called solving the equation.', '방정식을 참이 되게 하는 $x$의 값을 그 방정식의 **해** 또는 **근**이라 하고, 해를 구하는 것을 방정식을 푼다고 한다.'],
          ['An equality that is true for every value of $x$, like $2x + x = 3x$, is an **identity**.', '$2x + x = 3x$처럼 $x$에 어떤 값을 대입해도 항상 참이 되는 등식을 **항등식**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Why is $2x + x = 3x$ true for every $x$, while $x + 3 = 7$ is true only for $x = 4$?', '왜 $2x + x = 3x$는 모든 $x$에 대하여 참인데, $x + 3 = 7$은 $x = 4$일 때만 참일까?'],
          ['In the first, the left side $2x + x$ simplifies to the right side $3x$, so the two sides always have the same value.', '첫째 등식은 좌변 $2x + x$를 정리하면 우변 $3x$와 같아지므로 양변의 값이 항상 같다.'],
          ['In the second, the sides $x + 3$ and $7$ are different expressions, and they agree only when $x = 4$.', '둘째 등식은 양변 $x + 3$과 $7$이 서로 다른 식이어서 $x = 4$일 때만 값이 같다.'],
          ['So to test for an identity, simplify both sides and see whether they become the same.', '그래서 항등식인지 알아보려면 양변을 각각 정리하여 같아지는지 보면 된다.'],
        ] },
        { kind: 'check', q: ['Is $x = -2$ a solution of $3x + 4 = x$?', '$x = -2$는 방정식 $3x + 4 = x$의 해일까?'], a: [
          ['Yes. The left side is $3 × (-2) + 4 = -2$ and the right side is $-2$, so the two sides are equal.', '그렇다. 좌변은 $3 × (-2) + 4 = -2$이고 우변은 $-2$이므로 양변의 값이 같다.'],
        ] },
        { kind: 'check', q: ['Which is an identity: $3(x - 1) = 3x - 3$ or $3(x - 1) = 3x - 1$?', '$3(x - 1) = 3x - 3$과 $3(x - 1) = 3x - 1$ 중에서 항등식은 어느 것일까?'], a: [
          ['The first, since its left side simplifies to its right side; the second is false for every $x$, because $3x - 3$ and $3x - 1$ always differ by $2$.', '좌변을 정리하면 우변과 같아지는 앞의 것이 항등식이고, 뒤의 것은 $3x - 3$과 $3x - 1$이 항상 $2$만큼 차이 나므로 어떤 $x$에 대해서도 참이 아니다.'],
        ] },
      ],
    },
    {
      title: ['The properties of equality', '등식의 성질'],
      blocks: [
        { kind: 'p', s: [
          ['Think of an equality as a balance whose two pans hold the same weight.', '등식을 양쪽 접시의 무게가 같아서 평형을 이룬 저울이라고 생각해 보자.'],
          ['It stays level if you do the same thing to both pans, and these moves are the **properties of equality**.', '양쪽에 똑같은 일을 하면 저울은 계속 평형을 이루는데, 이처럼 등식이 계속 성립하는 성질을 **등식의 성질**이라고 한다.'],
        ] },
        { kind: 'list', s: [
          ['If $a = b$, then $a + c = b + c$ and $a - c = b - c$.', '$a = b$이면 $a + c = b + c$이고 $a - c = b - c$이다.'],
          ['If $a = b$, then $ac = bc$, and $\\frac{a}{c} = \\frac{b}{c}$ as long as $c ≠ 0$.', '$a = b$이면 $ac = bc$이고, $c ≠ 0$일 때 $\\frac{a}{c} = \\frac{b}{c}$이다.'],
        ] },
        { kind: 'figure', w: 360, h: 110, caption: ['Take $3$ from each pan of $2x + 3 = 7$ and the balance stays level: $2x = 4$.', '$2x + 3 = 7$의 양쪽 접시에서 $3$씩 덜어 내도 저울은 평형을 이루므로 $2x = 4$이다.'], svg: `
          <line class="ln" x1="10" y1="56" x2="170" y2="56"/>
          <polygon class="ln none" points="90,56 78,76 102,76"/>
          <rect class="acc none" x="24" y="38" width="18" height="18"/><text class="it" x="33" y="51" text-anchor="middle">x</text>
          <rect class="acc none" x="48" y="38" width="18" height="18"/><text class="it" x="57" y="51" text-anchor="middle">x</text>
          <circle class="ln none" cx="30" cy="30" r="7"/><text class="sm" x="30" y="34" text-anchor="middle">1</text>
          <circle class="ln none" cx="45" cy="30" r="7"/><text class="sm" x="45" y="34" text-anchor="middle">1</text>
          <circle class="ln none" cx="60" cy="30" r="7"/><text class="sm" x="60" y="34" text-anchor="middle">1</text>
          <circle class="ln none" cx="106" cy="49" r="7"/><text class="sm" x="106" y="53" text-anchor="middle">1</text>
          <circle class="ln none" cx="121" cy="49" r="7"/><text class="sm" x="121" y="53" text-anchor="middle">1</text>
          <circle class="ln none" cx="136" cy="49" r="7"/><text class="sm" x="136" y="53" text-anchor="middle">1</text>
          <circle class="ln none" cx="151" cy="49" r="7"/><text class="sm" x="151" y="53" text-anchor="middle">1</text>
          <circle class="ln none" cx="114" cy="34" r="7"/><text class="sm" x="114" y="38" text-anchor="middle">1</text>
          <circle class="ln none" cx="129" cy="34" r="7"/><text class="sm" x="129" y="38" text-anchor="middle">1</text>
          <circle class="ln none" cx="144" cy="34" r="7"/><text class="sm" x="144" y="38" text-anchor="middle">1</text>
          <text class="it" x="90" y="98" text-anchor="middle">2x + 3 = 7</text>
          <line class="ln" x1="190" y1="56" x2="350" y2="56"/>
          <polygon class="ln none" points="270,56 258,76 282,76"/>
          <rect class="acc none" x="204" y="38" width="18" height="18"/><text class="it" x="213" y="51" text-anchor="middle">x</text>
          <rect class="acc none" x="228" y="38" width="18" height="18"/><text class="it" x="237" y="51" text-anchor="middle">x</text>
          <circle class="soft dash none" cx="210" cy="30" r="7"/>
          <circle class="soft dash none" cx="225" cy="30" r="7"/>
          <circle class="soft dash none" cx="240" cy="30" r="7"/>
          <circle class="ln none" cx="286" cy="49" r="7"/><text class="sm" x="286" y="53" text-anchor="middle">1</text>
          <circle class="ln none" cx="301" cy="49" r="7"/><text class="sm" x="301" y="53" text-anchor="middle">1</text>
          <circle class="ln none" cx="316" cy="49" r="7"/><text class="sm" x="316" y="53" text-anchor="middle">1</text>
          <circle class="ln none" cx="331" cy="49" r="7"/><text class="sm" x="331" y="53" text-anchor="middle">1</text>
          <circle class="soft dash none" cx="294" cy="34" r="7"/>
          <circle class="soft dash none" cx="309" cy="34" r="7"/>
          <circle class="soft dash none" cx="324" cy="34" r="7"/>
          <text class="it" x="270" y="98" text-anchor="middle">2x = 4</text>` },
        { kind: 'why', s: [
          ['Why do these moves keep an equality true?', '왜 이렇게 해도 등식이 계속 성립할까?'],
          ['If $a = b$, then $a$ and $b$ are two names for the same number.', '$a = b$이면 $a$와 $b$는 같은 수를 다르게 나타낸 것이다.'],
          ['Doing the same thing to the same number gives the same result, so the sides stay equal, except that we cannot divide by $0$.', '같은 수에 같은 계산을 하면 결과도 같으므로 양변은 계속 같고, 다만 $0$으로는 나눌 수 없다.'],
        ] },
        { kind: 'example', q: ['Solve $2x + 3 = 7$ with the properties of equality.', '등식의 성질을 이용하여 방정식 $2x + 3 = 7$을 풀어라.'], steps: [
          ['Take $3$ from both sides: $2x + 3 - 3 = 7 - 3$, so $2x = 4$.', '양변에서 $3$을 빼면 $2x + 3 - 3 = 7 - 3$이므로 $2x = 4$이다.'],
          ['Divide both sides by $2$: $\\frac{2x}{2} = \\frac{4}{2}$, so $x = 2$.', '양변을 $2$로 나누면 $\\frac{2x}{2} = \\frac{4}{2}$이므로 $x = 2$이다.'],
          ['On the balance, we took $3$ units off each pan, then split each pan into $2$ equal shares.', '저울로 보면 양쪽 접시에서 $3$씩 덜어 낸 다음, 양쪽을 똑같이 $2$묶음으로 나눈 것이다.'],
        ] },
        { kind: 'check', q: ['Solve $\\frac{x}{3} - 1 = 4$ with the properties of equality.', '등식의 성질을 이용하여 방정식 $\\frac{x}{3} - 1 = 4$를 풀어라.'], a: [
          ['Add $1$ to both sides to get $\\frac{x}{3} = 5$, then multiply both sides by $3$ to get $x = 15$.', '양변에 $1$을 더하면 $\\frac{x}{3} = 5$이고, 양변에 $3$을 곱하면 $x = 15$이다.'],
        ] },
      ],
    },
    {
      title: ['Moving a term to the other side', '이항'],
      blocks: [
        { kind: 'p', s: [
          ['In the example, taking $3$ from both sides of $2x + 3 = 7$ gave $2x = 7 - 3$.', '앞의 예에서 $2x + 3 = 7$의 양변에서 $3$을 빼면 $2x = 7 - 3$이 되었다.'],
          ['The $+3$ seems to jump to the other side and turn into $-3$.', '$+3$이 다른 변으로 넘어가면서 $-3$으로 바뀐 것처럼 보인다.'],
          ['Moving a term from one side to the other with its sign changed is called **transposing**.', '등식의 한 변에 있는 항을 그 부호를 바꾸어 다른 변으로 옮기는 것을 **이항**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Why may we move a term like this?', '왜 이렇게 항을 옮겨도 될까?'],
          ['Transposing is a shortcut for the properties of equality: moving $+3$ is subtracting $3$ from both sides.', '이항은 등식의 성질을 간단히 쓴 것으로, $+3$을 옮기는 것은 양변에서 $3$을 빼는 것과 같다.'],
          ['On the side it leaves, $+3 - 3 = 0$, so it vanishes, and on the other side $-3$ appears.', '항이 있던 변에서는 $+3 - 3 = 0$이 되어 사라지고, 다른 변에는 $-3$이 생긴다.'],
          ['Only a term joined by $+$ or $-$ moves this way; a factor such as the $2$ in $2x$ is removed by dividing.', '이렇게 옮길 수 있는 것은 $+$나 $-$로 이어진 항뿐이고, $2x$의 $2$처럼 곱해진 수는 나누어서 없앤다.'],
        ] },
        { kind: 'p', s: [
          ['If moving every term to the left side gives the form $ax + b = 0$ with $a ≠ 0$, the equation is a **linear equation** in $x$.', '방정식의 모든 항을 좌변으로 이항하여 정리한 식이 $ax + b = 0$ ($a ≠ 0$) 꼴이면, 이 방정식을 $x$에 대한 **일차방정식**이라고 한다.'],
        ] },
        { kind: 'check', q: ['Is $x^2 + 2x = x^2 - 5$ a linear equation?', '$x^2 + 2x = x^2 - 5$는 일차방정식일까?'], a: [
          ['Yes. Moving every term to the left gives $x^2 + 2x - x^2 + 5 = 0$, that is, $2x + 5 = 0$.', '그렇다. 모든 항을 좌변으로 이항하면 $x^2 + 2x - x^2 + 5 = 0$, 즉 $2x + 5 = 0$이 된다.'],
        ] },
      ],
    },
    {
      title: ['Solving linear equations step by step', '일차방정식의 풀이'],
      blocks: [
        { kind: 'list', s: [
          ['Remove any brackets with the distributive law.', '괄호가 있으면 분배법칙을 이용하여 괄호를 푼다.'],
          ['If there are decimals or fractions, multiply both sides by a number that makes every coefficient an integer.', '계수가 소수나 분수이면 양변에 적당한 수를 곱하여 계수를 정수로 고친다.'],
          ['Transpose so that the $x$ terms are on the left and the numbers on the right, and simplify to $ax = b$.', '$x$가 있는 항은 좌변으로, 상수항은 우변으로 이항하여 $ax = b$ 꼴로 정리한다.'],
          ['Divide both sides by $a$, and check the answer in the original equation.', '양변을 $a$로 나누어 해를 구하고, 처음 방정식에 대입하여 확인한다.'],
        ] },
        { kind: 'example', q: ['Solve $3(x - 2) = 5x + 4$.', '방정식 $3(x - 2) = 5x + 4$를 풀어라.'], steps: [
          ['Remove the brackets: $3x - 6 = 5x + 4$.', '괄호를 풀면 $3x - 6 = 5x + 4$이다.'],
          ['Transpose: $3x - 5x = 4 + 6$, so $-2x = 10$ and $x = -5$.', '이항하면 $3x - 5x = 4 + 6$, $-2x = 10$이므로 $x = -5$이다.'],
          ['Check: $3(-5 - 2) = -21$ and $5 × (-5) + 4 = -21$.', '확인: $3(-5 - 2) = -21$, $5 × (-5) + 4 = -21$.'],
        ] },
        { kind: 'why', s: [
          ['Why may we multiply both sides by $10$, or by $6$, to clear decimals and fractions?', '왜 소수나 분수를 없애려고 양변에 $10$이나 $6$을 곱해도 될까?'],
          ['Multiplying both sides by the same number keeps the equality true, so the new equation has the same solution.', '양변에 같은 수를 곱해도 등식은 성립하므로 새 방정식의 해는 처음 방정식의 해와 같다.'],
          ['We choose a number that cancels every denominator, such as $10 × 0.3 = 3$, or $6 × \\frac{x}{2} = 3x$, since $6$ is a multiple of $2$.', '모든 분모를 없앨 수 있는 수를 고르는데, 예를 들어 $10 × 0.3 = 3$이고, $6$은 $2$의 배수이므로 $6 × \\frac{x}{2} = 3x$이다.'],
          ['Multiply every term, even one with no decimal or fraction, or the two sides stop being equal.', '소수나 분수가 없는 항까지 모든 항에 곱해야 하며, 그렇지 않으면 양변이 같지 않게 된다.'],
        ] },
        { kind: 'example', q: ['Solve $\\frac{x}{2} - \\frac{x - 1}{3} = 1$.', '방정식 $\\frac{x}{2} - \\frac{x - 1}{3} = 1$을 풀어라.'], steps: [
          ['The least common multiple of $2$ and $3$ is $6$, so multiply both sides by $6$: $3x - 2(x - 1) = 6$.', '$2$와 $3$의 최소공배수는 $6$이므로 양변에 $6$을 곱하면 $3x - 2(x - 1) = 6$이다.'],
          ['Then $3x - 2x + 2 = 6$, so $x = 4$, and indeed $\\frac{4}{2} - \\frac{3}{3} = 2 - 1 = 1$.', '그러면 $3x - 2x + 2 = 6$이므로 $x = 4$이고, 실제로 $\\frac{4}{2} - \\frac{3}{3} = 2 - 1 = 1$이다.'],
        ] },
        { kind: 'check', q: ['Solve $0.3x - 0.5 = 0.2x + 0.1$.', '방정식 $0.3x - 0.5 = 0.2x + 0.1$을 풀어라.'], a: [
          ['Multiply both sides by $10$: $3x - 5 = 2x + 1$, so $x = 6$.', '양변에 $10$을 곱하면 $3x - 5 = 2x + 1$이므로 $x = 6$이다.'],
        ] },
      ],
    },
    {
      title: ['Solving problems with equations', '일차방정식의 활용'],
      blocks: [
        { kind: 'list', s: [
          ['Decide what the unknown $x$ stands for.', '구하려는 것을 미지수 $x$로 놓는다.'],
          ['Write an equation that says what the problem says.', '문제의 뜻에 맞게 방정식을 세운다.'],
          ['Solve it, and check that the answer makes sense in the problem.', '방정식을 풀고, 구한 해가 문제의 뜻에 맞는지 확인한다.'],
        ] },
        { kind: 'why', s: [
          ['Why check the answer in the problem, not just in the equation?', '왜 방정식뿐 아니라 문제에서도 답을 확인해야 할까?'],
          ['The equation itself might be set up wrongly, and a solution can be impossible in real life, like a negative age or $2.5$ people.', '방정식을 잘못 세웠을 수도 있고, 나이가 음수이거나 사람 수가 $2.5$명인 것처럼 실제로는 불가능한 해가 나올 수도 있기 때문이다.'],
        ] },
        { kind: 'example', q: ['A mother is $40$ and her son is $12$; in how many years will she be $2$ times his age?', '어머니의 나이가 $40$살, 아들의 나이가 $12$살일 때, 몇 년 후에 어머니의 나이가 아들의 나이의 $2$배가 되는지 구하여라.'], steps: [
          ['In $x$ years they will be $(40 + x)$ and $(12 + x)$ years old, so $40 + x = 2(12 + x)$.', '$x$년 후에 어머니는 $(40 + x)$살, 아들은 $(12 + x)$살이므로 $40 + x = 2(12 + x)$이다.'],
          ['Then $40 + x = 24 + 2x$, so $x = 16$.', '$40 + x = 24 + 2x$이므로 $x = 16$이다.'],
          ['Check: in $16$ years they will be $56$ and $28$, and $56 = 2 × 28$.', '확인: $16$년 후 어머니는 $56$살, 아들은 $28$살이고 $56 = 2 × 28$이다.'],
        ] },
        { kind: 'p', s: [
          ['For a trip at a steady speed, distance is speed times time, so the time is the distance divided by the speed.', '일정한 속력으로 이동할 때 거리는 속력과 시간의 곱이므로, 시간은 거리를 속력으로 나눈 값이다.'],
        ] },
        { kind: 'math', lines: ['\\text{distance} = \\text{speed} × \\text{time}', '\\text{time} = \\frac{\\text{distance}}{\\text{speed}}'] },
        { kind: 'example', q: ['You walk to a library at $4$ km/h and come back the same way at $6$ km/h, taking $1$ hour $40$ minutes in all; how far away is the library?', '도서관까지 갈 때는 시속 $4$ km로, 같은 길을 되돌아올 때는 시속 $6$ km로 걸었더니 모두 $1$시간 $40$분이 걸렸을 때, 도서관까지의 거리를 구하여라.'], steps: [
          ['Let the distance be $x$ km; going takes $\\frac{x}{4}$ hours, coming back takes $\\frac{x}{6}$ hours, and $40$ minutes is $\\frac{2}{3}$ of an hour.', '거리를 $x$ km라 하면 갈 때 $\\frac{x}{4}$시간, 올 때 $\\frac{x}{6}$시간이 걸리고, $40$분은 $\\frac{2}{3}$시간이다.'],
          ['So $\\frac{x}{4} + \\frac{x}{6} = 1 + \\frac{2}{3}$, and multiplying both sides by $12$ gives $3x + 2x = 20$.', '따라서 $\\frac{x}{4} + \\frac{x}{6} = 1 + \\frac{2}{3}$이고, 양변에 $12$를 곱하면 $3x + 2x = 20$이다.'],
          ['So $5x = 20$ and $x = 4$: the library is $4$ km away, which takes $1$ hour there and $40$ minutes back.', '따라서 $5x = 20$, $x = 4$이므로 도서관까지의 거리는 $4$ km이고, 실제로 갈 때 $1$시간, 올 때 $40$분이 걸린다.'],
        ] },
        { kind: 'figure', w: 340, h: 114, caption: ['Going takes $\\frac{x}{4}$ hours and coming back takes $\\frac{x}{6}$ hours.', '갈 때는 $\\frac{x}{4}$시간, 올 때는 $\\frac{x}{6}$시간이 걸린다.'], svg: `
          <line class="soft dash" x1="60" y1="34" x2="60" y2="86"/>
          <line class="soft dash" x1="260" y1="34" x2="260" y2="86"/>
          <line class="ln" x1="60" y1="60" x2="260" y2="60"/>
          <circle class="dot" cx="60" cy="60" r="3"/>
          <circle class="dot" cx="260" cy="60" r="3"/>
          <text class="lbl" x="52" y="64" text-anchor="end">home</text>
          <text class="lbl" x="268" y="64" text-anchor="start">library</text>
          <text class="it" x="160" y="53" text-anchor="middle">x</text>
          <line class="acc" x1="60" y1="34" x2="260" y2="34"/>
          <polyline class="acc none" points="253,29 260,34 253,39"/>
          <text class="sm" x="160" y="26" text-anchor="middle">4 km/h</text>
          <line class="ln" x1="260" y1="86" x2="60" y2="86"/>
          <polyline class="ln none" points="67,81 60,86 67,91"/>
          <text class="sm" x="160" y="104" text-anchor="middle">6 km/h</text>` },
        { kind: 'check', q: ['When $3$ times a number, minus $7$, equals the number plus $9$, what is the number?', '어떤 수의 $3$배에서 $7$을 뺀 수가 그 수에 $9$를 더한 수와 같을 때, 어떤 수를 구하여라.'], a: [
          ['Let the number be $x$; then $3x - 7 = x + 9$, so $2x = 16$ and $x = 8$.', '어떤 수를 $x$라 하면 $3x - 7 = x + 9$이므로 $2x = 16$, $x = 8$이다.'],
          ['Check: $3 × 8 - 7 = 17$ and $8 + 9 = 17$.', '확인: $3 × 8 - 7 = 17$, $8 + 9 = 17$.'],
        ] },
      ],
    },
  ],
  terms: [
    ['equality', '등식'],
    ['left side', '좌변'],
    ['right side', '우변'],
    ['both sides', '양변'],
    ['equation', '방정식'],
    ['unknown', '미지수'],
    ['solution', '해'],
    ['root', '근'],
    ['identity', '항등식'],
    ['properties of equality', '등식의 성질'],
    ['transposing', '이항'],
    ['linear equation', '일차방정식'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 6, Unit 6: Expressions and Equations', url: 'https://im.kendallhunt.com/MS/students/1/6/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 6: Expressions, Equations, and Inequalities', url: 'https://im.kendallhunt.com/MS/students/2/6/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 4: Linear Equations and Linear Systems', url: 'https://im.kendallhunt.com/MS/students/3/4/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 8.1 Solve Equations Using the Subtraction and Addition Properties of Equality', url: 'https://openstax.org/books/prealgebra-2e/pages/8-1-solve-equations-using-the-subtraction-and-addition-properties-of-equality', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 8.3 Solve Equations with Variables and Constants on Both Sides', url: 'https://openstax.org/books/prealgebra-2e/pages/8-3-solve-equations-with-variables-and-constants-on-both-sides', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 8.4 Solve Equations with Fraction or Decimal Coefficients', url: 'https://openstax.org/books/prealgebra-2e/pages/8-4-solve-equations-with-fraction-or-decimal-coefficients', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 2.4 Use a General Strategy to Solve Linear Equations', url: 'https://openstax.org/books/elementary-algebra-2e/pages/2-4-use-a-general-strategy-to-solve-linear-equations', licence: 'CC BY-NC-SA 4.0' },
  ],
};
