const specialties = [
  {
    name: 'Machine learning', accent: '#54afff',
    path: 'M-5 -3.5L0 -5.5L6 0L0 5.5L-5 3.5L0 -5.5M-5 -3.5L0 5.5',
    nodes: [[-5,-3.5], [-5,3.5], [0,-5.5], [0,5.5], [6,0]]
  },
  {
    name: 'Robotics', accent: '#43e9d1',
    path: 'M-5 5.5H1M-2 5.5L-5 -1L1 -5L5 -1M3 1.5V-1H7V1.5',
    nodes: [[-5,-1], [1,-5]]
  },
  {
    name: 'Computer vision', accent: '#ffb24f',
    path: 'M7 0A7 7 0 1 1 -7 0A7 7 0 1 1 7 0 M-6.4 -2.8H1.6 M-.8 -7L3.2 0 M5.6 -4.2L1.6 2.8 M6.4 2.8H-1.6 M.8 7L-3.2 0 M-5.6 4.2L-1.6 -2.8'
  },
  {
    name: 'AI security', accent: '#b59aff',
    path: 'M0 -7L6 -4.5V-1Q6 4 0 7Q-6 4 -6 -1V-4.5Z M-2.5 -.5L-.5 1.5L3 -2'
  },
  {
    name: 'Software engineering', accent: '#a1e574',
    path: 'M-5.5 -4.5L-1 0L-5.5 4.5 M.5 4.5H6'
  }
];

// The same high-resolution chassis is used by the assembly scene and the controls.
function chassis({accent, path, nodes = []}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 224;
  const ctx = canvas.getContext('2d');
  ctx.scale(4, 4);
  ctx.translate(28, 28);
  function panel(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function disc(r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, -2, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const shell = ctx.createLinearGradient(-16, -18, 11, 18);
  shell.addColorStop(0, '#fff');
  shell.addColorStop(.46, '#e2edfa');
  shell.addColorStop(.8, '#94a9c5');
  shell.addColorStop(1, '#eaf3ff');
  ctx.shadowColor = '#020713';
  ctx.shadowBlur = 13;
  ctx.shadowOffsetY = 7;
  panel(-19, -21, 38, 43, 9, '#030919');
  ctx.shadowColor = 'transparent';
  for (const side of [-1, 1]) {
    for (const y of [-16, 4]) {
      const x = side * 19;
      panel(x - 3, y, 6, 13, 1.8, '#050c17');
      for (let i = 1; i < 13; i += 3) panel(x - 2.4, y + i, 4.8, 1, .4, '#526078');
    }
  }
  panel(-18, -21, 36, 41, 8, '#536884');
  panel(-18, -21, 36, 38, 8, shell);
  panel(-15, -17, 30, 31, 6, '#172d4b');
  panel(-13, -16, 26, 29, 5, '#284570');
  for (const x of [-17, 11]) {
    panel(x, -13, 6, 22, 2, shell);
    for (let i = 0; i < 3; i++) panel(x + 1.5, 1 + i * 2.4, 3, 1, .4, '#475770');
  }
  disc(12.3, '#020917');
  disc(11.2, accent);
  disc(9.8, '#102339');
  ctx.save();
  ctx.translate(0, -2);
  ctx.strokeStyle = ctx.fillStyle = '#f8fcff';
  ctx.lineWidth = 1.8;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.stroke(new Path2D(path));
  for (const [x, y] of nodes) {
    ctx.beginPath();
    ctx.arc(x, y, 1.9, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.restore();
  panel(-8, -20, 16, 2, 1, '#25314b');
  for (const x of [-12, 8]) panel(x, -19, 4, 2, 1, '#ff8a3a');
  panel(-14, 17, 28, 6, 2, '#050c17');
  panel(-12, 18, 24, 2, 1, '#404f69');
  ctx.shadowColor = accent;
  ctx.shadowBlur = 9;
  panel(-9, 12, 18, 3, 1.5, accent);
  return canvas;
}

export function createFleet(root, motion) {
  const yard = root.querySelector('.fleet-yard');
  const hero = root.closest('.hero');
  const navbar = document.getElementById('navbar');
  const controls = hero.querySelectorAll('.fleet-park, .hero-copy a, .hero-side');
  const bots = specialties.map(specialty => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'bot';
    button.title = specialty.name;
    button.setAttribute('aria-label', `${specialty.name} robot. Arrow keys to drive, press to spin.`);
    const image = chassis(specialty);
    button.append(image);
    yard.append(button);
    return {button, image, angle: 0};
  });
  let size, drag, frame;
  function paint(bot) {
    bot.button.style.transform = `translate(${bot.x - size/2}px,${bot.y - size/2}px)`;
    bot.image.style.rotate = bot.angle + 'rad';
  }
  function park(animate = false) {
    cancelAnimationFrame(frame);
    drag = null;
    size = bots[0].button.offsetWidth;
    const width = yard.clientWidth;
    const height = yard.clientHeight;
    bots.forEach((bot, i) => {
      const from = bot.button.style.transform;
      bot.button.getAnimations().forEach(a => a.cancel());
      bot.image.getAnimations().forEach(a => a.cancel());
      bot.x = width * (i + .5) / bots.length;
      bot.y = height / 2;
      bot.angle = 0;
      paint(bot);
      if (animate && !motion.matches) {
        bot.button.animate([{transform:from}, {transform:bot.button.style.transform}],
          {duration:330, easing:'ease-in-out'});
      }
    });
  }
  park();
  const observer = new ResizeObserver(() => park());
  observer.observe(yard);
  observer.observe(hero);
  root.querySelector('.fleet-park').addEventListener('click', () => park(true));

  function drive(bot, x, y) {
    cancelAnimationFrame(frame);
    // Keep parking coordinates relative to the strip, but drive across the hero.
    const origin = yard.getBoundingClientRect();
    const bounds = hero.getBoundingClientRect();
    const radius = size / 2;
    x = Math.max(bounds.left + radius, Math.min(bounds.right - radius, origin.left + x)) - origin.left;
    y = Math.max(bounds.top + navbar.offsetHeight + radius, Math.min(bounds.bottom - radius, origin.top + y)) - origin.top;
    const obstacles = Array.from(controls, el => el.getBoundingClientRect());
    const dx = x - bot.x, dy = y - bot.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return;
    const turn = Math.atan2(-dx, dy) - bot.angle;
    bot.angle += Math.atan2(Math.sin(turn), Math.cos(turn));
    bot.button.getAnimations().forEach(a => a.cancel());
    const start = performance.now();
    const duration = drag || motion.matches ? 0 : Math.min(440, 100 + distance * 1.5);
    let traveled = 0;
    function advance(now) {
      const t = duration ? Math.min((now - start) / duration, 1) : 1;
      const goal = distance * t * (2 - t);
      // Small steps keep fast pointer jumps from tunnelling through another chassis.
      while (traveled < goal) {
        traveled = Math.min(goal, traveled + size * .12);
        const nx = x - dx * (1 - traveled / distance);
        const ny = y - dy * (1 - traveled / distance);
        const cx = origin.left + nx, cy = origin.top + ny;
        const blocked = obstacles.some(r => cx + radius > r.left && cx - radius < r.right &&
          cy + radius > r.top && cy - radius < r.bottom);
        if (blocked || bots.some(other => other !== bot && Math.hypot(other.x - nx, other.y - ny) < size)) {
          paint(bot);
          return;
        }
        bot.x = nx;
        bot.y = ny;
      }
      paint(bot);
      if (t < 1) frame = requestAnimationFrame(advance);
    }
    advance(start);
  }

  hero.addEventListener('click', event => {
    if (root.inert || event.target.closest('button, a, .hero-side') || !window.getSelection().isCollapsed) return;
    const origin = yard.getBoundingClientRect();
    const x = event.clientX - origin.left, y = event.clientY - origin.top;
    const distance = bot => Math.hypot(bot.x - x, bot.y - y);
    drive(bots.reduce((a,b) => distance(a) < distance(b) ? a : b), x, y);
  });
  for (const bot of bots) {
    const {button, image} = bot;
    button.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      cancelAnimationFrame(frame);
      button.setPointerCapture(e.pointerId);
      drag = {id:e.pointerId, x:e.clientX, y:e.clientY, startX:bot.x, startY:bot.y};
    });
    button.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId || !button.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 3) drag.moved = true;
      if (drag.moved) drive(bot, drag.startX + dx, drag.startY + dy);
    });
    button.addEventListener('pointercancel', () => { drag = null; });
    button.addEventListener('click', e => {
      if (!e.detail || !drag?.moved) {
        if (motion.matches) image.animate([{opacity:.55}, {opacity:1}], 200);
        else image.animate([{transform:'rotate(0)'}, {transform:'rotate(1turn)'}], {duration:620, easing:'ease-in-out'});
      }
      drag = null;
    });
    button.addEventListener('keydown', e => {
      const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key];
      if (!delta) return;
      e.preventDefault();
      drive(bot, bot.x + delta[0]*14, bot.y + delta[1]*14);
    });
  }
  return {yard, bots, get size() { return size; }};
}
