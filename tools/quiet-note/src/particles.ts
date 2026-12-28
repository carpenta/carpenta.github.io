// The particle after a name the user typed: 이/가, 을/를, 과/와. A word that ends in a syllable with a final consonant
// takes the first form (사랑이, 사랑을, 사랑과); one without takes the second (목자가, 목자를, 감사와). A word that ends in
// anything else, a digit or a Latin letter, gets both forms, 을(를), since how it is read aloud is not known.

const FORMS = {
  이: ['이', '가'],
  을: ['을', '를'],
  과: ['과', '와'],
} as const;

export type Particle = keyof typeof FORMS;

/** The particle that follows `word`: particle('목자', '을') is '를'. */
export function particle(word: string, kind: Particle): string {
  const [withFinal, withoutFinal] = FORMS[kind];
  const code = word.charCodeAt(word.length - 1);
  if (!(code >= 0xac00 && code <= 0xd7a3)) return `${withFinal}(${withoutFinal})`;
  return (code - 0xac00) % 28 ? withFinal : withoutFinal;
}
