import type { Chapter } from '../types';

// Written for Math Note. The age table behind a + 3, the area model for the distributive law, subtraction as adding a
// term with the opposite sign, and expanding with negative numbers are adapted from IM 6–8 Math, Grade 6, Unit 6 and
// Grade 7, Unit 6 (CC BY 4.0). Further study: OpenStax Prealgebra 2e 2.1, 2.2, 7.3.
export const chapter: Chapter = {
  id: 'expressions',
  bigIdea: [
    'A letter lets one expression stand for every number at once, and the rules for tidying expressions are the old rules of arithmetic.',
    '문자를 쓰면 식 하나로 모든 수를 한꺼번에 나타낼 수 있고, 식을 간단히 하는 규칙은 원래 알던 수의 계산 법칙이다.',
  ],
  sections: [
    {
      title: ['Letters that stand for numbers', '수 대신 쓰는 문자'],
      blocks: [
        { kind: 'p', s: [
          ['When a number changes or is not known yet, we can write a letter in its place.', '값이 바뀌거나 아직 모르는 수는 그 자리에 문자를 써서 나타낼 수 있다.'],
          ['If one notebook costs $x$ won, then $3$ notebooks cost $x × 3$ won, whatever $x$ is.', '공책 한 권의 값이 $x$원이면, $x$가 얼마이든 공책 $3$권의 값은 $x × 3$원이다.'],
          ['If you are $a$ years old, a friend who is $3$ years older is $(a + 3)$ years old.', '내 나이가 $a$살이면 나보다 $3$살 많은 친구의 나이는 $(a + 3)$살이다.'],
        ] },
        { kind: 'why', s: [
          ['Why use a letter instead of a number?', '왜 수 대신 문자를 쓸까?'],
          ['A table of ages, $1 → 4$, $9 → 12$, $42 → 45$, only shows a pattern, but $a + 3$ states it once for every age.', '나이를 나타낸 표 $1 → 4$, $9 → 12$, $42 → 45$는 규칙을 보여 줄 뿐이지만, $a + 3$은 모든 나이에 대한 규칙을 한 번에 나타낸다.'],
          ['A letter also lets you calculate with a number before you know it, and that is how we will solve equations.', '또 문자를 쓰면 값을 알기 전에도 그 수로 계산할 수 있는데, 이것이 바로 방정식을 푸는 방법이 된다.'],
        ] },
        { kind: 'check', q: ['A car goes at $a$ km per hour for $2$ hours; write the distance it travels as an expression.', '자동차가 시속 $a$ km로 $2$시간 동안 달린 거리를 식으로 나타내어라.'], a: [
          ['Distance is speed times time, so the car goes $a × 2$ km, which the next section writes as $2a$ km.', '거리는 속력과 시간의 곱이므로 $a × 2$ km이고, 다음에 배울 약속에 따라 $2a$ km로 쓴다.'],
        ] },
      ],
    },
    {
      title: ['Leaving out the signs × and ÷', '곱셈 기호와 나눗셈 기호의 생략'],
      blocks: [
        { kind: 'p', s: [
          ['To keep expressions short, we leave out the multiplication sign $×$ by these rules.', '식을 간단히 나타내기 위해 다음과 같이 곱셈 기호 $×$를 생략한다.'],
        ] },
        { kind: 'list', s: [
          ['Write the number before the letters: $a × 2 = 2a$.', '수와 문자의 곱에서는 $a × 2 = 2a$처럼 수를 문자 앞에 쓴다.'],
          ['A factor $1$ is not written, as in $1 × a = a$ and $(-1) × a = -a$, but the $1$ in $0.1 × a = 0.1a$ stays.', '$1 × a = a$, $(-1) × a = -a$처럼 곱하는 수 $1$은 생략하지만, $0.1 × a = 0.1a$의 $1$은 그대로 둔다.'],
          ['Write letters in alphabetical order: $b × a × c = abc$.', '문자끼리의 곱은 $b × a × c = abc$처럼 보통 알파벳 순서로 쓴다.'],
          ['Write a repeated letter as a power: $a × a × a = a^3$.', '같은 문자의 곱은 $a × a × a = a^3$처럼 거듭제곱으로 나타낸다.'],
          ['Put the number in front of a bracket: $(x + 1) × 3 = 3(x + 1)$.', '괄호가 있는 식과 수의 곱은 $(x + 1) × 3 = 3(x + 1)$처럼 수를 괄호 앞에 쓴다.'],
        ] },
        { kind: 'p', s: [
          ['To leave out $÷$, write the division as a fraction: $a ÷ 3 = \\frac{a}{3}$, and $a ÷ b = \\frac{a}{b}$ when $b ≠ 0$.', '나눗셈 기호 $÷$는 $a ÷ 3 = \\frac{a}{3}$, $b ≠ 0$일 때 $a ÷ b = \\frac{a}{b}$처럼 분수 꼴로 나타내어 생략한다.'],
        ] },
        { kind: 'why', s: [
          ['Why is $a ÷ 3$ the same as $\\frac{a}{3}$?', '왜 $a ÷ 3$은 $\\frac{a}{3}$와 같을까?'],
          ['Dividing by $3$ is multiplying by its reciprocal $\\frac{1}{3}$, so $a ÷ 3 = a × \\frac{1}{3} = \\frac{a}{3}$, which is also written $\\frac{1}{3}a$.', '$3$으로 나누는 것은 역수 $\\frac{1}{3}$을 곱하는 것이므로 $a ÷ 3 = a × \\frac{1}{3} = \\frac{a}{3}$이고, 이것을 $\\frac{1}{3}a$로 쓰기도 한다.'],
          ['In the same way $a ÷ (-2) = a × (-\\frac{1}{2}) = -\\frac{a}{2}$, with the minus sign in front of the fraction.', '같은 방법으로 $a ÷ (-2) = a × (-\\frac{1}{2}) = -\\frac{a}{2}$이고, 음의 부호는 분수 앞에 쓴다.'],
        ] },
        { kind: 'example', q: ['Write $a ÷ b × 3 - x × x ÷ 2$ without $×$ and $÷$.', '$a ÷ b × 3 - x × x ÷ 2$를 기호 $×$, $÷$를 생략하여 나타내어라.'], steps: [
          ['Work from left to right: $a ÷ b × 3 = \\frac{a}{b} × 3 = \\frac{3a}{b}$, and $x × x ÷ 2 = \\frac{x^2}{2}$.', '왼쪽부터 차례로 하면 $a ÷ b × 3 = \\frac{a}{b} × 3 = \\frac{3a}{b}$이고, $x × x ÷ 2 = \\frac{x^2}{2}$이다.'],
          ['The signs $+$ and $-$ are never left out, so the answer is $\\frac{3a}{b} - \\frac{x^2}{2}$.', '기호 $+$와 $-$는 생략하지 않으므로 답은 $\\frac{3a}{b} - \\frac{x^2}{2}$이다.'],
        ] },
        { kind: 'check', q: ['Write $x ÷ y ÷ 2$ and $x ÷ (y ÷ 2)$ without $÷$.', '$x ÷ y ÷ 2$와 $x ÷ (y ÷ 2)$를 기호 $÷$를 생략하여 나타내어라.'], a: [
          ['$x ÷ y ÷ 2 = x × \\frac{1}{y} × \\frac{1}{2} = \\frac{x}{2y}$, but $x ÷ (y ÷ 2) = x ÷ \\frac{y}{2} = x × \\frac{2}{y} = \\frac{2x}{y}$.', '$x ÷ y ÷ 2 = x × \\frac{1}{y} × \\frac{1}{2} = \\frac{x}{2y}$이지만 $x ÷ (y ÷ 2) = x ÷ \\frac{y}{2} = x × \\frac{2}{y} = \\frac{2x}{y}$이다.'],
        ] },
      ],
    },
    {
      title: ['The value of an expression', '식의 값'],
      blocks: [
        { kind: 'p', s: [
          ['To **substitute** is to put a number in place of a letter, and working it out gives the **value of an expression** for that number.', '문자에 수를 바꾸어 넣는 것을 **대입**이라 하고, 대입하여 계산한 결과를 **식의 값**이라고 한다.'],
          ['When $x = 4$, the value of $3x - 5$ is $3 × 4 - 5 = 7$.', '$x = 4$일 때 $3x - 5$의 값은 $3 × 4 - 5 = 7$이다.'],
        ] },
        { kind: 'why', s: [
          ['When you substitute, bring back the $×$ that was left out, because $3x$ means $3 × x$, not a two-digit number like $34$.', '대입할 때는 생략된 $×$를 다시 써야 하는데, $3x$는 $34$ 같은 두 자리 수가 아니라 $3 × x$를 뜻하기 때문이다.'],
          ['Put a negative number in brackets, because at $x = -3$ the square $x^2$ is $(-3)^2 = 9$, while $-3^2$ would be $-9$.', '음수는 괄호로 묶어서 대입해야 하는데, $x = -3$일 때 $x^2$은 $(-3)^2 = 9$이지만 괄호 없이 쓴 $-3^2$은 $-9$이기 때문이다.'],
        ] },
        { kind: 'example', q: ['Find the value of $2x^2 - 5x$ when $x = -2$.', '$x = -2$일 때 $2x^2 - 5x$의 값을 구하여라.'], steps: [
          ['Substitute $-2$ in brackets: $2 × (-2)^2 - 5 × (-2)$.', '$-2$를 괄호로 묶어 대입하면 $2 × (-2)^2 - 5 × (-2)$이다.'],
          ['This is $2 × 4 + 10 = 18$.', '이것을 계산하면 $2 × 4 + 10 = 18$이다.'],
        ] },
        { kind: 'check', q: ['Find the value of $\\frac{6}{x}$ when $x = -\\frac{1}{2}$.', '$x = -\\frac{1}{2}$일 때 $\\frac{6}{x}$의 값을 구하여라.'], a: [
          ['Bring back the $÷$: $\\frac{6}{x} = 6 ÷ x = 6 ÷ (-\\frac{1}{2}) = 6 × (-2) = -12$.', '생략된 $÷$를 다시 쓰면 $\\frac{6}{x} = 6 ÷ x = 6 ÷ (-\\frac{1}{2}) = 6 × (-2) = -12$이다.'],
        ] },
      ],
    },
    {
      title: ['Terms, polynomials and linear expressions', '다항식과 일차식'],
      blocks: [
        { kind: 'p', s: [
          ['Since subtracting a number is adding it with the opposite sign, $2x - 3y + 5 = 2x + (-3y) + 5$ is a sum of $2x$, $-3y$ and $5$.', '어떤 수를 빼는 것은 부호를 바꾸어 더하는 것이므로 $2x - 3y + 5 = 2x + (-3y) + 5$는 $2x$, $-3y$, $5$의 합이다.'],
          ['Each of these is a **term**, and a term that is just a number, like $5$, is a **constant term**.', '이 하나하나를 **항**이라 하고, $5$처럼 수로만 이루어진 항을 **상수항**이라고 한다.'],
          ['In a term like $-3y$, the number multiplied by the letter is the **coefficient**, so the coefficient of $x$ is $2$ and that of $y$ is $-3$.', '$-3y$처럼 수와 문자의 곱으로 된 항에서 문자에 곱해진 수를 그 문자의 **계수**라고 하며, $x$의 계수는 $2$, $y$의 계수는 $-3$이다.'],
          ['An expression that is a sum of one or more terms is a **polynomial**, and a polynomial with only one term, like $-4a$, is a **monomial**.', '한 개 또는 두 개 이상의 항의 합으로 이루어진 식을 **다항식**이라 하고, $-4a$처럼 항이 하나뿐인 다항식을 **단항식**이라고 한다.'],
          ['The **degree** of a term is how many letters are multiplied in it: $5x$ has degree $1$, and $3x^2 = 3 × x × x$ has degree $2$.', '항에서 문자가 곱해진 개수를 그 항의 **차수**라고 하며, $5x$의 차수는 $1$, $3x^2 = 3 × x × x$의 차수는 $2$이다.'],
          ['The degree of a polynomial is the highest degree of its terms, and a polynomial of degree $1$, like $2x + 1$, is a **linear expression**.', '다항식에서 차수가 가장 큰 항의 차수를 그 다항식의 차수라 하고, $2x + 1$처럼 차수가 $1$인 다항식을 **일차식**이라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Why is $\\frac{x}{3}$ a linear expression, but $\\frac{3}{x}$ is not?', '왜 $\\frac{x}{3}$는 일차식인데 $\\frac{3}{x}$은 일차식이 아닐까?'],
          ['The first is $\\frac{x}{3} = \\frac{1}{3} × x$, a number times $x$, so it is a term of degree $1$.', '앞의 식은 $\\frac{x}{3} = \\frac{1}{3} × x$, 즉 수와 $x$의 곱이므로 차수가 $1$인 항이다.'],
          ['But $\\frac{3}{x} = 3 ÷ x$ divides by a letter, and the terms of a polynomial only multiply letters, so it is not a polynomial at all.', '하지만 $\\frac{3}{x} = 3 ÷ x$는 문자로 나누는 식인데 다항식의 항은 문자를 곱하기만 하므로, 이 식은 다항식이 아니다.'],
        ] },
        { kind: 'check', q: ['For $-x^2 + \\frac{x}{2} - 7$, find the terms, the constant term, the coefficient of $x$ and the degree.', '$-x^2 + \\frac{x}{2} - 7$에서 항, 상수항, $x$의 계수, 다항식의 차수를 구하여라.'], a: [
          ['The terms are $-x^2$, $\\frac{x}{2}$ and $-7$, so the constant term is $-7$, the coefficient of $x$ is $\\frac{1}{2}$ and the degree is $2$.', '항은 $-x^2$, $\\frac{x}{2}$, $-7$이므로 상수항은 $-7$, $x$의 계수는 $\\frac{1}{2}$, 차수는 $2$이다.'],
        ] },
      ],
    },
    {
      title: ['Multiplying and dividing a linear expression by a number', '일차식과 수의 곱셈, 나눗셈'],
      blocks: [
        { kind: 'p', s: [
          ['To multiply a monomial by a number, multiply the numbers: $4x × 3 = 4 × 3 × x = 12x$.', '단항식과 수의 곱은 $4x × 3 = 4 × 3 × x = 12x$처럼 수끼리 곱하여 문자 앞에 쓴다.'],
          ['To divide it by a number, multiply by the reciprocal: $12x ÷ 4 = 12x × \\frac{1}{4} = 3x$.', '단항식을 수로 나눌 때는 $12x ÷ 4 = 12x × \\frac{1}{4} = 3x$처럼 나누는 수의 역수를 곱한다.'],
          ['For a linear expression with two terms, the **distributive law** multiplies the number into every term: $3(2x + 1) = 6x + 3$.', '항이 두 개인 일차식에 수를 곱할 때는 **분배법칙**을 이용하여 $3(2x + 1) = 6x + 3$처럼 각 항에 수를 곱한다.'],
        ] },
        { kind: 'figure', w: 300, h: 132, caption: ['The area is $3(2x + 1)$ as a whole and $6x + 3$ in two parts.', '넓이는 전체로 보면 $3(2x + 1)$이고, 두 부분으로 나누어 보면 $6x + 3$이다.'], svg: `
          <rect class="fill" x="210" y="30" width="60" height="70"/>
          <rect class="ln none" x="30" y="30" width="180" height="70"/>
          <rect class="ln none" x="210" y="30" width="60" height="70"/>
          <text class="it" x="120" y="22" text-anchor="middle">2x</text>
          <text class="lbl" x="240" y="22" text-anchor="middle">1</text>
          <text class="lbl" x="18" y="70" text-anchor="middle">3</text>
          <text class="it" x="120" y="70" text-anchor="middle">6x</text>
          <text class="lbl" x="240" y="70" text-anchor="middle">3</text>
          <line class="soft" x1="30" y1="106" x2="270" y2="106"/>
          <line class="soft" x1="30" y1="102" x2="30" y2="110"/>
          <line class="soft" x1="270" y1="102" x2="270" y2="110"/>
          <text class="it" x="150" y="122" text-anchor="middle">2x + 1</text>` },
        { kind: 'why', s: [
          ['Why does the $3$ multiply both terms?', '왜 $3$을 두 항에 모두 곱할까?'],
          ['Picture a rectangle $3$ tall and $2x + 1$ wide, cut into a part $2x$ wide and a part $1$ wide.', '세로의 길이가 $3$, 가로의 길이가 $2x + 1$인 직사각형을 가로의 길이가 $2x$인 부분과 $1$인 부분으로 나누어 보자.'],
          ['The two parts have areas $6x$ and $3$, and together they make the whole area $3(2x + 1)$.', '두 부분의 넓이는 $6x$와 $3$이고, 이를 합하면 전체 넓이 $3(2x + 1)$이 된다.'],
          ['If you multiplied only the first term, you would lose the small part on the right.', '첫째 항에만 곱하면 오른쪽의 작은 부분을 빠뜨리게 된다.'],
        ] },
        { kind: 'p', s: [
          ['To divide a linear expression by a number, multiply by the reciprocal and distribute: $(8x - 6) ÷ 2 = (8x - 6) × \\frac{1}{2} = 4x - 3$.', '일차식을 수로 나눌 때는 $(8x - 6) ÷ 2 = (8x - 6) × \\frac{1}{2} = 4x - 3$처럼 나누는 수의 역수를 곱하여 분배법칙을 이용한다.'],
        ] },
        { kind: 'example', q: ['Simplify $-2(3x - 4)$ and $(9y + 6) ÷ (-\\frac{3}{2})$.', '$-2(3x - 4)$와 $(9y + 6) ÷ (-\\frac{3}{2})$을 간단히 하여라.'], steps: [
          ['$-2(3x - 4) = (-2) × 3x + (-2) × (-4) = -6x + 8$', '$-2(3x - 4) = (-2) × 3x + (-2) × (-4) = -6x + 8$'],
          ['$(9y + 6) ÷ (-\\frac{3}{2}) = (9y + 6) × (-\\frac{2}{3}) = -6y - 4$', '$(9y + 6) ÷ (-\\frac{3}{2}) = (9y + 6) × (-\\frac{2}{3}) = -6y - 4$'],
        ] },
        { kind: 'check', q: ['Simplify $(15x - 10) ÷ 5$ and $-(4 - x)$.', '$(15x - 10) ÷ 5$와 $-(4 - x)$를 간단히 하여라.'], a: [
          ['$(15x - 10) × \\frac{1}{5} = 3x - 2$, and $-(4 - x) = (-1) × 4 + (-1) × (-x) = -4 + x$, usually written $x - 4$.', '$(15x - 10) × \\frac{1}{5} = 3x - 2$이고, $-(4 - x) = (-1) × 4 + (-1) × (-x) = -4 + x$이며, 보통 $x - 4$로 쓴다.'],
        ] },
      ],
    },
    {
      title: ['Like terms, and adding and subtracting linear expressions', '동류항과 일차식의 덧셈, 뺄셈'],
      blocks: [
        { kind: 'p', s: [
          ['Terms with the same letter and the same degree, like $2x$ and $-5x$, are **like terms**, and constant terms are like terms too.', '$2x$와 $-5x$처럼 문자와 차수가 각각 같은 항을 **동류항**이라 하고, 상수항끼리도 동류항이다.'],
          ['Like terms combine by the distributive law used backwards: $2x + 3x = (2 + 3)x = 5x$.', '동류항은 분배법칙을 거꾸로 이용하여 $2x + 3x = (2 + 3)x = 5x$처럼 하나로 모은다.'],
        ] },
        { kind: 'why', s: [
          ['Why can $2x + 3x$ become one term, but $2x + 3$ cannot?', '왜 $2x + 3x$는 한 항으로 모을 수 있는데 $2x + 3$은 그럴 수 없을까?'],
          ['Think of $x$ as the number of pencils in one box: $2$ boxes and $3$ boxes make $5$ boxes, whatever is inside.', '$x$를 연필 한 상자에 든 연필 수라고 생각하면, 상자 안에 몇 자루가 들었든 $2$상자와 $3$상자를 합하면 $5$상자이다.'],
          ['But $2$ boxes and $3$ loose pencils are neither $5$ boxes nor $5$ pencils, so $2x + 3$ stays as it is.', '하지만 $2$상자와 낱개 연필 $3$자루를 합한 것은 $5$상자도 $5$자루도 아니므로 $2x + 3$은 그대로 둔다.'],
        ] },
        { kind: 'p', s: [
          ['To add or subtract linear expressions, remove the brackets first and then collect like terms.', '일차식의 덧셈과 뺄셈은 괄호를 먼저 풀고, 동류항끼리 모아서 계산한다.'],
          ['A $-$ in front of a bracket means multiplying by $-1$, so it changes the sign of every term inside: $-(2x - 5) = -2x + 5$.', '괄호 앞의 $-$는 $-1$을 곱한다는 뜻이므로, $-(2x - 5) = -2x + 5$처럼 괄호 안 모든 항의 부호가 바뀐다.'],
        ] },
        { kind: 'example', q: ['Simplify $3(2x - 1) - (4x - 5)$.', '$3(2x - 1) - (4x - 5)$를 간단히 하여라.'], steps: [
          ['Remove the brackets: $6x - 3 - 4x + 5$.', '괄호를 풀면 $6x - 3 - 4x + 5$이다.'],
          ['Collect like terms: $(6x - 4x) + (-3 + 5) = 2x + 2$.', '동류항끼리 모으면 $(6x - 4x) + (-3 + 5) = 2x + 2$이다.'],
          ['Check at $x = 1$: $3(2 - 1) - (4 - 5) = 4$ and $2 × 1 + 2 = 4$.', '확인: $x = 1$일 때 $3(2 - 1) - (4 - 5) = 4$이고 $2 × 1 + 2 = 4$이다.'],
        ] },
        { kind: 'check', q: ['Simplify $\\frac{x + 1}{2} - \\frac{x - 3}{3}$.', '$\\frac{x + 1}{2} - \\frac{x - 3}{3}$을 간단히 하여라.'], a: [
          ['Over the common denominator $6$, it is $\\frac{3(x + 1) - 2(x - 3)}{6} = \\frac{3x + 3 - 2x + 6}{6} = \\frac{x + 9}{6}$.', '분모를 $6$으로 통분하면 $\\frac{3(x + 1) - 2(x - 3)}{6} = \\frac{3x + 3 - 2x + 6}{6} = \\frac{x + 9}{6}$이다.'],
          ['This can also be written $\\frac{1}{6}x + \\frac{3}{2}$.', '이것은 $\\frac{1}{6}x + \\frac{3}{2}$으로 쓸 수도 있다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['substitute', '대입'],
    ['value of an expression', '식의 값'],
    ['term', '항'],
    ['constant term', '상수항'],
    ['coefficient', '계수'],
    ['polynomial', '다항식'],
    ['monomial', '단항식'],
    ['degree', '차수'],
    ['linear expression', '일차식'],
    ['distributive law', '분배법칙'],
    ['like terms', '동류항'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 6, Unit 6: Expressions and Equations', url: 'https://im.kendallhunt.com/MS/students/1/6/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 6: Expressions, Equations, and Inequalities', url: 'https://im.kendallhunt.com/MS/students/2/6/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 2.1 Use the Language of Algebra', url: 'https://openstax.org/books/prealgebra-2e/pages/2-1-use-the-language-of-algebra', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 2.2 Evaluate, Simplify, and Translate Expressions', url: 'https://openstax.org/books/prealgebra-2e/pages/2-2-evaluate-simplify-and-translate-expressions', licence: 'CC BY-NC-SA 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 7.3 Distributive Property', url: 'https://openstax.org/books/prealgebra-2e/pages/7-3-distributive-property', licence: 'CC BY-NC-SA 4.0' },
  ],
};
