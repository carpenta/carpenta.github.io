# Design

A practice book for the reader's inner life, built on Jim Murphy's *Inner Excellence*: a minute in the morning, a minute when the mind wavers, five in the evening, one short exercise a day, eight weeks. Week 1 is in; the other seven are listed by title only.

## One thing at a time

- 오늘 opens on the one thing to do now. Before 15:00 that is the morning's three questions, after it the evening's six. In between, the one thing is the pause.
- A question has a screen to itself. A landscape seen through a wall opens wider with each answer; there is no score, streak or badge.
- The evening goes from what happened, to the thought and feeling, to the worry under it, to what was done and whether it helped (beside what the morning had planned), to one sentence kept and one small act for tomorrow. An evening with no shaken moment asks for the most focused one instead (three questions).
- The sentence comes back after 3, 7 and 21 days and can be rewritten. 기록 groups sentences by worry, so a repeated worry shows itself.

## One day holds together

- What is decided comes back where it is needed. The morning's plan is shown in the pause and again in the evening; the evening's small act is shown the next morning and can be ticked the next evening, as can the week's daily practice.
- The pause is for the moment itself: six breaths with the sun, or at night the moon (four seconds up, six down), what happened, one thing to do now. Every step can be left empty, and only breathing writes nothing. What was written is offered in the evening's second question.
- If-then plans work better when they are gone over again (Sheeran, Listrom and Gollwitzer 2024), and following progress helps more when it is written down (Harkin et al. 2016). Breathing out for longer than in felt calmer to 30 people (Van Diest et al. 2014), but slow breathing did no better than a paced placebo in 400 (Fincham et al. 2023), so the breath is only the way to stop and the app promises nothing from it.

## The picture

- An old road goes over a flowering hill, past a great tree, down to a town by a lake with mountains behind it: a place to come back to, not an empty one. Its mood is that of painted fantasy landscapes (clear pale skies, layered greens, warm windows at night); the composition is this package's own and shows no one.
- It follows the real hour: dawn, day, dusk and night come from the sun's height, worked out in the app (`src/sky.ts`). It does not follow the morning and evening of the questions.
- It follows the weather of a town the reader picks: clear, clouds, overcast, fog, rain, snow. Until a town is picked nothing is asked of anyone, and 오늘 offers the choice once, at the end of the page. The phone's own position is never asked for. An answer is asked for again after half an hour and dropped after three; without one the picture keeps to the hour.
- `scripts/paint` paints it in layers: a sky and a land for each hour, with the sun drawn between them so that it can move. `bun run paint` makes the same sheets every time.
- The word on the sky keeps a contrast of 4.5:1 under every hour and weather; the sky is painted quieter where it stands, and `tests/e2e.spec.ts` measures it. Rain and snow stand still for a reader who asks for less motion.

## On a phone

- One colour is for what can be pressed or has been chosen, and it comes from the picture: the far mountains' purple at dusk, their blue at every other hour. It is flat, with no gradient. The sun's own colour is only for the sun.
- One key goes on. On 오늘 the sun in the picture starts the questions (the whole picture answers a tap); in the questions it is a round key at the bottom right. It takes no row of its own on 오늘. Once the evening is written the sun stays where it is and is no key: the picture shows the real sky, so the sun cannot set because of what was written. In the pause it rises and sets with the breath, and its word stands to its left, so the two never meet. A key that cannot be pressed yet is an unlit ring.
- Every other key is a small capsule as wide as its word, never the width of the page. Keys are at least 44px high. Fields are 17px, so iOS does not zoom in on them.
- A question's screen takes its height and place from the visual viewport (`src/viewport.ts`). With the keyboard up the picture folds away and the field and 다음 stay above the keys.
- Each question is a history entry, so the phone's back button steps back one question. Finishing goes back over all of them at once (`history.go`), so back from 오늘 never re-enters a finished evening. Tabs replace each other.
- Everything is written to localStorage at each change; there is no save button and nothing is lost when the app is closed. Opening the app writes nothing.

## Words

Questions and screens speak to the reader (~요). Reading and answers are plain written Korean (~다). The book is paraphrased with the page of its free excerpt; none of it is copied.

## Limits

Open-Meteo's free service is for non-commercial use: with advertisements or a paid version the app would need its paid plan or another source.

No reminders: a web page without a server cannot send them. No sync between devices beyond the backup file.
