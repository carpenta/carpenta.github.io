import type { Chapter } from '../types';

// Written for Math Note. Adapts IM 6–8 Math 8.4 (balanced moves, points that solve both equations, solving systems).
// Further study: OpenStax Elementary Algebra 2e 5.2–5.4.
export const chapter: Chapter = {
  id: 'systems-of-equations',
  bigIdea: [
    'When two unknowns must meet two conditions at once, we turn the two equations into one equation with one unknown and solve it.',
    '두 미지수가 두 조건을 동시에 만족해야 할 때, 두 방정식을 미지수가 하나인 방정식으로 바꾸어 푼다.',
  ],
  sections: [
    {
      title: ['Equations with two unknowns', '미지수가 2개인 일차방정식'],
      blocks: [
        { kind: 'p', s: [
          ['In a quiz, an easy question is worth $1$ point and a hard one is worth $2$ points.', '어떤 퀴즈에서 쉬운 문제는 $1$점, 어려운 문제는 $2$점이다.'],
          ['Jiho got $x$ easy and $y$ hard questions right and scored $10$ points, so $x + 2y = 10$.', '지호가 쉬운 문제 $x$개와 어려운 문제 $y$개를 맞혀 $10$점을 얻었다면 $x + 2y = 10$이다.'],
          ['An equation that can be written as $ax + by + c = 0$ with $a ≠ 0$ and $b ≠ 0$ is a **linear equation in two unknowns**.', '$ax + by + c = 0$ ($a ≠ 0$, $b ≠ 0$) 꼴로 나타낼 수 있는 방정식을 **미지수가 2개인 일차방정식**이라고 한다.'],
          ['A pair of values of $x$ and $y$ that makes it true is a **solution**, written as an **ordered pair** $(x, y)$.', '이 방정식을 참이 되게 하는 $x$, $y$의 값의 쌍을 그 방정식의 **해**라 하고, **순서쌍** $(x, y)$로 나타낸다.'],
        ] },
        { kind: 'why', s: [
          ['Such an equation has many solutions, because one equation is one condition but there are two unknowns to decide.', '이런 방정식의 해가 많은 것은, 방정식 하나는 조건 하나인데 정해야 할 미지수는 두 개이기 때문이다.'],
          ['Choose any value of $y$, and $x = 10 - 2y$ gives the one $x$ that goes with it, so each choice makes a new solution.', '$y$의 값을 아무렇게나 고르면 $x = 10 - 2y$가 그에 맞는 $x$의 값을 하나 정해 주므로, 고를 때마다 새로운 해가 생긴다.'],
          ['If $x$ and $y$ must be natural numbers, say because Jiho got at least one of each kind right, only a few solutions are left.', '지호가 두 종류의 문제를 적어도 하나씩 맞혀서 $x$, $y$가 자연수여야 한다면 해는 몇 개만 남는다.'],
        ] },
        { kind: 'example', q: ['Find every solution of $x + 2y = 10$ when $x$ and $y$ are natural numbers.', '$x$, $y$가 자연수일 때 일차방정식 $x + 2y = 10$의 해를 모두 구하여라.'], steps: [
          ['Put $y = 1, 2, 3, 4$ into $x = 10 - 2y$ to get $x = 8, 6, 4, 2$.', '$x = 10 - 2y$에 $y = 1, 2, 3, 4$를 차례로 대입하면 $x = 8, 6, 4, 2$이다.'],
          ['For $y = 5$ we would get $x = 0$, and $0$ is not a natural number, so we stop.', '$y = 5$이면 $x = 0$이 되는데, $0$은 자연수가 아니므로 여기서 멈춘다.'],
          ['The solutions are $(8, 1)$, $(6, 2)$, $(4, 3)$ and $(2, 4)$.', '해는 $(8, 1)$, $(6, 2)$, $(4, 3)$, $(2, 4)$이다.'],
        ] },
        { kind: 'check', q: ['Which of $(1, 2)$, $(2, 1)$ and $(3, 2)$ is a solution of $3x - 2y = 5$?', '$(1, 2)$, $(2, 1)$, $(3, 2)$ 중에서 $3x - 2y = 5$의 해는 어느 것일까?'], a: [
          ['Only $(3, 2)$, since $3 × 3 - 2 × 2 = 5$, while the other two give $-1$ and $4$.', '$3 × 3 - 2 × 2 = 5$이므로 $(3, 2)$만 해이고, 나머지 둘은 각각 $-1$, $4$가 된다.'],
        ] },
      ],
    },
    {
      title: ['A system of equations and its solution', '연립방정식과 그 해'],
      blocks: [
        { kind: 'p', s: [
          ['Suppose Jiho also got $7$ questions right in all, so $x + y = 7$ is true as well.', '지호가 맞힌 문제가 모두 $7$개라면 $x + y = 7$도 성립한다.'],
          ['Two equations put together so that both must hold form a **system of equations**.', '두 방정식을 한 쌍으로 묶어 함께 성립하도록 한 것을 **연립방정식**이라고 한다.'],
          ['A pair that makes both equations true is the **solution of the system**, and finding it is called solving the system.', '두 방정식을 모두 참이 되게 하는 순서쌍을 **연립방정식의 해**라 하고, 이 해를 구하는 것을 연립방정식을 푼다고 한다.'],
        ] },
        { kind: 'math', lines: ['x + 2y = 10', 'x + y = 7'] },
        { kind: 'why', s: [
          ['The first equation allows $(8, 1)$, $(6, 2)$, $(4, 3)$ and $(2, 4)$, while the second allows $(6, 1)$, $(5, 2)$, $(4, 3)$, $(3, 4)$, $(2, 5)$ and $(1, 6)$.', '첫째 방정식의 해는 $(8, 1)$, $(6, 2)$, $(4, 3)$, $(2, 4)$이고, 둘째 방정식의 해는 $(6, 1)$, $(5, 2)$, $(4, 3)$, $(3, 4)$, $(2, 5)$, $(1, 6)$이다.'],
          ['Each equation narrows the choices, and only $(4, 3)$ is on both lists: $4$ easy and $3$ hard questions is the one answer that fits both facts.', '방정식마다 가능한 경우가 줄어들고, 두 목록에 모두 있는 것은 $(4, 3)$뿐이므로 두 사실에 모두 맞는 답은 쉬운 문제 $4$개, 어려운 문제 $3$개 하나뿐이다.'],
        ] },
        { kind: 'figure', w: 340, h: 200, caption: ['Filled dots solve $x + 2y = 10$, open circles solve $x + y = 7$, and only $(4, 3)$ is both.', '채운 점은 $x + 2y = 10$의 해, 속이 빈 원은 $x + y = 7$의 해이고, 둘 다인 것은 $(4, 3)$뿐이다.'], svg: `
          <path class="soft" d="M50 35V175M70 35V175M90 35V175M110 35V175M130 35V175M150 35V175M170 35V175M190 35V175M210 35V175M30 155H210M30 135H210M30 115H210M30 95H210M30 75H210M30 55H210M30 35H210"/>
          <line class="ln" x1="30" y1="175" x2="222" y2="175"/>
          <line class="ln" x1="30" y1="175" x2="30" y2="25"/>
          <text class="it" x="228" y="179">x</text>
          <text class="it" x="36" y="26">y</text>
          <text class="sm" x="24" y="190" text-anchor="end">O</text>
          <text class="sm" x="70" y="190" text-anchor="middle">2</text>
          <text class="sm" x="110" y="190" text-anchor="middle">4</text>
          <text class="sm" x="150" y="190" text-anchor="middle">6</text>
          <text class="sm" x="190" y="190" text-anchor="middle">8</text>
          <text class="sm" x="22" y="139" text-anchor="end">2</text>
          <text class="sm" x="22" y="99" text-anchor="end">4</text>
          <text class="sm" x="22" y="59" text-anchor="end">6</text>
          <circle class="ln open" cx="150" cy="155" r="5"/>
          <circle class="ln open" cx="130" cy="135" r="5"/>
          <circle class="ln open" cx="110" cy="115" r="5"/>
          <circle class="ln open" cx="90" cy="95" r="5"/>
          <circle class="ln open" cx="70" cy="75" r="5"/>
          <circle class="ln open" cx="50" cy="55" r="5"/>
          <circle class="dot" cx="190" cy="155" r="3"/>
          <circle class="dot" cx="150" cy="135" r="3"/>
          <circle class="dot" cx="110" cy="115" r="3"/>
          <circle class="dot" cx="70" cy="95" r="3"/>
          <circle class="acc none" cx="110" cy="115" r="9"/>
          <text class="sm" x="122" y="111">(4, 3)</text>
          <circle class="dot" cx="240" cy="60" r="3"/>
          <text class="sm" x="252" y="64">x + 2y = 10</text>
          <circle class="ln open" cx="240" cy="84" r="5"/>
          <text class="sm" x="252" y="88">x + y = 7</text>` },
        { kind: 'check', q: ['Is $(2, -1)$ the solution of the system $x + y = 1$, $3x + y = 5$?', '$(2, -1)$은 연립방정식 $x + y = 1$, $3x + y = 5$의 해일까?'], a: [
          ['Yes: $2 + (-1) = 1$ and $3 × 2 + (-1) = 5$, so it makes both equations true.', '그렇다. $2 + (-1) = 1$이고 $3 × 2 + (-1) = 5$이므로 두 방정식을 모두 참이 되게 한다.'],
        ] },
      ],
    },
    {
      title: ['Solving by substitution', '대입법으로 풀기'],
      blocks: [
        { kind: 'p', s: [
          ['Listing pairs only works for small natural numbers, so we need a method that always works: remove one unknown.', '순서쌍을 나열하는 방법은 작은 자연수일 때만 통하므로, 언제나 통하는 방법, 즉 미지수 하나를 없애는 방법이 필요하다.'],
          ['In the system $y = 2x - 1$, $3x + y = 14$, the first equation says that $y$ and $2x - 1$ are the same number.', '연립방정식 $y = 2x - 1$, $3x + y = 14$에서 첫째 방정식은 $y$와 $2x - 1$이 같은 수라는 뜻이다.'],
          ['Solving a system by putting an equal expression in place of one unknown is called **substitution**.', '한 미지수 자리에 그와 같은 식을 대입하여 연립방정식을 푸는 방법을 **대입법**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['If $y$ and $2x - 1$ are the same number, writing one instead of the other cannot change the value of $3x + y$.', '$y$와 $2x - 1$이 같은 수라면, 하나 대신 다른 하나를 써도 $3x + y$의 값은 달라지지 않는다.'],
          ['So the solution also makes $3x + (2x - 1) = 14$ true, and this equation has only one unknown.', '그래서 연립방정식의 해는 $3x + (2x - 1) = 14$도 참이 되게 하고, 이 방정식에는 미지수가 하나뿐이다.'],
          ['Keep the brackets, because the whole expression $2x - 1$ takes the place of $y$.', '식 $2x - 1$ 전체가 $y$의 자리에 들어가므로 괄호를 꼭 씌운다.'],
        ] },
        { kind: 'math', lines: ['3x + (2x - 1) = 14', '5x = 15, x = 3', 'y = 2 × 3 - 1 = 5'] },
        { kind: 'example', q: ['Solve the system $x + 2y = 7$, $2x - 3y = 0$ by substitution.', '연립방정식 $x + 2y = 7$, $2x - 3y = 0$을 대입법으로 풀어라.'], steps: [
          ['Neither equation is solved for a letter yet, so first rewrite the first one as $x = 7 - 2y$.', '어느 방정식도 한 문자에 대하여 풀려 있지 않으므로, 먼저 첫째 방정식을 $x = 7 - 2y$로 고친다.'],
          ['Substituting into the second gives $2(7 - 2y) - 3y = 0$, so $14 - 7y = 0$ and $y = 2$.', '이것을 둘째 방정식에 대입하면 $2(7 - 2y) - 3y = 0$이므로 $14 - 7y = 0$, $y = 2$이다.'],
          ['Then $x = 7 - 2 × 2 = 3$, and indeed $2 × 3 - 3 × 2 = 0$.', '그러면 $x = 7 - 2 × 2 = 3$이고, 실제로 $2 × 3 - 3 × 2 = 0$이다.'],
        ] },
        { kind: 'check', q: ['Solve the system $y = x + 4$, $2x + y = 10$ by substitution.', '연립방정식 $y = x + 4$, $2x + y = 10$을 대입법으로 풀어라.'], a: [
          ['$2x + (x + 4) = 10$ gives $3x = 6$, so $x = 2$ and $y = 6$, and $2 × 2 + 6 = 10$ checks.', '$2x + (x + 4) = 10$에서 $3x = 6$이므로 $x = 2$, $y = 6$이고, $2 × 2 + 6 = 10$으로 확인된다.'],
        ] },
      ],
    },
    {
      title: ['Solving by elimination', '가감법으로 풀기'],
      blocks: [
        { kind: 'p', s: [
          ['In the system $x + y = 9$, $x - y = 3$, adding the left sides and the right sides makes $+y$ and $-y$ cancel.', '연립방정식 $x + y = 9$, $x - y = 3$에서 좌변끼리, 우변끼리 더하면 $+y$와 $-y$가 없어진다.'],
          ['Removing an unknown by adding or subtracting the two equations is called **elimination**.', '두 방정식을 변끼리 더하거나 빼서 한 미지수를 없애는 방법을 **가감법**이라고 한다.'],
        ] },
        { kind: 'math', lines: ['(x + y) + (x - y) = 9 + 3', '2x = 12, x = 6', 'y = 9 - 6 = 3'] },
        { kind: 'why', s: [
          ['If $A = B$ and $C = D$, then $A + C = B + D$ and $A - C = B - D$, because both sides gain or lose equal amounts.', '$A = B$이고 $C = D$이면, 양쪽에 같은 양을 더하거나 빼는 것이므로 $A + C = B + D$, $A - C = B - D$이다.'],
          ['Picture two balanced scales: move the loads of the second onto the matching pans of the first, and it still balances.', '균형을 이룬 두 저울에서 둘째 저울의 짐을 첫째 저울의 같은 쪽 접시로 옮겨도 저울은 여전히 균형을 이룬다.'],
        ] },
        { kind: 'why', s: [
          ['Multiplying both sides of a true equation by the same number other than $0$ keeps it true, so when nothing cancels at once, we multiply first.', '참인 등식의 양변에 $0$이 아닌 같은 수를 곱해도 참이므로, 바로 없어지는 미지수가 없으면 먼저 곱한다.'],
          ['We pick the numbers so that one unknown gets equal coefficients, then subtract, or opposite coefficients, then add.', '한 미지수의 계수가 같아지면 빼고, 부호만 반대가 되면 더하도록 곱할 수를 고른다.'],
        ] },
        { kind: 'example', q: ['Solve the system $2x + 3y = 12$, $3x - 2y = 5$ by elimination.', '연립방정식 $2x + 3y = 12$, $3x - 2y = 5$를 가감법으로 풀어라.'], steps: [
          ['Multiply the first equation by $2$ and the second by $3$: $4x + 6y = 24$ and $9x - 6y = 15$.', '첫째 방정식에 $2$를, 둘째 방정식에 $3$을 곱하면 $4x + 6y = 24$, $9x - 6y = 15$이다.'],
          ['Adding them gives $13x = 39$, so $x = 3$, and then $6 + 3y = 12$ gives $y = 2$.', '두 식을 더하면 $13x = 39$이므로 $x = 3$이고, $6 + 3y = 12$에서 $y = 2$이다.'],
          ['Check in the second equation: $3 × 3 - 2 × 2 = 5$.', '둘째 방정식에서 확인하면 $3 × 3 - 2 × 2 = 5$이다.'],
        ] },
        { kind: 'check', q: ['Solve the system $5x + 2y = 1$, $3x + 2y = -1$ by elimination.', '연립방정식 $5x + 2y = 1$, $3x + 2y = -1$을 가감법으로 풀어라.'], a: [
          ['The $y$ coefficients are already equal, so subtract: $2x = 2$, $x = 1$, and then $5 + 2y = 1$ gives $y = -2$.', '$y$의 계수가 이미 같으므로 빼면 $2x = 2$, $x = 1$이고, $5 + 2y = 1$에서 $y = -2$이다.'],
        ] },
      ],
    },
    {
      title: ['Brackets, fractions, decimals and special systems', '여러 가지 연립방정식'],
      blocks: [
        { kind: 'p', s: [
          ['When a system has brackets, fractions or decimals, first tidy each equation into the form $ax + by = c$.', '괄호, 분수, 소수가 있는 연립방정식은 먼저 각 방정식을 $ax + by = c$ 꼴로 정리한다.'],
          ['Expand brackets, multiply by the LCM of the denominators to clear fractions, and multiply by $10$ or $100$ to clear decimals.', '괄호는 풀고, 분수는 분모의 최소공배수를, 소수는 $10$이나 $100$을 양변에 곱하여 계수를 정수로 고친다.'],
        ] },
        { kind: 'why', s: [
          ['These steps change how an equation looks, not which pairs make it true.', '이런 정리는 방정식의 모양만 바꿀 뿐, 어떤 순서쌍이 해인지는 바꾸지 않는다.'],
          ['But multiply every term, the constant term too, or the two sides are no longer multiplied by the same number.', '다만 상수항을 포함한 모든 항에 곱해야 하며, 그렇지 않으면 양변에 같은 수를 곱한 것이 아니게 된다.'],
        ] },
        { kind: 'example', q: ['Solve the system $\\frac{x}{2} + \\frac{y}{3} = 2$, $0.3x - 0.1y = 0.3$.', '연립방정식 $\\frac{x}{2} + \\frac{y}{3} = 2$, $0.3x - 0.1y = 0.3$을 풀어라.'], steps: [
          ['Multiply the first by $6$, the LCM of $2$ and $3$, and the second by $10$: $3x + 2y = 12$ and $3x - y = 3$.', '첫째 방정식에 $2$와 $3$의 최소공배수 $6$을, 둘째 방정식에 $10$을 곱하면 $3x + 2y = 12$, $3x - y = 3$이다.'],
          ['Subtracting the second from the first gives $3y = 9$, so $y = 3$.', '첫째 식에서 둘째 식을 빼면 $3y = 9$이므로 $y = 3$이다.'],
          ['Then $3x - 3 = 3$ gives $x = 2$, and $\\frac{2}{2} + \\frac{3}{3} = 2$ and $0.6 - 0.3 = 0.3$ check.', '그러면 $3x - 3 = 3$에서 $x = 2$이고, $\\frac{2}{2} + \\frac{3}{3} = 2$, $0.6 - 0.3 = 0.3$으로 확인된다.'],
        ] },
        { kind: 'p', s: [
          ['An equation like $3x + y = x - y = 4$ says that three expressions are equal, and if two of the equalities hold, the third follows.', '$3x + y = x - y = 4$는 세 식이 모두 같다는 뜻이고, 두 등식이 성립하면 나머지 하나도 저절로 성립한다.'],
          ['So we solve the system $3x + y = 4$, $x - y = 4$: adding gives $4x = 8$, so $x = 2$ and $y = -2$.', '그래서 연립방정식 $3x + y = 4$, $x - y = 4$를 풀면, 두 식을 더해 $4x = 8$이므로 $x = 2$, $y = -2$이다.'],
        ] },
        { kind: 'why', s: [
          ['Some systems say one thing twice: multiplying $x + y = 3$ by $2$ gives $2x + 2y = 6$.', '$x + y = 3$의 양변에 $2$를 곱하면 $2x + 2y = 6$이 되는 것처럼, 같은 말을 두 번 하는 연립방정식이 있다.'],
          ['So every solution of $x + y = 3$, like $(1, 2)$ or $(2.5, 0.5)$, solves both, and the system has infinitely many solutions.', '그래서 $(1, 2)$나 $(2.5, 0.5)$처럼 $x + y = 3$의 해는 모두 두 방정식의 해이고, 연립방정식의 해는 무수히 많다.'],
          ['But $x + y$ cannot be $3$ and $5$ at once, so the system $x + y = 3$, $x + y = 5$ has no solution.', '그러나 $x + y$가 $3$이면서 $5$일 수는 없으므로, 연립방정식 $x + y = 3$, $x + y = 5$는 해가 없다.'],
          ['Elimination shows it too: both unknowns vanish, leaving $0 = 0$, which is always true, or $0 = 2$, which never is.', '가감법으로 풀면 두 미지수가 모두 없어지고, 항상 참인 $0 = 0$이나 항상 거짓인 $0 = 2$가 남는 것으로도 알 수 있다.'],
        ] },
      ],
    },
    {
      title: ['Word problems', '연립방정식의 활용'],
      blocks: [
        { kind: 'p', s: [
          ['Name the two unknown amounts with letters, write one equation for each fact, solve, and then check the answer in the story itself.', '구하려는 두 양을 문자로 나타내고, 주어진 사실마다 방정식을 하나씩 세워 푼 다음, 문제의 상황에서 직접 답을 확인한다.'],
        ] },
        { kind: 'why', s: [
          ['If you wrote an equation that does not match the story, checking in that equation cannot catch the mistake.', '문제와 맞지 않는 방정식을 세웠다면, 그 방정식에 넣어 확인해서는 실수를 찾을 수 없다.'],
          ['The answer must also make sense: a number of tickets cannot be $2.5$ or $-3$.', '또 답은 상황에 맞아야 하므로, 표의 수가 $2.5$나 $-3$이 될 수는 없다.'],
        ] },
        { kind: 'example', q: ['Adult tickets cost $5000$ won and student tickets $3000$ won; if $12$ tickets cost $44000$ won, how many of each were bought?', '어른 표는 $5000$원, 학생 표는 $3000$원일 때, 표 $12$장을 $44000$원에 샀다면 각각 몇 장씩 샀을까?'], steps: [
          ['Let $x$ be the adult tickets and $y$ the student tickets: $x + y = 12$ and $5000x + 3000y = 44000$.', '어른 표를 $x$장, 학생 표를 $y$장이라 하면 $x + y = 12$, $5000x + 3000y = 44000$이다.'],
          ['Divide the second by $1000$ to get $5x + 3y = 44$, and subtract $3$ times the first: $2x = 8$.', '둘째 식을 $1000$으로 나누면 $5x + 3y = 44$이고, 여기서 첫째 식의 $3$배를 빼면 $2x = 8$이다.'],
          ['So $x = 4$ and $y = 8$, and in the story $4 + 8 = 12$ tickets cost $20000 + 24000 = 44000$ won.', '따라서 $x = 4$, $y = 8$이고, 상황에서 확인하면 표 $4 + 8 = 12$장의 값이 $20000 + 24000 = 44000$원이다.'],
        ] },
        { kind: 'example', q: ['Sora walked up a hill at $2$ km per hour and down another path at $3$ km per hour, covering $11$ km in $5$ hours; how long was each path?', '소라가 산을 올라갈 때는 시속 $2$ km, 다른 길로 내려올 때는 시속 $3$ km로 모두 $11$ km를 $5$시간 동안 걸었다면, 올라간 길과 내려온 길은 각각 몇 km일까?'], steps: [
          ['Let the way up be $x$ km and the way down $y$ km, so $x + y = 11$.', '올라간 길을 $x$ km, 내려온 길을 $y$ km라 하면 $x + y = 11$이다.'],
          ['Time is distance divided by speed, so $\\frac{x}{2} + \\frac{y}{3} = 5$, which becomes $3x + 2y = 30$.', '시간은 거리를 속력으로 나눈 것이므로 $\\frac{x}{2} + \\frac{y}{3} = 5$이고, 이를 정리하면 $3x + 2y = 30$이다.'],
          ['Subtracting $2$ times the first gives $x = 8$ and $y = 3$, and in the story $4$ hours up and $1$ hour down make $5$ hours.', '여기서 첫째 식의 $2$배를 빼면 $x = 8$, $y = 3$이고, 상황에서 확인하면 올라가는 데 $4$시간, 내려오는 데 $1$시간으로 모두 $5$시간이다.'],
        ] },
        { kind: 'check', q: ['How many grams of $10$% and $20$% salt water make $300$ g of $16$% salt water?', '$10$%와 $20$%의 소금물을 각각 몇 g 섞으면 $16$%의 소금물 $300$ g이 될까?'], a: [
          ['With $x$ g of the $10$% water and $y$ g of the $20$%, $x + y = 300$, and the salt, $16$% of $300$ g, gives $0.1x + 0.2y = 48$.', '$10$% 소금물을 $x$ g, $20$% 소금물을 $y$ g 섞는다고 하면 $x + y = 300$이고, 소금의 양은 $300$ g의 $16$%이므로 $0.1x + 0.2y = 48$이다.'],
          ['So $x + 2y = 480$, which gives $y = 180$ and $x = 120$, and the salt checks: $12 + 36 = 48$ g.', '그러면 $x + 2y = 480$이므로 $y = 180$, $x = 120$이고, 소금의 양도 $12 + 36 = 48$ g으로 맞는다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['linear equation in two unknowns', '미지수가 2개인 일차방정식'],
    ['solution', '해'],
    ['ordered pair', '순서쌍'],
    ['system of equations', '연립방정식'],
    ['solution of the system', '연립방정식의 해'],
    ['substitution', '대입법'],
    ['elimination', '가감법'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 4: Linear Equations and Linear Systems', url: 'https://im.kendallhunt.com/MS/students/3/4/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 5.2 Solving Systems of Equations by Substitution', url: 'https://openstax.org/books/elementary-algebra-2e/pages/5-2-solving-systems-of-equations-by-substitution', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 5.3 Solve Systems of Equations by Elimination', url: 'https://openstax.org/books/elementary-algebra-2e/pages/5-3-solve-systems-of-equations-by-elimination', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Elementary Algebra 2e, 5.4 Solve Applications with Systems of Equations', url: 'https://openstax.org/books/elementary-algebra-2e/pages/5-4-solve-applications-with-systems-of-equations', licence: 'CC BY-NC-SA 4.0' },
  ],
};
