# Writing a chapter

Math Note teaches the Korean middle-school curriculum (2022 revision) in English. A reader is a Korean student, 13 to 15 years old, who reads English as a second language. Each English sentence carries its Korean reading, shown only when the reader long-presses the sentence. `tests/content.test.ts` checks every rule below that a machine can check.

## Voice and level

- Plain English for a learner: short sentences (12–18 words is usual, 34 at most), common words, active voice, "you" and "we".
- Every math word is **bold** where it first appears and listed in the chapter's `terms` with the Korean textbook's term.
- Dig into **why**. Each rule comes from a pattern, a picture or a reason the reader can follow: show where the rule comes from, then state it, then use it. Never say "just remember". A `why` box holds the reason in two to six sentences.
- Be exact. Every number, every step and every answer is checked twice. A check question has one clear answer.

## Shape

- `bigIdea`: one sentence, the question the chapter answers or the idea it builds.
- Three to six sections. A section usually runs: `p` (what and where it shows up) → `why` → `math` (the rule, displayed) → `example` → `check`. At least all but one section have a `why` box. A chapter has at least two `example`s, three `check`s and 40 sentences (most have 50–80).
- `list`: short points, each a sentence.
- `figure`: optional, up to three a chapter, where a picture carries the reason (an angle, a number line, a graph).

## Markup

- Math sits between `$…$` inside sentences: `the product $2 × 3$`, `$x = 4$`, `$a^2$`, `$\\frac{1}{2}$`, `$\\sqrt{2}$`, `$\\overline{AB}$`. In a TypeScript string a backslash is written twice.
- Letters in math are variables and show in italic; `sin`, `cos` and `tan` stay upright. `-` becomes a minus sign. `^`/`_` raise or lower the next digit run, character or `{group}`. `\\text{…}` puts words in a math line.
- A `math` block's lines are math already: no `$`.
- A sentence that is only math (a step like `$24 = 2^3 × 3$`) keeps the same text on its Korean side; it has nothing to translate and takes no long press.
- `**word**` marks a key word. Mark only words listed in `terms` (a plural matches its singular).
- Characters: ASCII, Hangul in KS X 1001 (the bundled font's set), and `× ÷ − ± ≤ ≥ ≠ ≈ π ° · ∠ △ ∥ ⊥ ≡ ≅ ∽ … ‘ ’ “ ” — – √ ∞ ′ ″ → ⋯ ∴`. Nothing else.
- Use the Korean textbooks' notation, since that is what the reader's class uses: congruent `≡`, similar `∽` (say once that American books write `≅` and `~`), a segment `$\\overline{AB}$`, its length `AB`, an angle `∠ABC`, a triangle `△ABC`, a point `$(2, -3)$`, division `÷`.

## The Korean side

- Natural Korean in the plain written style of a Korean textbook (`-다`, `-자`, `-보자`), not a word-for-word copy. One English sentence, one Korean sentence.
- Use the textbook's terms: 소수 (prime), 합성수, 거듭제곱, 밑, 지수, 소인수, 소인수분해, 최대공약수, 최소공배수, 서로소, 약수, 배수, 정수, 양의 정수, 음의 정수, 유리수, 절댓값, 수직선, 항, 계수, 상수항, 차수, 일차식, 동류항, 등식, 방정식, 해, 항등식, 이항, 순서쌍, 좌표평면, 사분면, 원점, 정비례, 반비례, 교점, 선분, 반직선, 직선, 중점, 맞꼭지각, 수직이등분선, 수선의 발, 동위각, 엇각, 꼬인 위치, 작도, 합동, 대응변, 대응각, 다각형, 내각, 외각, 대각선, 부채꼴, 호, 현, 중심각, 다면체, 정다면체, 회전체, 겉넓이, 부피, 줄기와 잎 그림, 도수분포표, 계급, 도수, 히스토그램, 도수분포다각형, 상대도수, 평균, 중앙값, 최빈값, 대푯값, 유한소수, 무한소수, 순환소수, 순환마디, 지수법칙, 다항식, 단항식, 부등식, 연립방정식, 대입법, 가감법, 함수, 함숫값, 일차함수, 기울기, x절편, y절편, 평행이동, 이등변삼각형, 외심, 내심, 평행사변형, 닮음, 닮음비, 피타고라스 정리, 경우의 수, 확률, 사건, 제곱근, 근호, 무리수, 실수, 분모의 유리화, 곱셈 공식, 인수, 인수분해, 완전제곱식, 이차방정식, 중근, 근의 공식, 이차함수, 포물선, 꼭짓점, 축, 삼각비, 사인, 코사인, 탄젠트, 원주각, 접선, 접점, 편차, 분산, 표준편차, 산포도, 사분위수, 상자그림, 산점도, 상관관계.
- Keep each `$…$` the same on both sides.

## Figures

A figure is the inside of `<svg viewBox="0 0 w h">` (w 120–360, h 60–360) in a template literal. Allowed tags: `g line path circle ellipse rect polygon polyline text`. Allowed attributes: positions and sizes, `d`, `points`, `class`, `text-anchor`, and `transform` with `translate`/`rotate` only. Classes: `ln` (ink line), `soft` (guide or grid), `acc` (the part the text is about, navy), `dash`, `fill` (light navy area), `dot` (a solid point; give it `r="3"`), `lbl` (a label), `sm` (a smaller label), `it` (an italic label for a variable), `none` (a closed shape with no fill), `open` (an open point, filled with the paper so lines behind it stop at its edge: `<circle class="ln acc open" r="4"/>`). No colours, widths or fonts: the stylesheet gives them. Labels are English letters, numbers and symbols, never Hangul. Write characters, not entities (`°`, `−`), except `&lt; &gt; &amp;`. Leave 10 units of margin so labels are not cut off.

```ts
{ kind: 'figure', w: 320, h: 70, caption: ['$-3$ and $3$ are both 3 units from 0.', '$-3$과 $3$은 모두 0에서 3만큼 떨어져 있다.'], svg: `
  <line class="ln" x1="10" y1="35" x2="310" y2="35"/>
  <circle class="dot" cx="160" cy="35" r="3"/><text class="lbl" x="160" y="58" text-anchor="middle">0</text>
  <circle class="dot acc" cx="70" cy="35" r="3"/><text class="lbl" x="70" y="58" text-anchor="middle">−3</text>
  <circle class="dot acc" cx="250" cy="35" r="3"/><text class="lbl" x="250" y="58" text-anchor="middle">3</text>` }
```

## Sources and licences

- **Illustrative Mathematics.** IM 6–8 Math and IM 9–12 Math (first edition) are licensed under CC BY 4.0, which allows adapting them with credit. Read the unit's family support page (`https://im.kendallhunt.com/MS/families/<g>/<u>/index.html`) and the lesson summaries of its student pages (`https://im.kendallhunt.com/MS/students/<g>/<u>/index.html`, where `<g>` 1, 2, 3 is grade 6, 7, 8; high school is `/HS/students/<course>/<u>/` with Algebra 1 = 1, Geometry = 2), and adapt their explanations, examples and representations (tape diagrams, hanger diagrams, number lines, area models). Record each unit you adapted from as `{ use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 5: Rational Number Arithmetic', url: '<the unit's student page>', licence: 'CC BY 4.0' }`. Mark a unit `adapted` only if this chapter's text really draws on it; a unit for further study is `link`. IM v.360 (the 2024 edition, CC BY-NC) is not used.
- **OpenStax.** Prealgebra 2e and Elementary Algebra 2e are CC BY-NC-SA 4.0, and OpenStax does not allow its books to be fed to generative AI. Never open or copy their pages: link a section only, as `{ use: 'link', title: 'OpenStax Prealgebra 2e, 2.5 Prime Factorization and the Least Common Multiple', url: 'https://openstax.org/books/prealgebra-2e/pages/2-5-prime-factorization-and-the-least-common-multiple', licence: 'CC BY-NC-SA 4.0' }`. A section's address is its number and title in lower case with hyphens; check it answers with `curl -sI` (the status only).
- No other source. Nothing from Khan Academy, CK-12, EngageNY or Eureka Math.

## A chapter file

`src/chapters/NN-id.ts`, where `NN` is the chapter's place in `src/outline.ts` and `id` its id. It exports `chapter: Chapter` (`src/types.ts`). `src/chapters/01-prime-factorization.ts` is the model.

```sh
bunx vitest run tests/content.test.ts -t "<id>"   # one chapter's checks
```
