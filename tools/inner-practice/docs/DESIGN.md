# Design

A practice book for the reader's inner life, built on Jim Murphy's *Inner Excellence*: a minute in the morning, five in the evening, one short exercise a day, eight weeks. Week 1 is in; the other seven are listed by title only.

## One thing at a time

- 오늘 opens on the one thing to do now. Before 15:00 that is the morning's three questions, after it the evening's five.
- A question has a screen to itself. A desert seen through a wall opens wider with each answer; there is no score, streak or badge.
- The evening goes from what happened, to the thought and feeling, to the worry under it, to what was done and whether it helped, to one sentence kept and one small act for tomorrow. An evening with no shaken moment asks for the most focused one instead (three questions).
- The sentence comes back after 3, 7 and 21 days and can be rewritten. 기록 groups sentences by worry, so a repeated worry shows itself.

## On a phone

- Keys sit at the bottom, 52px high, at least 44px everywhere. Fields are 17px, so iOS does not zoom in on them.
- A question's screen takes its height and place from the visual viewport (`src/viewport.ts`). With the keyboard up the picture folds away and the field and 다음 stay above the keys.
- Each question is a history entry, so the phone's back button steps back one question. Finishing goes back over all of them at once (`history.go`), so back from 오늘 never re-enters a finished evening. Tabs replace each other.
- Everything is written to localStorage at each change; there is no save button and nothing is lost when the app is closed. Opening the app writes nothing.

## Words

Questions and screens speak to the reader (~요). Reading and answers are plain written Korean (~다). The book is paraphrased with the page of its free excerpt; none of it is copied.

## Limits

No reminders: a web page without a server cannot send them. No sync between devices beyond the backup file.
