const PI = Math.PI,
  Q = PI / 2,
  tilt = Math.asin(1 / Math.sqrt(3)),
  sq = Math.sqrt(3);
const add = (a, b) => a.map((x, i) => x + b[i]),
  sub = (a, b) => a.map((x, i) => x - b[i]),
  mul = (a, t) => a.map((x) => x * t);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
const norm = (v) => mul(v, 1 / Math.hypot(...v)),
  clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => 0.5 - 0.5 * Math.cos(PI * clamp(t));
const axes = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const blockHalf = 0.493;
const faces = [];
for (let i = 0; i < 3; i++)
  for (const sign of [-1, 1]) {
    const n = mul(axes[i], sign),
      a = axes[(i + 1) % 3],
      b = axes[(i + 2) % 3];
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) => mul(add(n, add(mul(a, u), mul(b, v))), blockHalf));
    faces.push({ n, corners });
  }
const cells = [];
for (let x = -1; x <= 1; x++)
  for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) cells.push([x, y, z]);
const code = ([x, y, z]) => 9 * (x + 1) + 3 * (y + 1) + z + 1;
const turn = ([x, y, z], k) => (k ? [z, y, -x] : [x, y, z]);
const rgb = (h) => [1, 3, 5].map((n) => parseInt(h.slice(n, n + 2), 16));
const ink = (c, v = 1, a = 1, w = 0) =>
  `rgba(${c.map((b) => Math.round(b * v + (255 - b) * w)).join(',')},${a})`;
const design = [
  ['020', '#07ad72', [-7, -252.124356, -193.846097, -360, -7, -467.875644]],
  ['121', '#9db728', [7, -467.875644, 193.846097, -360, 7, -252.124356]],
  ['122', '#0784c2', [-214.846097, -132.124356, -401.692194, -240, -214.846097, -347.875644]],
  ['010', '#08a1a8', [-200.846097, -347.875644, -14, -240, -200.846097, -132.124356]],
  ['221', '#e2a314', [200.846097, -132.124356, 14, -240, 200.846097, -347.875644]],
  ['022', '#564ad5', [-408.692194, -227.875644, -221.846097, -120, -408.692194, -12.124356]],
  ['011', '#a336ba', [-214.846097, 107.875644, -401.692194, 0, -214.846097, -107.875644]],
  ['111', '#de2279', [200.846097, 107.875644, 14, 0, 200.846097, -107.875644]],
  ['110', '#a336ba', [214.846097, -107.875644, 401.692194, 0, 214.846097, 107.875644]],
  ['012', '#de2279', [-408.692194, 12.124356, -221.846097, 120, -408.692194, 227.875644]],
  ['211', '#564ad5', [408.692194, 227.875644, 221.846097, 120, 408.692194, 12.124356]],
  ['001', '#f46124', [-214.846097, 347.875644, -401.692194, 240, -214.846097, 132.124356]],
  ['112', '#e2a314', [-200.846097, 132.124356, -14, 240, -200.846097, 347.875644]],
  ['100', '#08a1a8', [200.846097, 347.875644, 14, 240, 200.846097, 132.124356]],
  ['200', '#0784c2', [214.846097, 132.124356, 401.692194, 240, 214.846097, 347.875644]],
  ['102', '#9db728', [-7, 467.875644, -193.846097, 360, -7, 252.124356]],
  ['201', '#07ad72', [7, 252.124356, 193.846097, 360, 7, 467.875644]],
];
const layers = [[], []];
// Trace the G from its pink centre out to the gold tip.
const buildOrder = [8, 9, 11, 15, 14, 17, 16, 13, 12, 10, 7, 6, 3, 4, 1, 2, 5];
for (const [indexInLogo, [key, color, xy]] of design.entries()) {
  const cell = key.split('').map((x) => Number(x) - 1),
    [x, y, z] = cell;
  // Inverse isometric projection. Each ray intersects a single selected block.
  const verts = [];
  for (let i = 0; i < 6; i += 2) {
    const a = xy[i] / 240 / sq - (x - z) / 2,
      b = xy[i + 1] / 240 - (x + z) / 2 + y;
    const ray = [a + b / 3, (-2 * b) / 3, -a + b / 3],
      lo = Math.min(...ray),
      hi = Math.max(...ray);
    const mid = ray.map((v) => v - (lo + hi) / 2);
    // The long ray produces two vertices that coincide only in the aligned view.
    for (const d of hi - lo < 0.5 ? [-0.355, 0.355] : [0]) verts.push(mid.map((v) => v + d));
  }
  if (verts.length !== 4 || verts.flat().some((v) => Math.abs(v) > blockHalf))
    throw Error('Invalid cut: ' + key);
  for (let k = 0; k < 2; k++) {
    const vs = verts.map((v) => turn(v, k)),
      index = code(turn(cell, k));
    const facets = vs.map((opposite, i) => {
      const pts = vs.filter((_, j) => j !== i);
      let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      if (dot(n, sub(opposite, pts[0])) > 0) n = mul(n, -1);
      return { pts, n };
    });
    if (layers[k][index]) throw Error('Duplicate crystal');
    layers[k][index] = { facets, c: rgb(color), step: buildOrder.indexOf(indexInLogo + 1) };
  }
}
const faceRadius = 1 + blockHalf;
const outerRadius = 2 * faceRadius;

function platonic(name, colour, vertices) {
  // Fit a single uniform scale to both boundaries: the six glass planes
  // and the octahedral shell |x| + |y| + |z| <= outerRadius.
  const scale = Math.min(
    ...vertices.map(([x, y, z]) =>
      Math.min(
        faceRadius / Math.max(Math.abs(x), Math.abs(y), Math.abs(z)),
        outerRadius / (Math.abs(x) + Math.abs(y) + Math.abs(z)),
      ),
    ),
  );
  const points = vertices.map((v) => mul(v, scale));
  // Keep each supporting plane as one polygon, including the pentagons.
  const polygons = new Map();
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      for (let k = j + 1; k < points.length; k++) {
        const a = points[i];
        let n = norm(cross(sub(points[j], a), sub(points[k], a)));
        if (dot(n, a) < 0) n = mul(n, -1);
        const distances = points.map((v) => dot(n, sub(v, a)));
        if (distances.some((d) => d > 1e-7)) continue;
        const ids = distances.flatMap((d, index) => (Math.abs(d) < 1e-7 ? [index] : []));
        const key = ids.join(',');
        if (polygons.has(key)) continue;
        const u = norm(cross(n, a)),
          v = cross(n, u);
        const angle = (index) => Math.atan2(dot(points[index], v), dot(points[index], u));
        ids.sort((l, r) => angle(l) - angle(r));
        polygons.set(key, { n, ids });
      }
    }
  }
  return { name, colour: rgb(colour), points, polygons: [...polygons.values()] };
}

const phi = (1 + Math.sqrt(5)) / 2;
const corners = cells.filter(([x, y, z]) => x * y * z !== 0);
function goldenVertices(a, b) {
  return [-1, 1].flatMap((x) =>
    [-1, 1].flatMap((y) => [
      [0, x * a, y * b],
      [y * b, 0, x * a],
      [x * a, y * b, 0],
    ]),
  );
}
const tips = axes.flatMap((v) => [v, mul(v, -1)]);
const solids = [
  platonic(
    'Tetrahedron',
    '#f46124',
    corners.filter(([x, y, z]) => x * y * z > 0),
  ),
  platonic('Cube', '#07ad72', corners),
  platonic('Octahedron', '#08a1a8', tips),
  platonic('Dodecahedron', '#564ad5', corners.concat(goldenVertices(1 / phi, phi))),
  platonic('Icosahedron', '#de2279', goldenVertices(1, phi)),
];
// Looking down (1,1,1), the six axis tips project to a regular hexagon.
// Two concentric octahedra give the two hexagons of the 13-point drawing.
// Each inner tip is a glass face centre. Doubling that distance puts the
// midpoint of each outer strut on the midpoint of a glass edge.
const nodes = [[0, 0, 0], ...tips.map((v) => mul(v, faceRadius)), ...tips.map((v) => mul(v, outerRadius))];
const struts = [];
for (const [i, tip] of tips.entries()) {
  const inner = i + 1,
    outer = inner + tips.length;
  struts.push([0, inner, 'core'], [inner, outer, 'spoke']);
  for (let j = 0; j < i; j++) {
    if (dot(tip, tips[j]) !== 0) continue;
    struts.push([inner, j + 1, 'inner'], [outer, j + 1 + tips.length, 'outer']);
  }
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const cycle = 28;
const showcaseStart = 4;
const solidSeconds = 3.6;
const showcaseEnd = showcaseStart + solids.length * solidSeconds;

function buildProgress(time) {
  if (time < showcaseStart) return clamp((3 - time) / 2);
  return clamp((time - showcaseEnd - 1) / 4);
}

function pieceSize(progress, step) {
  return ease((progress * (buildOrder.length + 2) - step) / 3);
}

for (const panel of document.querySelectorAll('.graef-cubes [data-cube]')) {
  const canvas = panel.querySelector('canvas');
  const button = panel.querySelector('button');
  const g = canvas.getContext('2d', { alpha: false });
  const four = panel.dataset.cube === 'four';
  const metatron = panel.dataset.cube === 'metatron';
  const caption = panel.querySelector('.solid-name');
  const bright = four;
  let S,
    X,
    Y,
    R,
    D,
    U,
    rotation = 0,
    pitch = tilt,
    gap = 0;
  function point(v) {
    return [X + S * dot(v, R), Y + S * dot(v, D)];
  }
  function gradient(x1, y1, x2, y2, stops) {
    const grad = g.createLinearGradient(x1, y1, x2, y2);
    for (const [pos, c] of stops) grad.addColorStop(pos, c);
    return grad;
  }
  function halo(x, y, r, h, c) {
    g.save();
    g.translate(x, y);
    g.scale(r, h);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, c);
    grad.addColorStop(1, 'transparent');
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  function polygon(pts, r) {
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i],
        [u, v] = pts[(i + 1) % pts.length],
        [a, b] = pts[(i + pts.length - 1) % pts.length];
      const x0 = x + (a - x) * r,
        y0 = y + (b - y) * r;
      if (!i) g.moveTo(x0, y0);
      else g.lineTo(x0, y0);
      g.quadraticCurveTo(x, y, x + (u - x) * r, y + (v - y) * r);
    }
    g.closePath();
  }
  function stroke(c, width) {
    g.strokeStyle = c;
    g.lineWidth = width;
    g.stroke();
  }
  function crystal(solid, centre, alpha, lock, size = 1) {
    if (!solid || alpha < 0.001 || size === 0) return;
    const { facets, c } = solid;
    g.globalAlpha = alpha;
    for (const f of facets) {
      const facing = dot(f.n, U);
      if (facing < 0.0001) continue;
      const pts = f.pts.map((p) => point(add(centre, size === 1 ? p : mul(p, size))));
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      const l = Math.min(...xs),
        t = Math.min(...ys),
        r = Math.max(...xs),
        b = Math.max(...ys);
      const light = dot(f.n, R) * -0.35 - dot(f.n, D) * 0.63 + facing * 0.44;
      const v = (1 - lock) * (0.67 + 0.34 * light) + lock;
      const gloss = 0.07 + 0.14 * (1 - lock) * clamp(light);
      polygon(pts, 0.009);
      g.fillStyle = gradient(l, t, r, b, [
        [0, ink(c, v, 1, gloss + 0.075)],
        [0.38, ink(c, v, 1, 0.016)],
        [0.78, ink(c, v * 0.95)],
        [1, ink(c, v * 0.89, 1, gloss)],
      ]);
      g.fill();
      stroke(ink(c, 0.85, 1, 0.04), S * size * 0.005);
      const bevel = gradient(l, t, r, b, [
        [0, '#ffffffde'],
        [0.35, '#ffffff4f'],
        [0.63, '#ffffff05'],
        [1, '#ffffff88'],
      ]);
      stroke(bevel, S * size * 0.008);
    }
    g.globalAlpha = 1;
  }
  function shell(cell, centre, near, clarity, frontPane = false) {
    const [x, y] = point(centre);
    for (const { n, corners } of faces) {
      const d = dot(n, U);
      if (d > 0 !== near || Math.abs(d) < 0.001) continue;
      const outer = dot(cell, n) > 0.9,
        edge = Math.pow(1 - Math.abs(d), 3);
      if (metatron && near && outer !== frontPane) continue;
      const pts = corners.map((p) => point(add(centre, p)));
      const hi = -dot(n, D),
        spec = Math.pow(clamp(dot(n, R) * -0.56 + hi * 0.72 + d * 0.41), 12);
      const weight = (outer ? 1 : 0.47) * (near ? 1 : 0.46) * clarity;
      const icy = bright ? [45, 65, 86] : [187, 211, 241];
      const c = bright ? [65, 86, 114] : [168, 195, 219];
      const a = weight * (0.034 + 0.026 * hi + 0.18 * edge + 0.17 * spec);
      polygon(pts, 0.069);
      g.fillStyle = gradient(x - S * 0.6, y - S * 0.72, x + S * 0.45, y + S * 0.71, [
        [0, ink(c, 1, a * 1.2, 0.17)],
        [0.39, ink(c, 1, a * 0.48)],
        [0.72, ink(c, 0.81, a * 0.92)],
        [1, ink(c, 1, a * 1.26, 0.09)],
      ]);
      g.fill();
      stroke(ink(bright ? [65, 84, 109] : [4, 10, 19], 1, weight * (bright ? 0.13 : 0.43)), S * 0.039);
      stroke(ink(icy, 1, weight * (0.16 + edge * 0.34 + spec * 0.18)), S * 0.02);
      stroke(ink([255, 255, 255], 1, weight * (bright ? 0.79 : 0.47)), S * 0.006);
      if (near && outer) {
        const a1 = 0.15 + 0.25 * edge + 0.55 * spec;
        const shine = gradient(x - 0.71 * S, y - 0.61 * S, x + 0.8 * S, y + 0.53 * S, [
          [0, '#ffffff00'],
          [0.14, `rgba(255,255,255,${a1})`],
          [0.24, '#ffffff05'],
          [0.4, '#ffffff00'],
          [0.74, '#ffffff00'],
          [0.89, `rgba(238,249,255,${a1 * 0.44})`],
          [1, '#ffffff00'],
        ]);
        g.fillStyle = shine;
        g.fill();
        const [a, b] = point(add(centre, mul(n, blockHalf)));
        polygon(
          pts.map(([u, v]) => [a + 0.953 * (u - a), b + 0.953 * (v - b)]),
          0.078,
        );
        stroke(ink(icy, 1, 0.14 * clarity), S * 0.006);
        stroke(
          gradient(x - S * 0.56, y - S * 0.61, x + S * 0.43, y + S * 0.62, [
            [0, '#ffffffd8'],
            [0.32, '#ffffff00'],
            [0.75, '#ffffff00'],
            [1, '#ffffff80'],
          ]),
          S * 0.008,
        );
      }
    }
  }
  function constellation({ positions, depth }, front) {
    g.save();
    g.lineCap = 'round';
    for (const [i, j, kind] of struts) {
      const a = depth[i],
        b = depth[j];
      const outside = kind === 'outer' || kind === 'spoke';
      if (!outside && front) continue;
      if (outside && a > 0 !== front && b > 0 !== front) continue;
      const start = positions[i],
        end = positions[j];
      const colour = (index) => {
        const gold = nodes[index][2] === -outerRadius;
        return ink(gold ? [255, 199, 99] : [215, 228, 247], 1, gold ? 0.96 : 0.57 + 0.36 * depth[index]);
      };
      const line = gradient(...start, ...end, [
        [0, colour(i)],
        [1, colour(j)],
      ]);
      let from = start,
        to = end;
      if (outside && a > 0 !== b > 0) {
        const split = add(start, mul(sub(end, start), a / (a - b)));
        if (a > 0 === front) to = split;
        else from = split;
      }
      g.globalAlpha = outside ? 0.94 : kind === 'inner' ? 0.58 : 0.32;
      g.beginPath();
      g.moveTo(...from);
      g.lineTo(...to);
      stroke(line, S * (kind === 'outer' ? 0.022 : 0.016));
    }
    g.restore();
  }

  function drawSolid(solid, progress) {
    const alpha = ease(progress / 0.16) * ease((1 - progress) / 0.16);
    if (!alpha) return;
    const { points, polygons, colour } = solid;
    const projected = points.map(point);
    g.save();
    g.globalAlpha = alpha;
    halo(X, Y, 2 * S, 2 * S, ink(colour, 1, 0.34));
    for (const front of [false, true]) {
      for (const face of polygons) {
        const n = face.n;
        const depth = dot(n, U);
        if (depth > 0 !== front) continue;
        polygon(
          face.ids.map((i) => projected[i]),
          0,
        );
        if (front) {
          const light = clamp(0.4 * depth - 0.55 * dot(n, D) - 0.32 * dot(n, R));
          g.fillStyle = gradient(X - S, Y - S, X + S, Y + S, [
            [0, ink(colour, 1, 0.88, 0.13 + 0.48 * light)],
            [0.54, ink(colour, 0.55 + 0.55 * light, 0.82, 0.16 * light)],
            [1, ink(colour, 0.42 + 0.4 * light, 0.9)],
          ]);
          g.fill();
        }
        stroke(front ? '#fff6decb' : '#fff1cc59', S * (front ? 0.016 : 0.009));
      }
    }
    g.restore();
  }

  function draw() {
    const W = canvas.width,
      H = canvas.height,
      radius = metatron ? H * 0.388 : W * 0.43;
    X = W / 2;
    Y = H * (metatron ? 0.5 : 0.515);
    const time = phase * cycle;
    const progress = metatron ? buildProgress(time) : 1;
    // Extend only the outer tips before assembly. At three face radii the
    // eight glass corners touch the shell, with all six inner anchors fixed.
    const extension = metatron ? ease(Math.max(showcaseStart - time, time - showcaseEnd)) : 0;
    const extent = outerRadius + faceRadius * extension;
    S = radius / (metatron ? extent : Math.sqrt(6.75) * (1 + 0.47 * gap));
    // The glass repeats every quarter turn. Reuse the same two crystal layouts
    // so each alignment also has identical face sorting and reflections.
    const f = rotation / Q - Math.floor(rotation / Q);
    const yaw = (four ? Q * f : rotation) + Q * 0.5,
      s = Math.sin(yaw),
      c = Math.cos(yaw),
      p = Math.sin(pitch),
      q = Math.cos(pitch);
    R = [c, 0, -s];
    D = [s * p, -q, c * p];
    U = [s * q, p, c * q];
    const bg = g.createRadialGradient(X, Y - 0.1 * radius, 0, X, Y, Math.max(W, H) * 0.77);
    bg.addColorStop(0, bright ? '#ffffff' : '#1e2939');
    bg.addColorStop(0.62, bright ? '#f0f3f7' : '#0c111b');
    bg.addColorStop(1, bright ? '#dfe5ed' : '#06080e');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const height = Math.abs(D[0]) + Math.abs(D[1]) + Math.abs(D[2]);
    const floor = Y + (metatron ? radius : S * (1.5 + gap) * height) + 0.065 * radius;
    halo(X, floor, radius * 0.74, radius * 0.065, bright ? '#37476632' : '#02030ccb');
    halo(X, floor, radius * 0.36, radius * 0.031, bright ? '#37476639' : '#000000a6');
    g.lineJoin = 'round';
    let cage;
    if (metatron) {
      const vertices = nodes.map((v, i) => (i > tips.length ? mul(v, extent / outerRadius) : v));
      cage = { positions: vertices.map(point), depth: vertices.map((v) => dot(v, U) / extent) };
      constellation(cage, false);
    }
    const blend = ease((f - 0.28) / 0.44);
    const a = layers[0],
      b = four ? layers[1] : null;
    const lock = clamp(
      1 -
        4 *
          Math.hypot(
            pitch - tilt,
            four ? Q * Math.min(f, 1 - f) : Math.atan2(Math.sin(rotation), Math.cos(rotation)),
          ),
    );
    const ordered = cells.slice().sort((a, b) => dot(a, U) - dot(b, U));
    const clarity = (0.86 - 0.23 * lock) * (metatron ? 0.42 + 0.34 * extension : 1);
    for (const cell of ordered) {
      const centre = mul(cell, 1 + gap),
        idx = code(cell),
        [px, py] = point(centre);
      const front = a[idx],
        other = b && b[idx],
        first = b ? 1 - blend : 1;
      const size = metatron && front ? pieceSize(progress, front.step) : 1;
      if (front && size) halo(px, py, S * 0.86 * size, S * 0.86 * size, ink(front.c, 1, first * 0.115));
      if (other) halo(px, py, S * 0.86, S * 0.86, ink(other.c, 1, blend * 0.115));
      shell(cell, centre, false, clarity);
      crystal(front, centre, first, lock, size);
      crystal(other, centre, blend, lock);
      shell(cell, centre, true, clarity);
    }
    if (metatron) {
      const stage = (time - showcaseStart) / solidSeconds;
      const solid = solids[Math.floor(stage)];
      const label = solid ? `${solid.name} · ${solid.polygons.length} faces` : 'Harmonic';
      if (caption.textContent !== label) caption.textContent = label;
      if (solid) drawSolid(solid, stage - Math.floor(stage));
      for (const cell of ordered) shell(cell, cell, true, clarity, true);
      constellation(cage, true);
    }
  }
  let playing = !reduce.matches,
    visible = false,
    pointer = null;
  let frame,
    last = 0,
    phase = 0,
    returning = null;

  function orbitAtPhase() {
    const orbit = ease((phase * cycle - 1) / (cycle - 2)) * 2 * PI;
    return [orbit, tilt - 0.19 * (1 - Math.cos(orbit))];
  }

  function tick(time) {
    const dt = Math.min(0.06, (time - last) / 1000);
    last = time;
    if (pointer?.spin) {
      rotation = (rotation + pointer.spin * dt) % (2 * PI);
    } else if (returning) {
      const t = ease((time - returning.start) / 800);
      rotation = returning.targetAngle + returning.angle * (1 - t);
      pitch = returning.pitch + (returning.targetPitch - returning.pitch) * t;
      gap = returning.gap * (1 - t);
      if (t === 1) returning = null;
    } else {
      phase = (phase + dt / (metatron ? cycle : four ? 7 : 12)) % 1;
      const u = ease((phase - 0.07) / 0.86);
      const arc = Math.sin(PI * u) ** 2;
      if (metatron) {
        [rotation, pitch] = orbitAtPhase();
      } else if (four) {
        rotation = Q * u;
        pitch = tilt - 0.32 * arc;
      } else {
        rotation = 1.36 * arc + 0.19 * Math.sin(2 * PI * u);
        pitch = tilt - 0.54 * arc - 0.12 * Math.sin(2 * PI * u);
        gap = 0.77 * ease((phase - 0.21) / 0.23) * (1 - ease((phase - 0.52) / 0.24));
      }
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    if (visible && (pointer ? pointer.spin : playing)) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function resume() {
    const [targetAngle, targetPitch] = metatron ? orbitAtPhase() : [0, tilt];
    const step = four ? Q : 4 * Q;
    const delta = rotation - targetAngle;
    const angle = delta - Math.round(delta / step) * step;
    returning =
      angle || pitch !== targetPitch || gap
        ? { angle, pitch, gap, targetAngle, targetPitch, start: performance.now() }
        : null;
    if (!metatron) phase = 0;
    schedule();
  }

  function play(on) {
    playing = on;
    if (pointer) pointer.spin = 0;
    button.textContent = on ? 'Pause' : 'Play';
    button.setAttribute('aria-label', `${button.textContent} ${panel.querySelector('strong').textContent}`);
    if (on) resume();
    else schedule();
  }

  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || pointer) return;
    canvas.setPointerCapture(e.pointerId);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, moving: false, spin: 0 };
    schedule();
  };
  canvas.onpointermove = (e) => {
    if (pointer?.id !== e.pointerId) return;
    const { left, width } = canvas.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    // Ease into a continuous turn in the outer 18% on either side.
    const spin = PI * (ease(1 - x / 0.18) - ease(1 - (1 - x) / 0.18));
    if (e.clientX === pointer.x && e.clientY === pointer.y) return;
    const reschedule = Boolean(spin) !== Boolean(pointer.spin);
    const speed = 4.3 / width;
    rotation -= (e.clientX - pointer.x) * speed;
    pitch = Math.max(-1.54, Math.min(1.54, pitch + (e.clientY - pointer.y) * speed));
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.moving = true;
    pointer.spin = spin;
    if (reschedule) schedule();
    draw();
  };
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => {
        if (pointer?.id !== e.pointerId) return;
        const moved = pointer.moving;
        pointer = null;
        if (playing && moved) resume();
        else schedule();
      };
  canvas.onkeydown = (e) => {
    if (e.code === 'Space') play(!playing);
    else if (e.key === 'Home' || e.key.startsWith('Arrow')) {
      play(false);
      if (e.key === 'Home') {
        rotation = gap = phase = 0;
        pitch = tilt;
      } else {
        const step = e.shiftKey ? Q : PI / 36;
        rotation += ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) * step;
        pitch = Math.max(
          -1.54,
          Math.min(1.54, pitch + ((e.key === 'ArrowUp') - (e.key === 'ArrowDown')) * step),
        );
      }
      draw();
    } else return;
    e.preventDefault();
  };
  button.onclick = () => play(!playing);
  reduce.addEventListener('change', (e) => play(!e.matches));
  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(canvas);
  play(playing);
}
