import test from 'node:test';
import assert from 'node:assert/strict';
import { warehouse } from '../name-routes.mjs';

// Playfair Display italic, measured in ems for "Matthew Shang." in Edge.
const glyphs = [
  [.465,-.03,1.03,.72], [1.069,.065,.52,.55], [1.491,-.01,.38,.7],
  [1.764,-.01,.38,.7], [2.077,-.07,.54,.82], [2.54,.065,.46,.55],
  [3.011,.06,.64,.56], [3.767,-.035,.64,.75], [4.228,-.07,.54,.82],
  [4.721,.065,.52,.55], [5.218,.065,.55,.55], [5.664,.13,.64,.78],
  [5.918,.26,.17,.16]
].map(([x,y,width,height]) => ({x,y,width,height}));

test('warehouse robots keep clearance and push every glyph into place', () => {
  const {letters, robots} = warehouse(glyphs);
  const pushed = new Set();
  for (let frame = 0; frame <= 565; frame++) {
    const t = frame / 100;
    const fleet = robots.map(route => route(t));
    for (const [i, a] of fleet.entries()) {
      for (const b of fleet.slice(i + 1)) {
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= .44, `robots overlap at ${t}`);
      }
    }
    letters.forEach((pose, i) => {
      const g = pose(t);
      const cos = Math.cos(g.angle), sin = Math.sin(g.angle);
      let contacts = 0;
      for (const bot of fleet) {
        const dx = bot.x - g.x, dy = bot.y - g.y;
        const x = Math.abs(dx*cos + dy*sin) - g.width/2;
        const y = Math.abs(dy*cos - dx*sin) - g.height/2;
        const distance = Math.hypot(Math.max(0, x), Math.max(0, y));
        assert.ok(distance >= .22, `robot clips glyph ${i} at ${t}`);
        if (bot.moving && Math.abs(distance - .23) < 1e-6) contacts++;
      }
      if (g.moving) {
        pushed.add(i);
        assert.equal(contacts, i === 0 ? 2 : 1, `missing bumper at glyph ${i}, ${t}`);
      }
    });
  }
  assert.equal(pushed.size, glyphs.length);
  for (const route of robots) {
    const {x, y} = route(5.65);
    assert.ok(x > -.56 && x < 6.94 && y > -1.95 && y < -.8, 'robot returned to upper aisle');
  }
  letters.forEach((pose, i) => {
    const g = pose(5);
    assert.ok(Math.hypot(g.x - glyphs[i].x, g.y - glyphs[i].y, g.angle) < 1e-6);
  });
});
