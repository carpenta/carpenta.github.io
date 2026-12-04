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

/** The golf set's drawing for a club (Fairway Note's): a driver's head for the woods and the utility, an iron for the irons and wedges, the blade for the putter. */
export type ClubGlyph = 'driver' | 'approach' | 'putter';
const WOODS: readonly string[] = ['dr', '3w', '5w', 'ut'];
export const clubGlyph = (id: ClubId): ClubGlyph => (id === 'pt' ? 'putter' : WOODS.includes(id) ? 'driver' : 'approach');
