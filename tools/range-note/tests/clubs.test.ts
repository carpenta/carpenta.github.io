import { describe, expect, it } from 'vitest';
import { CLUBS, clubGlyph } from '../src/clubs';

describe('a club\'s drawing', () => {
  it('draws the woods and the utility as a driver, the irons and wedges as an iron, the putter as its blade', () => {
    expect(Object.fromEntries(CLUBS.map((club) => [club.id, clubGlyph(club.id)]))).toEqual({
      dr: 'driver', '3w': 'driver', '5w': 'driver', ut: 'driver',
      '4i': 'approach', '5i': 'approach', '6i': 'approach', '7i': 'approach', '8i': 'approach', '9i': 'approach',
      pw: 'approach', aw: 'approach', sw: 'approach', pt: 'putter',
    });
  });
});
