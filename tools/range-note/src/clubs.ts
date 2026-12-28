// The clubs a session can be practised with, in the order of the bag. Ids are stored; names are shown and copied.
export const CLUBS = [
  { id: 'dr', name: '드라이버' },
  { id: '3w', name: '3번 우드' },
  { id: '5w', name: '5번 우드' },
  { id: 'ut', name: '유틸리티' },
  { id: '4i', name: '4번 아이언' },
  { id: '5i', name: '5번 아이언' },
  { id: '6i', name: '6번 아이언' },
  { id: '7i', name: '7번 아이언' },
  { id: '8i', name: '8번 아이언' },
  { id: '9i', name: '9번 아이언' },
  { id: 'pw', name: '피칭' },
  { id: 'aw', name: '어프로치' },
  { id: 'sw', name: '샌드' },
  { id: 'pt', name: '퍼터' },
] as const;

export type ClubId = (typeof CLUBS)[number]['id'];

const NAMES = new Map<string, string>(CLUBS.map((club) => [club.id, club.name]));

export const isClub = (value: unknown): value is ClubId => typeof value === 'string' && NAMES.has(value);

export const clubName = (id: ClubId): string => NAMES.get(id) ?? id;

/** A club's own drawing (v14): the driver, the fairway woods, the utility, the irons, the wedges and the putter each by
 *  its head, face-on as it sits behind the ball (src/icon-set.ts). */
export type ClubGlyph = 'driver' | 'wood' | 'hybrid' | 'iron' | 'wedge' | 'putter';
const GLYPHS: Readonly<Record<ClubId, ClubGlyph>> = {
  dr: 'driver', '3w': 'wood', '5w': 'wood', ut: 'hybrid',
  '4i': 'iron', '5i': 'iron', '6i': 'iron', '7i': 'iron', '8i': 'iron', '9i': 'iron',
  pw: 'wedge', aw: 'wedge', sw: 'wedge', pt: 'putter',
};
export const clubGlyph = (id: ClubId): ClubGlyph => GLYPHS[id];
