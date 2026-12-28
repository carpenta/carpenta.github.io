import { describe, expect, it } from 'vitest';
import { CLUBS, clubGlyph } from '../src/clubs';
import { SHAPES } from '../src/icon-set';

describe('a club\'s drawing (v14)', () => {
  it('draws each kind of club by its own head: the driver, the fairway woods, the utility, the irons, the wedges and the putter', () => {
    expect(Object.fromEntries(CLUBS.map((club) => [club.id, clubGlyph(club.id)]))).toEqual({
      dr: 'driver', '3w': 'wood', '5w': 'wood', ut: 'hybrid',
      '4i': 'iron', '5i': 'iron', '6i': 'iron', '7i': 'iron', '8i': 'iron', '9i': 'iron',
      pw: 'wedge', aw: 'wedge', sw: 'wedge', pt: 'putter',
    });
  });

  it('draws every head solid, its grooves and lines cut into it, on a shaft at the club\'s lie', () => {
    for (const glyph of ['driver', 'wood', 'hybrid', 'iron', 'wedge', 'putter'] as const) {
      const drawing = SHAPES[glyph];
      expect(drawing, glyph).toMatch(/<path class="ic-s" fill-rule="evenodd" d="[^"]+Z[^"]*Z"\/>/);
      expect(drawing, glyph).toMatch(/^<path d="M[\d. ]+(?:[VHL][\d. ]+)*"\/>/);
    }
    // The grooves: none on the woods, two on the utility, three on an iron, four on a wedge.
    const cuts = (glyph: keyof typeof SHAPES) => (SHAPES[glyph].match(/H[\d.]+V[\d.]+H[\d.]+Z/g) ?? []).length;
    expect([cuts('driver'), cuts('wood'), cuts('hybrid'), cuts('iron'), cuts('wedge')]).toEqual([0, 0, 2, 3, 4]);
  });
});
