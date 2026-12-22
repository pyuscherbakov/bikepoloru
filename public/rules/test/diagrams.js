// The coordinates in each storyboard describe the same 720 × 440 board.
// Render at device resolution on high-density screens.
function drawDiagram(canvas, story, frame = 2, t = 1) {
  const scale = Math.min(
    3,
    Math.max(
      1,
      Math.ceil((canvas.clientWidth * (window.devicePixelRatio || 1)) / 720),
    ),
  );
  if (canvas.width !== 720 * scale || canvas.height !== 440 * scale) {
    canvas.width = 720 * scale;
    canvas.height = 440 * scale;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 720, 440);
  const mix = (from, to) => from + (to - from) * t;
  const at = (values) =>
    frame ? mix(values[frame - 1], values[frame]) : values[0];
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const blue = '#80ceff',
    coral = '#ff927b',
    ball = '#ffda61';
  const line = '#e4eefb',
    ink = '#101f32',
    dim = '#92abc6';

  function paint(fill, border, width) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function rounded(x, y, w, h, radius, fill, border, width = 2) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    paint(fill, border, width);
  }

  function circle(x, y, radius, fill, border, width = 2) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    paint(fill, border, width);
  }

  function stroke(points, color = line, width = 3, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.setLineDash(dash);
    paint(null, color, width);
    ctx.setLineDash([]);
  }

  function arrow(points, color = ball, dash = [], width = 5) {
    const [x, y] = points.at(-1);
    const [px, py] = points.at(-2);
    const angle = Math.atan2(y - py, x - px);
    const length = Math.hypot(y - py, x - px);
    if (points.length === 2 && length < 7) return;
    const size = Math.min(length * 0.63, 11 + width * 1.6);
    const local = (a, b) => [
      x - a * Math.cos(angle) - b * Math.sin(angle),
      y - a * Math.sin(angle) + b * Math.cos(angle),
    ];
    const shaft = [...points.slice(0, -1), local(size * 0.65, 0)];
    stroke(shaft, '#071528a8', width + 3, dash);
    stroke(shaft, color, width, dash);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(...local(size, size * 0.5));
    ctx.lineTo(...local(size * 0.82, 0));
    ctx.lineTo(...local(size, -size * 0.5));
    ctx.closePath();
    paint(color, color, 1.6);
  }

  function label(
    x,
    y,
    text,
    color = line,
    size = 28,
    align = 'center',
    weight = 600,
  ) {
    ctx.save();
    ctx.font = weight + ' ' + size + "px 'IBM Plex Sans', sans-serif";
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Reference marks stay legible through the entire motion, including t = 0.
  function tag(x, y, text, color = line) {
    ctx.save();
    ctx.font = "600 28px 'IBM Plex Sans', sans-serif";
    const w = Math.ceil(ctx.measureText(text).width) + 30;
    x = Math.max(14 + w / 2, Math.min(706 - w / 2, x));
    y = Math.max(26, Math.min(414, y));
    rounded(x - w / 2, y - 23, w, 46, 10, '#0b1c2f', color + '60', 1.5);
    label(x, y, text, color);
    ctx.restore();
  }

  // A contact can start late in one shot and remain in focus in the next.
  function ring(x, y, r = 28, color = ball, opacity = (t - 0.78) / 0.22) {
    if (opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, opacity);
    circle(x, y, r, null, '#071525c4', 8);
    circle(x, y, r, null, color, 4);
    circle(x, y, r + 5, null, color + '36', 6);
    ctx.restore();
  }

  function ballAt(x, y, r = 12) {
    circle(x, y, r + 7, '#ffd04724');
    circle(x, y + 3, r + 1, '#07132590');
    const gloss = ctx.createRadialGradient(
      x - r * 0.33,
      y - r * 0.4,
      1,
      x,
      y,
      r * 1.15,
    );
    gloss.addColorStop(0, '#ffed9a');
    gloss.addColorStop(0.51, ball);
    gloss.addColorStop(1, '#e29c22');
    circle(x, y, r, gloss, '#161b23', 2.5);
    circle(x - r * 0.3, y - r * 0.32, r * 0.22, '#fffde6');
  }

  function court() {
    const shade = ctx.createRadialGradient(368, 216, 80, 368, 216, 450);
    shade.addColorStop(0, '#223f58d8');
    shade.addColorStop(1, '#102136f2');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 720, 440);
  }

  function goal(crease = false) {
    if (crease) {
      const a = Math.acos(60 / 176);
      ctx.beginPath();
      ctx.arc(586, 220, 176, a, -a);
      ctx.closePath();
      paint('#56ddc11f', '#84e3cf', 4);
      ctx.save();
      ctx.clip();
      for (let x = 38; x < 650; x += 23) {
        stroke(
          [
            [x, 390],
            [x + 340, 50],
          ],
          '#89f4d920',
          2,
        );
      }
      ctx.restore();
    }
    stroke(
      [
        [586, 34],
        [586, 406],
      ],
      '#c5e1f988',
      2,
      [6, 8],
    );
    ctx.save();
    rounded(585, 159, 69, 130, 9, '#07152566');
    rounded(586, 158, 64, 124, 6, '#0c2036ed', '#c5daef', 3.5);
    ctx.clip();
    for (let dx = -125; dx <= 210; dx += 18) {
      stroke(
        [
          [586 + dx, 157],
          [711 + dx, 282],
        ],
        '#dceaf550',
        1.7,
      );
      stroke(
        [
          [586 + dx, 157],
          [461 + dx, 282],
        ],
        '#dceaf550',
        1.7,
      );
    }
    ctx.restore();
    stroke(
      [
        [586, 158],
        [586, 282],
      ],
      '#f7fbff',
      5,
    );
    for (const y of [158, 282]) {
      circle(586, y, 8, '#bed9ed', ink, 2);
      circle(585, y - 1, 6, '#f7fbff');
    }
  }

  function field({
    center = 360,
    goal: showGoal = false,
    crease = false,
  } = {}) {
    rounded(-48, 27, 745, 386, 33, '#c8edff04', '#c5dbee36', 7);
    rounded(-48, 32, 740, 376, 28, null, '#c5dbee95', 3);
    if (center >= 0) {
      stroke(
        [
          [center, 34],
          [center, 406],
        ],
        '#cae0f54d',
        3,
      );
      circle(center, 220, 60, null, '#cae0f545', 2.5);
      circle(center, 220, 5, '#cae0f581');
      for (const y of [32, 408])
        stroke(
          [
            [center - 15, y],
            [center + 15, y],
          ],
          '#adcfea',
          6,
        );
    }
    if (showGoal) goal(crease);
  }

  function rider(
    x,
    y,
    angle,
    color,
    { mallet = true, dab = false, arm = false, scale = 1, flip = false } = {},
  ) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.scale(scale, flip ? -scale : scale);
    const deep = color === coral ? '#d44d3b' : '#2182cb';
    const trim = color === coral ? '#ffe0d6' : '#dcf4ff';
    const rubber = '#0a1525';
    function limb(points, fill, w) {
      stroke(points, rubber, w + 4);
      stroke(points, fill, w);
    }
    // Keep the outside edges of the wheels at x = -62 and x = 66.
    // These are also the points used for line crossings and wheel contact.
    rounded(-63, -4, 131, 18, 9, '#030d1d59');
    rounded(-27, -16, 62, 42, 18, '#030d1d44');
    for (const start of [-62, 30]) {
      rounded(start, -7, 36, 14, 7, rubber, '#061423', 2);
      rounded(start + 1, -6, 34, 12, 6, '#19283b', color, 2.4);
      stroke(
        [
          [start + 6, -2],
          [start + 29, -2],
        ],
        '#9cb2c9',
        2,
      );
    }
    limb(
      [
        [-40, 0],
        [40, 0],
      ],
      color,
      4,
    );
    for (const side of [-1, 1]) {
      stroke(
        [
          [25, 0],
          [34, side * 5],
          [47, side * 5],
        ],
        color,
        2.5,
      );
      stroke(
        [
          [-44, side * 5],
          [-28, side * 5],
          [-19, 0],
        ],
        color,
        2.5,
      );
    }
    limb(
      [
        [27, -21],
        [24, 0],
        [27, 21],
      ],
      trim,
      4,
    );
    limb(
      [
        [-14, -5],
        [-10, -18],
        [1, -16],
      ],
      '#e6e9ed',
      7,
    );
    limb(
      [
        [-14, 6],
        [-10, 18],
        [-1 - 19 * dab, 16 + 26 * dab],
      ],
      '#e6e9ed',
      7,
    );
    rounded(-6, -23, 15, 9, 4, rubber, trim, 1.5);
    rounded(
      -6 - 23 * dab,
      13 + 26 * dab,
      14 + 6 * dab,
      9 + 2 * dab,
      4 + Number(dab),
      dab > 0.5 ? trim : rubber,
      dab > 0.5 ? rubber : trim,
      1.5 + 0.5 * dab,
    );
    if (mallet && !arm) {
      limb(
        [
          [23, 16],
          [56, 48],
        ],
        '#fff4d8',
        4.2,
      );
      rounded(44, 42, 24, 12, 4, color, rubber, 2.4);
      stroke(
        [
          [48, 45],
          [63, 45],
        ],
        trim,
        1.8,
      );
      stroke(
        [
          [61, 44],
          [61, 52],
        ],
        deep,
        2.7,
      );
    }
    // Elbows stay outside the jersey. The gloved hand remains on the grip.
    for (const side of [-1, 1]) {
      const extended = side === 1 ? Number(arm) : 0;
      const elbow = [10 - 2 * extended, (22 + 10 * extended) * side];
      const hand = [26 - 14 * extended, (18 + 35 * extended) * side];
      limb([[3, 11 * side], elbow, hand], trim, 8);
      stroke([[3, 11 * side], elbow], color, 11);
      stroke(
        [
          [11, side * (18 + 10 * extended)],
          [14, side * (24 + 10 * extended)],
        ],
        deep,
        2,
      );
      circle(...hand, 5.3, rubber, color, 2);
    }
    // Tailored jersey, with a different marking for each team even in greyscale.
    const jersey = ctx.createLinearGradient(0, -17, 0, 17);
    jersey.addColorStop(0, trim);
    jersey.addColorStop(0.32, color);
    jersey.addColorStop(0.7, color);
    jersey.addColorStop(1, deep);
    rounded(-27, -11, 19, 22, 8, '#1b3148', rubber, 2.5);
    ctx.beginPath();
    ctx.moveTo(-21, -10);
    ctx.bezierCurveTo(-10, -11, 1, -22, 10, -16);
    ctx.bezierCurveTo(16, -12, 14, 12, 10, 16);
    ctx.bezierCurveTo(1, 22, -10, 11, -21, 10);
    ctx.bezierCurveTo(-25, 7, -25, -7, -21, -10);
    ctx.closePath();
    paint(jersey, rubber, 2.6);
    if (color === coral)
      stroke(
        [
          [-16, -7],
          [-10, 0],
          [-16, 7],
        ],
        '#983524',
        4,
      );
    else
      stroke(
        [
          [-14, -8],
          [-14, 8],
        ],
        '#125487',
        5,
      );
    // Helmet shell, rim and two curved vents point towards the front wheel.
    rounded(13, -9, 12, 18, 5, deep, rubber, 2.3);
    const shell = ctx.createRadialGradient(8, -5, 2, 10, 0, 15);
    shell.addColorStop(0, '#fff');
    shell.addColorStop(0.65, trim);
    shell.addColorStop(1, color);
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.bezierCurveTo(-5, -9, 5, -13, 12, -12);
    ctx.bezierCurveTo(24, -11, 24, 11, 12, 12);
    ctx.bezierCurveTo(5, 13, -5, 9, -5, 0);
    paint(shell, rubber, 2.8);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(2, s * 3);
      ctx.quadraticCurveTo(8, s * 6, 15, s * 4);
      paint(null, '#263d55', 3);
    }
    ctx.restore();
  }

  court();
  story.draw(
    {
      ctx,
      t,
      mix,
      at,
      blue,
      coral,
      ball,
      ink,
      line,
      dim,
      stroke,
      rounded,
      circle,
      arrow,
      label,
      tag,
      ring,
      ballAt,
      goal,
      field,
      rider,
    },
    frame,
  );
  ctx.restore();
}
