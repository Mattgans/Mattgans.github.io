import { mix, progress, warehouse } from './name-routes.mjs?v=fleet';
import { createFleet } from './fleet.js';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.querySelector('.fleet');
if (CanvasRenderingContext2D.prototype.roundRect) {
  const fleet = createFleet(root, motion);
  document.fonts.ready.then(() => assembleName(fleet)).finally(() => { root.inert = false; });
} else {
  root.hidden = true;
}

function drawRobot(ctx, route, bot, t, dock, size) {
  const pose = route(t);
  ctx.save();
  if (!pose.moving && !dock) {
    ctx.beginPath();
    ctx.moveTo(pose.x, pose.y);
    for (let i = 1; i <= 8; i++) {
      const next = route(t + i * .044);
      if (next.moving) break;
      ctx.lineTo(next.x, next.y);
    }
    ctx.strokeStyle = '#69dfff88';
    ctx.lineWidth = .018;
    ctx.setLineDash([.047, .045]);
    ctx.stroke();
  }
  ctx.translate(mix(pose.x, bot.x, dock), mix(pose.y, bot.y, dock));
  ctx.rotate(pose.angle);
  const span = mix(.56, size, dock);
  ctx.drawImage(bot.image, -span/2, -span/2, span, span);
  ctx.restore();
}

function drawFloor(ctx, glyphs, font) {
  ctx.save();
  ctx.strokeStyle = '#97c4f345';
  ctx.lineWidth = .013;
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.scale(1, sign);
    ctx.setLineDash([.1, .097]);
    ctx.beginPath();
    ctx.moveTo(-.79, 1.89);
    ctx.lineTo(6.86, 1.89);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const x of [-.53, 6.29]) {
      ctx.save();
      ctx.translate(x, 1.85);
      ctx.transform(1, 0, -.52, 1, 0, 0);
      for (let i = 0; i < 5; i++) ctx.fillRect(i * .086, 0, .043, .08);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.strokeStyle = '#7dc9fc88';
  for (const x of [-.095, 6.15]) {
    for (const y of [-.56, .6]) {
      ctx.beginPath();
      ctx.moveTo(x + (x < 0 ? .18 : -.18), y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y - Math.sign(y) * .12);
      ctx.stroke();
    }
  }
  ctx.scale(.01, .01);
  ctx.font = font;
  ctx.strokeStyle = '#94c6ff66';
  ctx.lineWidth = .9;
  for (const g of glyphs) ctx.strokeText(g.char, g.left * 100, 32);
  ctx.restore();
}

async function assembleName(fleet) {
  const title = document.querySelector('#hero-title');
  const name = title.querySelector('em');
  const bounds = title.getBoundingClientRect();
  if (motion.matches || location.hash || scrollY) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const type = getComputedStyle(name);
  const unit = parseFloat(type.fontSize);
  const font = `${type.fontStyle} ${type.fontWeight} 100px ${type.fontFamily}`;
  const marker = document.createElement('span');
  marker.style.display = 'inline-block';
  name.append(marker);
  const baseline = marker.getBoundingClientRect().top;
  marker.remove();
  const range = document.createRange();
  const glyphs = [];
  ctx.font = font;
  for (const [i, char] of Array.from(name.textContent).entries()) {
    if (char === ' ') continue;
    range.setStart(name.firstChild, i);
    range.setEnd(name.firstChild, i + 1);
    const rect = range.getBoundingClientRect();
    const left = (rect.left - bounds.left) / unit;
    const {actualBoundingBoxLeft: l, actualBoundingBoxRight: r,
      actualBoundingBoxAscent: a, actualBoundingBoxDescent: d} = ctx.measureText(char);
    glyphs.push({char, left, x: left + (r - l) / 200, y: .32 + (d - a) / 200,
      width: (l + r) / 100, height: (a + d) / 100});
  }
  if (name.textContent !== 'Matthew Shang.' || glyphs.at(-1).left < 5) return;
  const {letters, robots} = warehouse(glyphs);
  const top = document.querySelector('#navbar').getBoundingClientRect().bottom + 3;
  const height = bounds.bottom + 25 - top;
  const width = bounds.width;
  const scale = Math.min(width / 7.98, height / 4.4, unit * 1.12);
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.imageSmoothingQuality = 'high';
  canvas.style.top = top - bounds.top + 'px';
  canvas.style.height = height + 'px';
  canvas.setAttribute('aria-hidden', 'true');
  const greeting = title.firstChild;
  const hello = document.createElement('span');
  hello.textContent = greeting.textContent;
  greeting.replaceWith(hello);
  title.append(canvas);
  name.style.opacity = 0;
  const start = performance.now();
  const originX = Math.min(width / 2, scale * 4.7) - 3.18 * scale;
  const originY = height / 2;
  const yard = fleet.yard.getBoundingClientRect();
  // The two lower pushers go around the outside to the first and last docks.
  const docks = [1, 2, 3, 0, 4].map(slot => {
    const bot = fleet.bots[slot];
    return {
      image: bot.image,
      x: (yard.left - bounds.left + bot.x - originX) / scale,
      y: (yard.top - top + bot.y - originY) / scale
    };
  });
  let finish;
  const completed = new Promise(resolve => { finish = resolve; });
  function frame(now) {
    const t = (now - start) / 1000;
    if (t >= 5.65 || motion.matches || scrollY > 20 || title.clientWidth !== Math.round(width)) {
      canvas.remove();
      hello.replaceWith(greeting);
      name.style.removeProperty('opacity');
      finish();
      return;
    }
    const zoom = progress(t, 4.82, 5.52);
    const fade = progress(t, 5.5, 5.65);
    hello.style.opacity = progress(t, 5.19, 5.65);
    name.style.opacity = fade;
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);
    ctx.save();
    ctx.translate(mix(originX, 0, zoom), mix(originY, baseline - top - .32 * unit, zoom));
    const size = mix(scale, unit, zoom);
    ctx.scale(size, size);
    ctx.globalAlpha = 1 - zoom;
    ctx.fillStyle = '#fabb5f99';
    drawFloor(ctx, glyphs, font);
    letters.forEach((pose, i) => {
      const g = glyphs[i], p = pose(t);
      ctx.save();
      ctx.globalAlpha = 1 - fade;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(.01, .01);
      ctx.font = font;
      const x = (g.left - g.x) * 100, y = (.32 - g.y) * 100;
      ctx.fillStyle = '#315a90';
      ctx.fillText(g.char, x, y + 3 * (1 - zoom));
      ctx.fillStyle = p.moving ? '#ccedff' : '#f8fafc';
      ctx.fillText(g.char, x, y);
      ctx.restore();
    });
    ctx.restore();
    ctx.translate(originX, originY);
    ctx.scale(scale, scale);
    robots.forEach((route, i) => {
      const dock = progress(t, i < 2 ? 4.6 : 5.05, 5.55);
      drawRobot(ctx, route, docks[i], t, dock, fleet.size / scale);
    });
    requestAnimationFrame(frame);
  }
  frame(start);
  return completed;
}
