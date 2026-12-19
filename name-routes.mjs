// Positions are in ems, relative to the assembled name. The bumper faces down at 0°.
const rad = Math.PI / 180;
export const mix = (a, b, p) => a + (b - a) * p;
export function progress(t, start, end) {
  const p = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return p * p * (3 - 2 * p);
}

export function warehouse(glyphs) {
  function load(i, x, y, angle, start, end, trim = 0) {
    const target = glyphs[i];
    return t => {
      const p = progress(t, start, end);
      const correction = trim * Math.sin(Math.PI * progress(t, end - .22, end));
      return {
        x: mix(x, target.x, p) + correction,
        y: mix(y, target.y, p),
        angle: angle * rad * (1 - p) + correction * .8,
        height: target.height, width: target.width,
        moving: t >= start && t < end
      };
    };
  }
  const letters = [
    load(0, .32, -.93, -16, .62, 1.38, .043), // M
    load(1, .26, .8, 17, .45, 1.09),
    load(2, 1.25, -.76, 11, 2.42, 3.03),
    load(3, 1.6, 1.15, -14, 1.73, 2.38),
    load(4, 2.23, -1.18, -18, 2.04, 2.76),
    load(5, 2.43, .82, 18, 3.05, 3.67, -.038),
    load(6, 3.15, -.81, 18, 3.43, 4.02),
    load(7, 3.32, 1.12, -21, .56, 1.28), // S
    load(8, 4.56, -1.18, 16, .36, 1.02),
    load(9, 4.31, .81, -10, 1.98, 2.58),
    load(10, 5.88, -.79, -18, 1.69, 2.35, .035),
    load(11, 6.02, 1.11, 15, 3.21, 3.94),
    load(12, 6.52, .22, 0, 4.04, 4.49)
  ];

  // The two M bumpers share the same rotating contact surface.
  function push(i, offset = 0) {
    const bottom = [1, 3, 5, 7, 9, 11].includes(i);
    return t => {
      const letter = letters[i](t);
      const angle = letter.angle + (i === 12 ? Math.PI / 2 : bottom ? Math.PI : 0);
      const gap = (i === 12 ? letter.width : letter.height) / 2 + .23;
      return {
        x: letter.x + Math.sin(angle) * gap + Math.cos(angle) * offset,
        y: letter.y - Math.cos(angle) * gap + Math.sin(angle) * offset,
        angle, moving: letter.moving
      };
    };
  }
  const bay = (x, y, degrees) => () => ({x, y, angle: degrees * rad});
  // Timed aisle reservations. Each handoff begins by reversing clear of the type.
  function route(...keys) {
    return t => {
      const next = keys.findIndex(([time]) => time > t);
      if (next < 0) return keys.at(-1)[1](t);
      if (!next) return keys[0][1](t);
      const [start, from] = keys[next - 1], [end, to] = keys[next];
      if (from === to) return from(t);
      const a = from(start), b = to(end), p = progress(t, start, end);
      return {x:mix(a.x,b.x,p), y:mix(a.y,b.y,p), angle:mix(a.angle,b.angle,p)};
    };
  }
  const [, a, t1, t2, h1, e, w, s, h2, a2, n, g, dot] = letters.map((_, i) => push(i));
  const left = push(0, -.235), right = push(0, .235);
  const robots = [
    route([.06, bay(-1.35,-1.64,-68)], [.54,left], [1.4,left],
      [1.85,bay(.17,-1.45,-12)], [2.19,bay(1.28,-1.79,5)], [2.42,t1], [3.03,t1],
      [3.38,bay(1.47,-1.39,0)], [3.97,bay(1.62,-1.63,0)]),
    route([.14,bay(1.12,-2.63,27)], [.62,right], [1.38,right],
      [1.77,bay(.83,-1.92,-27)], [2.04,h1], [2.76,h1],
      [3.09,bay(2.67,-1.78,1)], [3.43,w], [4.02,w], [4.6,bay(3,-1.63,0)]),
    route([0,bay(5.72,-2.54,45)], [.36,h2], [1.02,h2],
      [1.37,bay(4.36,-1.67,9)], [1.69,n], [2.35,n],
      [2.78,bay(5.37,-1.46,14)], [3.41,bay(6.89,-1.18,90)],
      [4.04,dot], [4.49,dot], [4.7,bay(6.41,.23,90)],
      [5.02,bay(6.12,-1.18,30)], [5.35,bay(4.48,-1.63,0)]),
    route([.02,bay(-1.3,1.48,225)], [.45,a], [1.09,a],
      [1.46,bay(.98,1.94,185)], [1.73,t2], [2.38,t2],
      [2.74,bay(1.71,1.53,188)], [3.05,e], [3.67,e], [3.96,bay(2.33,1.1,240)],
      [4.52,bay(-.43,.94,270)], [5.18,bay(-.43,-1.42,360)]),
    route([.09,bay(4.03,2.69,152)], [.56,s], [1.28,s],
      [1.64,bay(3.69,1.69,184)], [1.98,a2], [2.58,a2],
      [2.94,bay(4.68,1.87,190)], [3.21,g], [3.94,g], [4.24,bay(5.89,1.2,148)],
      [4.68,bay(6.77,1.04,120)], [5.32,bay(6.77,-1.42,0)])
  ];
  return {letters, robots};
}
