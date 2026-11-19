import {
  HOLES_PER_COURSE,
  PENALTY_STROKES,
  analyzePlayer,
  courseLabel,
  coursePar,
  entered,
  formatToPar,
  holeCount,
  holeLabel,
  playerName,
  playerTotals,
  ranking,
  strokes,
  type Round,
} from './round';

export function dateLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

const venueOf = (round: Round) => round.venue.trim() || '파크골프';

/** Whether a word ends in a final consonant, so it takes 이 rather than 가. Digits are read as numbers (1 일, 2 이, …). */
function hasFinalConsonant(word: string): boolean {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0;
  if (/[0-9]/.test(last)) return '013678'.includes(last);
  return true;
}

const subjectParticle = (word: string) => (hasFinalConsonant(word) ? '이' : '가');

/** The leaders of the ranking: names, their strokes and whether they share first place. */
function leaders(round: Round) {
  const result = ranking(round);
  if (!result) return null;
  const first = result.ranks.filter((r) => r.rank === 1);
  return { holes: result.holes, strokes: first[0].strokes, names: first.map((r) => playerName(round, r.player)), tied: first.length > 1 };
}

export function reportSubject(round: Round): string {
  const base = `${venueOf(round)} ${dateLabel(round.date)} ${holeCount(round)}홀`;
  if (round.players.length === 1) {
    const t = playerTotals(round, 0);
    return t.holes ? `${base} ${t.strokes}타 (${formatToPar(t.strokes - t.par)})` : base;
  }
  const lead = leaders(round);
  if (!lead) return base;
  return `${base} · ${lead.tied ? '공동 1위' : '1위'} ${lead.names.join('·')} ${lead.strokes}타`;
}

/** Plain-language notes on the round, shared by the page and the report. */
export function insights(round: Round): string[] {
  const out: string[] = [];
  const lead = leaders(round);
  if (lead) {
    const names = lead.names.join('·');
    out.push(lead.tied
      ? `${names}${subjectParticle(names)} ${lead.holes}홀 ${lead.strokes}타로 공동 1위입니다.`
      : `1위는 ${names}입니다(${lead.holes}홀 ${lead.strokes}타).`);
  }
  const players = round.players.map((_, p) => analyzePlayer(round, p));
  const aces = players.flatMap((a) => a.holeInOnes.map((hole) => `${playerName(round, a.player)} ${holeLabel(round, hole)}`));
  if (aces.length) out.push(`홀인원을 축하합니다: ${aces.join(', ')}.`);
  const penalties = players.filter((a) => a.totals.penalties > 0).map((a) => `${playerName(round, a.player)} ${a.totals.penalties}회(${a.totals.penalties * PENALTY_STROKES}타)`);
  if (penalties.length) out.push(`벌타: ${penalties.join(', ')}. 벌타는 모두 2타입니다.`);
  for (const a of players) {
    if (!a.best || !a.worst) continue;
    out.push(`${playerName(round, a.player)}: 가장 잘한 홀 ${holeLabel(round, a.best.hole)}(${formatToPar(a.best.toPar)}), 아쉬운 홀 ${holeLabel(round, a.worst.hole)}(${formatToPar(a.worst.toPar)}).`);
  }
  return out;
}

/** The round as plain text for email or sharing: ranking, totals, each course hole by hole, then notes. */
export function reportText(round: Round): string {
  const courses = round.courses.map((c, i) => courseLabel(c, i)).join('·');
  const lines = [`${venueOf(round)} · ${dateLabel(round.date)} · ${holeCount(round)}홀 (${courses})`];
  const players = round.players.map((_, p) => analyzePlayer(round, p));
  if (!players.some((a) => a.totals.holes)) {
    lines.push('', '아직 적은 타수가 없습니다.');
    return lines.join('\n');
  }
  const result = ranking(round);
  if (result) {
    lines.push('', `[순위] 모두 끝낸 ${result.holes}홀 기준`);
    for (const r of result.ranks) lines.push(`${r.tied ? '공동 ' : ''}${r.rank}위 ${playerName(round, r.player)} ${r.strokes}타 (${formatToPar(r.toPar)})`);
  }
  lines.push('', '[합계]');
  for (const a of players) {
    const t = a.totals;
    const extra = [t.penalties ? `벌타 ${t.penalties}회(${t.penalties * PENALTY_STROKES}타)` : '', t.holeInOnes ? `홀인원 ${t.holeInOnes}` : ''].filter(Boolean);
    lines.push(`${playerName(round, a.player)}: ${t.holes ? `${t.strokes}타 (${formatToPar(a.toPar)}) · ${t.holes}홀` : '기록 없음'}${extra.length ? ` · ${extra.join(' · ')}` : ''}`);
  }
  round.courses.forEach((course, c) => {
    const holes = Array.from({ length: HOLES_PER_COURSE }, (_, i) => c * HOLES_PER_COURSE + i);
    if (!holes.some((h) => round.scores[h].some(entered))) return;
    lines.push('', `${courseLabel(course, c)} (Par ${coursePar(course)})`, `Par ${course.pars.join(' ')}`);
    round.players.forEach((_, p) => {
      const cells = holes.map((h) => (entered(round.scores[h][p]) ? String(strokes(round.scores[h][p])) : '-'));
      const total = players[p].byCourse[c];
      lines.push(`${playerName(round, p)} ${cells.join(' ')} = ${total.holes ? total.strokes : '-'}`);
    });
  });
  const aces = players.flatMap((a) => a.holeInOnes.map((hole) => `${playerName(round, a.player)} ${holeLabel(round, hole)}`));
  if (aces.length) lines.push('', `홀인원: ${aces.join(', ')}`);
  const notes = insights(round);
  if (notes.length) lines.push('', '[정리]', ...notes.map((s) => `- ${s}`));
  return lines.join('\n');
}

/** A mailto: link that opens the mail app with the report filled in; the recipient is left to the user. */
export function mailtoHref(round: Round): string {
  return `mailto:?subject=${encodeURIComponent(reportSubject(round))}&body=${encodeURIComponent(reportText(round))}`;
}
