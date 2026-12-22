// The same goal, zone boundary and player colours carry through all three frames.
// Only the stills in the post-answer comparison use a variant.
function creaseScene(q, variant = '') {
  const zone = ['crease', 'Зона ворот'];
  const defence = [['coral', 'Защита'], ['ball', 'Мяч'], zone];
  const teams = [['blue', 'Атака'], ...defence];
  const goalArea = (p) => p.field({ center: -200, goal: true, crease: true });
  const keeper = (p) =>
    p.rider(555, 203, -90, p.coral, { mallet: false, scale: 0.92 });

  // Every quarter of the dial is one elapsed second. The scale stays the
  // same in the 2 s and 4 s comparisons, and clear of the goalie's wheels.
  function zoneClock(p, duration, color) {
    const { ctx, circle, label, rounded, ink, line } = p;
    const x = 102,
      y = 109,
      r = 49;
    const elapsed = p.at([0, 0, duration]);
    rounded(x - 7, y - 61, 14, 14, 4, '#90a8bd', ink, 2);
    rounded(x - 14, y - 65, 28, 10, 4, line, ink, 3);
    circle(x, y, r + 5, '#101f32fa', '#091523', 3);
    const quarter = Math.PI / 2;
    for (let k = 0; k < 4; k++) {
      const start = (k - 1) * quarter + 0.12;
      const end = k * quarter - 0.12;
      function arc(length, tint) {
        ctx.beginPath();
        ctx.arc(x, y, r, start, start + (end - start) * length);
        ctx.strokeStyle = tint;
        ctx.lineWidth = 7;
        ctx.stroke();
      }
      arc(1, '#435c72');
      if (elapsed > k) arc(Math.min(1, elapsed - k), color);
    }
    label(x, y + 1, Math.floor(elapsed) + ' с', line, 36, 'center', 700);
  }

  // Draw only the short section of the crease being crossed, underneath the
  // wheel or ball. Its position is fixed to the painted line, not the player.
  function markBoundary(p, y, strength) {
    if (strength <= 0) return;
    const { ctx, ink, line } = p;
    const angle = Math.PI - Math.asin((y - 220) / 176);
    ctx.save();
    ctx.globalAlpha *= Math.min(strength, 1);
    ctx.beginPath();
    ctx.arc(586, 220, 176, angle - 0.24, angle + 0.24);
    ctx.lineWidth = 12;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = line;
    ctx.stroke();
    ctx.restore();
  }

  if (['crease-chance', 'crease-repeat', 'crease-first'].includes(q.id)) {
    const chance = q.id === 'crease-chance';
    return {
      legend: teams,
      frames: [
        ['У ворот', 'Один защитник внутри зоны, второй подъезжает.'],
        [
          'Въезд',
          'Отсчёт начинается, когда второй защитник въезжает в зону. Мяч и нападающий снаружи.',
        ],
        [
          'Через 4 с',
          chance
            ? 'После паса есть явный шанс забить. Второй защитник в зоне уже 4 секунды.'
            : 'Второй защитник в зоне уже 4 секунды. Мяч далеко от ворот.',
        ],
      ],
      draw(p, i) {
        const { rider, ballAt, blue, coral, ball, arrow, at, t } = p;
        goalArea(p);
        keeper(p);
        zoneClock(p, 4, coral);

        // At the middle still the front tyre is exactly on the line. Let the
        // bike coast to a stop inside the area before the final pass arrives.
        const coasting = i === 2 ? 1 - Math.max(0, 1 - t / 0.63) ** 2 : 0;
        const x = at([248, 376, 376]) + 128 * coasting;
        const y = 330 - (x - 376) / 6;
        markBoundary(p, 319, at([0, 1, 0.35]));
        const trail = 146 + 34 * coasting;
        p.ctx.save();
        p.ctx.globalAlpha *= 1 - coasting;
        arrow(
          [
            [x - trail, y + trail / 6],
            [x - 76, y + 76 / 6],
          ],
          coral,
        );
        p.ctx.restore();
        rider(x, y, -9.46, coral, { mallet: false, scale: 0.99 });

        if (chance) {
          const pass = i === 2 ? Math.max(0, (t - 0.39) / 0.61) : 0;
          rider(96 + 8 * Math.min(1, pass * 6), 240, 0, blue, { scale: 1.08 });
          rider(263, 159, 0, blue, { scale: 1.04 });
          const bx = 182 + 164 * pass,
            by = 292 - 83 * pass;
          if (bx > 223)
            arrow(
              [
                [188, 289],
                [bx - 27, by + 14],
              ],
              ball,
            );
          ballAt(bx, by, 14);
        } else {
          rider(96, 240, 0, blue, { scale: 1.08 });
          ballAt(182, 292, 14);
        }
      },
    };
  }

  if (q.id === 'crease-enter') {
    const early = variant === 'early';
    return {
      legend: defence,
      frames: [
        ['Перед зоной', 'Мяч катится к воротам. За ним едет второй защитник.'],
        [
          'Сначала мяч',
          'Мяч уже пересёк границу. Второй защитник ещё снаружи.',
        ],
        ['Затем игрок', 'Второй защитник въезжает в зону вслед за мячом.'],
      ],
      draw(p) {
        const { rider, ballAt, coral, ball, arrow } = p;
        goalArea(p);
        keeper(p);
        const x = early ? 192 : p.at([305, 454, 517]);
        const player = p.at([173, 287, 465]);
        if (early) zoneClock(p, 4, coral);
        else {
          markBoundary(p, 212, p.at([0, 1, 0]));
          arrow(
            [
              [x - 132, 212],
              [x - 26, 212],
            ],
            ball,
          );
        }
        markBoundary(p, 274, p.at([0, 0, 1]));
        arrow(
          [
            [player - 147, 274],
            [player - 76, 274],
          ],
          coral,
        );
        rider(player, 274, 0, coral, { scale: 0.93, flip: true });
        ballAt(x, 212, 14);
      },
    };
  }

  if (q.id === 'crease-exit' || q.id === 'crease-trapped') {
    const blocked = q.id === 'crease-trapped';
    const left = variant === 'clear';
    return {
      legend: blocked ? teams : defence,
      possiblePath: blocked,
      frames: [
        ['В зоне', 'Мяч в зоне ворот. Рядом с воротами два защитника.'],
        ['Выход мяча', 'Мяч покинул зону. Второй защитник всё ещё внутри.'],
        blocked
          ? [
              'Через 4 с',
              'Защитник пытается выехать, но путь ему перекрыл соперник.',
            ]
          : [
              'Через 4 с',
              'Второй защитник остался в зоне ещё на 4 секунды. Выезд свободен.',
            ],
      ],
      draw(p, i) {
        const { rider, ballAt, blue, coral, ball, arrow } = p;
        goalArea(p);
        keeper(p);
        zoneClock(p, left ? 2 : 4, coral);
        // The ball has just cleared the arc at x = 420 when the clock starts.
        const x = p.at([486, 400, 185]);
        markBoundary(p, 161, p.at([0, 1, 0.35]));
        if (x < 450)
          arrow(
            [
              [486, 161],
              [x + 27, 161],
            ],
            ball,
          );
        ballAt(x, 161, 14);
        const defender = p.at([510, 510, left ? 280 : blocked ? 495 : 510]);
        if (left)
          arrow(
            [
              [510, 285],
              [defender + 74, 285],
            ],
            coral,
          );
        if (blocked && i === 2 && p.t > 0.06) {
          arrow(
            [
              [defender - 67, 285],
              [defender - 67 - 210 * p.t, 285],
            ],
            coral,
            [12, 11],
          );
        }
        rider(defender, 285, 180, coral, { mallet: false, scale: 0.92 });
        if (blocked) {
          // Curve into the exit rather than sliding a sideways bicycle across it.
          const turn = i === 2 ? p.t * (1 - p.t) : 0;
          const xBlue = p.at([195, 324, 405]) + 78 * turn;
          const yBlue = p.at([353, 330, 285]) + 20 * turn;
          rider(xBlue, yBlue, p.at([-10, -20, -90]) + 56 * turn, blue, {
            mallet: false,
            scale: 0.96,
          });
        }
      },
    };
  }

  if (q.id === 'crease-mallet') {
    return {
      legend: [['blue', 'Атака'], ['ball', 'Мяч'], zone],
      frames: [
        [
          'Колёса',
          'Нападающий остановился у границы. Оба колеса остались снаружи.',
        ],
        ['Клюшка', 'Нападающий поставил биток на покрытие внутри зоны ворот.'],
        [
          'Через 4 с',
          'Биток касается покрытия в зоне уже 4 секунды. Мяч всё ещё снаружи.',
        ],
      ],
      draw(p, i) {
        const { ctx, rider, ballAt, blue, ink, line, stroke, rounded, ring } =
          p;
        goalArea(p);
        zoneClock(p, 4, blue);
        markBoundary(p, 197, variant === 'outside' ? 0 : p.at([0, 1, 1]));
        rider(97, 292, 0, blue);
        ballAt(177, 340);
        rider(337, 219, -90, blue, { scale: 1.25, mallet: false });
        // Rotate a rigid shaft about the player's hand.
        const angle =
          ((variant === 'outside' ? -71 : p.at([-81, 11, 11])) * Math.PI) / 180;
        const x = 360 + 117 * Math.cos(angle),
          y = 187 + 117 * Math.sin(angle);
        stroke(
          [
            [360, 187],
            [x, y],
          ],
          ink,
          11,
        );
        stroke(
          [
            [360, 187],
            [x, y],
          ],
          line,
          6,
        );
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(variant === 'outside' ? 0 : angle - 0.19);
        rounded(-21, -9, 42, 18, 5, blue, ink, 3);
        stroke(
          [
            [13, -6],
            [13, 6],
          ],
          '#3271ac',
          4,
        );
        ctx.restore();
        if (i) ring(x, y, 35, blue, i === 2 ? 1 : undefined);
      },
    };
  }

  if (q.id === 'foul-in-crease') {
    const outside = variant === 'outside';
    return {
      legend: teams,
      frames: [
        ['Атака', 'Нападающий ведёт мяч внутри зоны ворот.'],
        ['Сближение', 'Защитник подъехал сбоку к игроку с мячом.'],
        ['Удержание', 'Защитник удерживает игрока с мячом. Оба в зоне ворот.'],
      ],
      draw(p, i) {
        const { ctx, rider, ballAt, blue, coral, ring } = p;
        // The play is confined to the goal. Frame it closely enough to see the grip.
        ctx.save();
        ctx.translate(360, 220);
        ctx.scale(1.53, 1.53);
        ctx.translate(-459, -220);
        goalArea(p);
        // Move both players and the ball together, keeping the camera fixed.
        if (outside) ctx.translate(-178, 0);
        const y = p.at([262, 226, 217]);
        rider(509, y, -90, blue, { scale: 0.84 });
        ballAt(550, y - 69);
        const dx = p.at([358, 441, 450]),
          dy = p.at([293, 251, 217]);
        const turn = i === 1 ? 50 * Math.sin(p.t * Math.PI) : 0;
        rider(dx, dy, -90 + turn, coral, {
          mallet: false,
          arm: i === 2 ? p.t : 0,
          scale: 0.82,
        });
        if (i === 2) ring(493, 207, 22, coral);
        ctx.restore();
      },
    };
  }

  // The overhead view shows the deflection but cannot show height. Draw
  // the same foot from the side in a fixed crop below the shot, without
  // covering the ball or its hypothetical path in either comparison.
  function pedalDetail(
    { ctx, rounded, circle, stroke, coral, line, dim, ink },
    planted,
  ) {
    ctx.save();
    rounded(45, 257, 237, 139, 16, '#142941');
    ctx.clip();
    // Floor, rear wheel, chainstay, crank and pedal.
    rounded(43, 376, 242, 22, 0, '#354c65');
    for (let x = 56; x < 298; x += 22)
      stroke(
        [
          [x, 378],
          [x - 13, 394],
        ],
        dim + '44',
        2,
      );
    stroke(
      [
        [45, 376],
        [282, 376],
      ],
      line,
      3,
    );
    circle(5, 283, 88, null, '#071522', 13);
    circle(5, 283, 80, null, dim, 3);
    stroke(
      [
        [21, 291],
        [103, 316],
        [241, 238],
      ],
      ink,
      17,
    );
    stroke(
      [
        [21, 291],
        [103, 316],
        [241, 238],
      ],
      coral,
      9,
    );
    circle(103, 316, 20, '#122237', dim, 4);
    stroke(
      [
        [103, 316],
        [132, 338],
      ],
      ink,
      14,
    );
    stroke(
      [
        [103, 316],
        [132, 338],
      ],
      dim,
      7,
    );
    rounded(111, 330, 43, 12, 3, '#0b172b', line, 3);

    // Keep the crank fixed. In the ground pose the heel clears the pedal.
    const heel = planted ? 171 : 75;
    const floor = planted ? 376 : 329;
    const ankle = [heel + 22, floor - 32];
    stroke([[144, 230], ankle], '#08182a', 39);
    stroke([[144, 230], ankle], coral, 32);
    stroke([[heel + 23, floor - 49], ankle], line, 34);
    ctx.save();
    ctx.translate(heel, floor);
    ctx.beginPath();
    ctx.moveTo(1, -35);
    ctx.quadraticCurveTo(13, -26, 34, -35);
    ctx.lineTo(59, -17);
    ctx.quadraticCurveTo(89, -17, 86, -4);
    ctx.lineTo(1, -4);
    ctx.quadraticCurveTo(-3, -17, 1, -35);
    ctx.fillStyle = coral;
    ctx.fill();
    ctx.strokeStyle = '#071522';
    ctx.lineWidth = 4;
    ctx.stroke();
    stroke(
      [
        [28, -24],
        [17, -10],
        [49, -10],
      ],
      '#b44c41',
      5,
    );
    stroke(
      [
        [39, -28],
        [34, -21],
      ],
      ink,
      3,
    );
    stroke(
      [
        [48, -22],
        [43, -15],
      ],
      ink,
      3,
    );
    rounded(-1, -9, 88, 9, 4, line, '#071522', 2);
    ctx.restore();
    // A short bright edge at the actual point of support.
    stroke(
      planted
        ? [
            [173, 376],
            [254, 376],
          ]
        : [
            [113, 330],
            [152, 330],
          ],
      coral,
      4,
    );
    ctx.restore();
    rounded(45, 257, 237, 139, 16, null, coral, 3);
  }

  if (q.id === 'dab-save') {
    const dab = variant !== 'pedals';
    return {
      legend: teams,
      possiblePath: true,
      frames: [
        ['Опора', 'Защитник поставил ногу на покрытие.'],
        ['Удар', 'Мяч летит в створ. Защитник ещё не сделал tap-in.'],
        [
          'Блок',
          'Защитник отбил мяч. Пунктир показывает, куда мяч попал бы без блока.',
        ],
      ],
      draw(p, i) {
        const { rider, ballAt, blue, coral, ball, ring, arrow } = p;
        goalArea(p);
        rider(123, 161, 0, blue, { scale: 1.2 });
        // The ball strikes the front wheel. Its projected path stays clear of the foot.
        const impact = 469;
        const incoming =
          i === 2
            ? 337 + (impact - 337) * Math.min(1, p.t / 0.58)
            : p.at([217, 337]);
        const bounce = i === 2 ? Math.max(0, (p.t - 0.65) / 0.35) : 0;
        const x = incoming - 68 * bounce,
          y = 219 + 88 * bounce;
        if (incoming > 252)
          arrow(
            [
              [217, 219],
              [incoming - 24 * (1 - bounce), 219],
            ],
            ball,
          );
        if (bounce > 0.28)
          arrow(
            [
              [impact, 219],
              [x + 14, y - 18],
            ],
            ball,
          );
        if (i === 2 && p.t >= 0.58)
          arrow(
            [
              [509, 219],
              [509 + 122 * Math.min(1, (p.t - 0.58) / 0.32), 219],
            ],
            ball,
            [12, 11],
          );
        rider(491, 281, -90, coral, { mallet: false, dab, scale: 1.35 });
        ballAt(x, y);
        ring(dab ? 550 : 515, dab ? 306 : 279, dab ? 24 : 18, coral, 1);
        pedalDetail(p, dab);
      },
    };
  }

  if (q.id === 'dab-wall-foot' || q.id === 'dab-wall-hand') {
    const foot = q.id === 'dab-wall-foot';
    const floor = variant === 'floor';
    return {
      frames: foot
        ? [
            [
              'У борта',
              'Игрок вытянул ногу к борту. Стопа находится выше покрытия.',
            ],
            ['Опора', 'Подошва упёрлась в вертикальную стенку борта.'],
            [
              'Точка опоры',
              'Подошва касается только стенки. Между обувью и покрытием есть зазор.',
            ],
          ]
        : [
            [
              'У борта',
              'Игрок протянул руку к борту. Обе ноги остались на педалях.',
            ],
            ['Касание', 'Ладонь легла на верх борта.'],
            [
              'Точка опоры',
              'Пальцы обхватили верхнюю кромку борта. Игрок удержался рукой.',
            ],
          ],
      draw(p, i) {
        const { ctx, ink, dim, line, blue, stroke, ring, rounded, at } = p;
        const navy = '#345575',
          shadow = '#286697',
          light = '#c5eaff';
        function patch(path, fill, border = ink, width = 5) {
          const shape = new Path2D(path);
          ctx.fillStyle = fill;
          ctx.fill(shape);
          if (!border) return;
          ctx.strokeStyle = border;
          ctx.lineWidth = width;
          ctx.stroke(shape);
        }
        // Separate the vertical face, the top rail and the ground.
        const wall = foot ? 486 : 435;
        const rail = foot ? 64 : 171;
        const ground = 361;
        rounded(-4, ground, 730, 90, 0, '#253e55');
        for (let x = 0; x < 760; x += 38)
          stroke(
            [
              [x, ground],
              [x - 26, ground + 26],
            ],
            '#3c556b',
            3,
          );
        stroke(
          [
            [0, ground],
            [720, ground],
          ],
          dim,
          4,
        );
        ctx.save();
        ctx.translate(wall, rail);
        patch('M0 0 L50 -43 H300 V0 Z', '#7896b3');
        rounded(0, 0, 298, ground - rail, 0, '#385372', ink, 5);
        rounded(0, 0, 295, 15, 2, '#5c7896');
        stroke(
          [
            [0, ground - rail],
            [0, 0],
            [300, 0],
          ],
          line,
          5,
        );
        stroke(
          [
            [13, ground - rail - 17],
            [290, ground - rail - 17],
          ],
          '#1b324d',
          3,
        );
        ctx.restore();

        if (foot) {
          // A single rigid shoe rotates around the ankle. In the alternate
          // position the heel is on the ground, clear of the wall.
          const reach = at([0, 1, 1]);
          const x = floor ? 261 : 325 + 90 * reach;
          const y = floor ? 277.5 : 251 - 10 * reach - 54 * reach * (1 - reach);
          const angle = floor ? -0.62 : -Math.PI / 2 + 0.31 * (1 - reach);
          const ax = x + 18 * Math.sin(angle),
            ay = y - 18 * Math.cos(angle);
          // Solve a two-link leg to keep the knee in the same plane as the foot.
          const hx = -105,
            hy = 253;
          const d = Math.hypot(ax - hx, ay - hy),
            dx = (ax - hx) / d,
            dy = (ay - hy) / d;
          const along = (270 ** 2 + d * d - 252 ** 2) / (2 * d);
          const bend = Math.sqrt(Math.max(0, 270 ** 2 - along ** 2));
          const kx = hx + along * dx + bend * dy,
            ky = hy + along * dy - bend * dx;
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(Math.atan2(hy - ky, hx - kx));
          patch('M-24 -38 Q-10 -59 87 -59 L241 -81 V77 Q95 70 0 45 Z', navy);
          stroke(
            [
              [82, -53],
              [82, 49],
            ],
            blue,
            12,
          );
          ctx.restore();
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(Math.atan2(ay - ky, ax - kx));
          patch(
            'M-12 -40 Q36 -45 112 -34 L261 -25 L260 24 Q176 33 120 46 C75 55 38 41 -10 39 Z',
            blue,
          );
          patch(
            'M28 21 Q68 39 103 32 L233 13 L235 24 Q163 35 112 44 Q72 52 28 40 Z',
            '#56a7dd',
            null,
          );
          patch(
            'M131 -40 Q147 -45 163 -35 L266 -30 V29 L147 46 Q134 44 131 40 Z',
            line,
          );
          stroke(
            [
              [149, -37],
              [149, 42],
            ],
            shadow,
            10,
          );
          stroke(
            [
              [164, -33],
              [164, 38],
            ],
            shadow,
            5,
          );
          rounded(-43, -53, 89, 106, 34, navy, ink, 5);
          rounded(-36, -52, 74, 70, 24, blue, ink, 5);
          stroke(
            [
              [-16, -34],
              [9, -34],
            ],
            light,
            6,
          );
          ctx.restore();

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          // Padded collar, side panel, rubber toe, laces and a white outsole.
          patch(
            'M-53 40 L-50 -19 Q-47 -40 -31 -30 Q-3 -10 21 -36 Q33 -45 49 -24 L101 9 Q150 11 151 45 L134 52 H-47 Z',
            blue,
          );
          patch('M-50 -9 Q-32 -2 -23 12 L-5 45 H-51 Z', navy);
          patch('M15 42 L61 10 L80 17 L51 42 Z', shadow, null);
          patch('M100 44 Q114 20 130 17 Q157 24 151 44 Z', navy);
          stroke(
            [
              [24, -29],
              [96, 9],
            ],
            shadow,
            12,
          );
          for (let j = 0; j < 4; j++) {
            const a = 38 + 16 * j,
              b = -29 + 9 * j;
            stroke(
              [
                [a, b],
                [a - 9, b + 15],
              ],
              ink,
              9,
            );
            stroke(
              [
                [a, b],
                [a - 9, b + 15],
              ],
              line,
              5,
            );
          }
          patch(
            'M-54 42 H106 Q129 42 150 35 Q161 49 146 59 Q126 69 98 69 H-37 Q-54 69 -54 53 Z',
            line,
          );
          stroke(
            [
              [-37, 68],
              [96, 68],
            ],
            ink,
            6,
          );
          for (let j = -26; j <= 100; j += 23)
            stroke(
              [
                [j, 59],
                [j + 3, 66],
              ],
              navy,
              4,
            );
          ctx.restore();
          if (floor) ring(260, ground, 36, blue, 1);
          else if (i) ring(wall, 194, 37, blue, i === 2 ? 1 : undefined);
          if (i === 2 && !floor) {
            const bottom = p.mix(303, ground - 5);
            ctx.save();
            ctx.globalAlpha *= Math.min(1, p.t * 4);
            stroke(
              [
                [431, 303],
                [457, 303],
              ],
              line,
              4,
            );
            stroke(
              [
                [444, 303],
                [444, bottom],
              ],
              line,
              4,
            );
            stroke(
              [
                [431, bottom],
                [457, bottom],
              ],
              line,
              4,
            );
            ctx.restore();
          }
        } else {
          const reach = at([0, 1, 1]),
            grip = at([0, 0, 1]);
          ctx.save();
          ctx.translate(-98 * (1 - reach), -34 * (1 - reach));
          // Forearm, jersey sleeve and wrist cuff.
          patch(
            'M-37 204 C61 200 169 143 332 114 L352 190 Q218 239 138 284 Q34 328 -35 329 Z',
            blue,
          );
          patch(
            'M57 285 Q230 207 331 170 L348 188 Q198 249 138 281 Q65 313 -35 326 Z',
            '#56a7dd',
            null,
          );
          patch('M-30 177 Q116 171 181 145 L226 264 Q125 315 -35 344 Z', navy);
          stroke(
            [
              [165, 155],
              [204, 266],
            ],
            blue,
            12,
          );
          // Back of the glove, with the thumb braced on the vertical edge.
          patch(
            'M306 110 Q360 73 408 73 Q472 67 529 102 L490 169 L439 166 Q399 187 339 195 Z',
            blue,
          );
          patch('M338 112 Q408 73 449 92 L426 137 L355 158 Z', navy, ink, 4);
          stroke(
            [
              [368, 119],
              [396, 108],
            ],
            light,
            7,
          );
          ctx.save();
          ctx.translate(388, 166);
          ctx.rotate(0.26 * (1 - grip));
          patch(
            'M-17 1 C-15 -19 11 -29 23 -15 Q34 -8 34 8 L44 39 Q46 59 29 60 Q18 61 10 50 Q-14 26 -17 1 Z',
            blue,
          );
          patch('M5 31 L33 20 L41 42 Q42 60 26 56 Q14 53 5 31 Z', navy, null);
          stroke(
            [
              [-2, 17],
              [23, 7],
            ],
            shadow,
            4,
          );
          ctx.restore();
          patch('M277 113 L314 97 L354 194 L318 211 Z', navy);
          stroke(
            [
              [294, 121],
              [322, 184],
            ],
            blue,
            9,
          );
          // Project each finger over the rail, then fold the last two joints.
          for (let j = 3; j >= 0; j--) {
            const a = 452 + 30 * j;
            const y = 131 - 12 * j;
            const h = [60, 69, 62, 47][j];
            const support = [a, 157 - (1 - grip) * j * 9];
            const joint = [
              a + 32 * (1 - grip),
              support[1] + h * (0.12 + grip * 0.5),
            ];
            const tip = [
              joint[0] + 21 - 30 * grip,
              joint[1] + h * (0.18 + 0.2 * grip),
            ];
            const finger = [[a - 28, y], [a - 5, y + 10], support, joint, tip];
            stroke(finger, ink, 36);
            stroke(finger, blue, 27);
            stroke([support, joint, tip], navy, 21);
            const theta = Math.atan2(tip[1] - joint[1], tip[0] - joint[0]);
            const nx = Math.sin(theta) * 9,
              ny = -Math.cos(theta) * 9;
            stroke(
              [
                [joint[0] - nx, joint[1] - ny],
                [joint[0] + nx, joint[1] + ny],
              ],
              dim,
              3.5,
            );
          }
          ctx.restore();
          if (i === 2) ring(469, 166, 112, blue);
        }
      },
    };
  }

  if (q.id === 'dab-tap-place' || q.id === 'dab-block') {
    const tap = q.id === 'dab-tap-place';
    const inZone = variant === 'correct';
    const clear = variant === 'clear';
    return {
      possiblePath: true,
      legend: tap
        ? [
            ['blue', 'Игрок после даба'],
            ['coral', 'Соперник'],
            ['ball', 'Мяч'],
          ]
        : [
            ['blue', 'Игрок после даба'],
            ['coral', 'Соперник'],
          ],
      frames: tap
        ? [
            [
              'После даба',
              'Игрок подъезжает к борту рядом с воротами. Зона tap-in у центральной линии.',
            ],
            ['Касание', 'Игрок стукнул клюшкой по борту у ворот.'],
            [
              'Возвращение',
              'От места касания у ворот игрок сразу поехал бороться за мяч.',
            ],
          ]
        : [
            [
              'Даб',
              'Игрок коснулся ногой покрытия. Зона tap-in находится на борту впереди.',
            ],
            [
              'К борту',
              'Игрок направился к зоне tap-in. Соперник выезжает наперерез.',
            ],
            [
              'У борта',
              'Соперник перекрыл дорогу. Пунктир показывает путь игрока к борту.',
            ],
          ],
      draw(p, i) {
        const {
          field,
          rider,
          ring,
          arrow,
          ballAt,
          coral,
          blue,
          line,
          stroke,
          tag,
        } = p;
        const x = tap ? 177 : 363;
        field({ center: x, goal: tap });
        stroke(
          [
            [x - 45, 32],
            [x + 45, 32],
          ],
          blue,
          12,
        );
        for (const edge of [x - 45, x + 45])
          stroke(
            [
              [edge, 23],
              [edge, 45],
            ],
            line,
            5,
          );
        tag(x, tap ? 142 : 81, 'tap-in', blue);
        if (tap) {
          rider(210, 301, -5, coral, { scale: 0.86, flip: true });
          ballAt(323, 281);
          if (i < 2) {
            rider(
              inZone ? x - 62 : p.at([393, 513]),
              p.at([143, 85]),
              p.at([-20, 0]),
              blue,
              {
                flip: true,
                scale: p.at([1, 1.1]),
              },
            );
            const approach = p.at([0, 1]);
            if (approach < 0.55) {
              arrow(
                [
                  [465 + 120 * approach, 117 - 43 * approach],
                  [541, 89],
                ],
                blue,
                [12, 11],
              );
            }
          } else {
            // A tight turn at the board followed by an approach from the right.
            const angle = Math.min(1, p.t / 0.38) * 155;
            const radians = (angle * Math.PI) / 180;
            const progress = Math.max(0, (p.t - 0.38) / 0.62);
            const shiftX = 22 * Math.sin(radians);
            const shiftY = 22 * (1 - Math.cos(radians));
            const px = 513 + shiftX - (180 + shiftX) * progress;
            const py = 85 + shiftY + (124 - shiftY) * progress;
            const heading = angle - 20 * progress;
            const scale = p.mix(1.1, 0.77);
            const turning = p.t < 0.38;
            rider(px, py, heading, blue, {
              flip: true,
              scale,
              mallet: !turning,
            });
            if (turning) {
              // Draw the mallet in during the turn so its head clears the goalpost.
              const shorten = 19 * Math.sin((Math.PI * angle) / 155);
              const end = [56 - shorten, 48 - shorten];
              p.ctx.save();
              p.ctx.translate(px, py);
              p.ctx.rotate(radians);
              p.ctx.scale(scale, -scale);
              stroke([[25, 18], end], '#0a1525', 8.2);
              stroke([[25, 18], end], '#fff4d8', 4.2);
              p.rounded(
                end[0] - 12,
                end[1] - 6,
                24,
                12,
                4,
                blue,
                '#0a1525',
                2.4,
              );
              stroke(
                [
                  [end[0] + 5, end[1] - 4],
                  [end[0] + 5, end[1] + 4],
                ],
                '#2182cb',
                2.7,
              );
              p.ctx.restore();
            }
            if (progress > 0.58)
              arrow(
                [
                  [529, 104],
                  [516, 129],
                  [px + 48, py - 48],
                ],
                blue,
              );
          }
          if (i) ring(inZone ? x : 575, 32, 24, blue, i === 2 ? 1 : undefined);
        } else {
          // Leave enough of the dashed route visible on both sides of the blocker.
          const y = p.at([336, 321, 308]);
          const opponentX = p.at([598, 488, clear ? 480 : x]);
          const dab = p.at([1, 0, 0]);
          arrow(
            [
              [x, y - 73],
              [x, 115],
            ],
            blue,
            [12, 11],
          );
          rider(x, y, -90, blue, { dab, mallet: false });
          if (opponentX < 570)
            arrow(
              [
                [663, 177],
                [opponentX + 78, 177],
              ],
              coral,
            );
          rider(opponentX, 177, 180, coral, { mallet: false });
          if (dab > 0.5) ring(x + 43, y + 18, 22, blue, 2 * dab - 1);
        }
      },
    };
  }
}

// Keep the camera and player colours fixed while changing a single fact.
// A variant is a still for comparison, never a new question in the exam.
function creaseStudy(id) {
  const variant = (base, change) => ({
    id: base + '-' + change,
    story: creaseScene({ id: base }, change),
  });

  if (id === 'crease-enter')
    return {
      title: 'Кто раньше вошёл в зону, мяч или второй защитник?',
      choices: [
        {
          label: 'Мяч',
          id,
          frame: 2,
          fact: 'Мяч пересёк линию. Второй защитник въехал следом, чтобы выбить его.',
          result: 'Игра продолжается',
          effect:
            'Как только мяч или игрок с мячом входит в зону, остальные тоже могут въехать и сыграть в мяч.',
          rule: '6.1.4.3',
        },
        {
          label: 'Второй защитник',
          ...variant(id, 'early'),
          frame: 2,
          fact: 'Второй защитник в зоне уже 4 секунды. Мяч и игрок с мячом снаружи. Голевого момента нет.',
          result: 'Потеря владения',
          effect:
            'Прошло больше 3 секунд. За первое такое нарушение команды сопернику отдают мяч. Составы сохраняются.',
          rule: '6.1.4.5',
        },
      ],
    };

  if (id === 'crease-exit' || id === 'crease-trapped')
    return {
      title: 'Что сделал второй защитник после выхода мяча?',
      choices: [
        {
          label: 'Выехал за 2 с',
          ...variant('crease-exit', 'clear'),
          frame: 2,
          fact: 'Через 2 секунды в зоне остался только один защитник.',
          result: 'Игра продолжается',
          effect:
            'Второй защитник успел покинуть зону за отведённые 3 секунды. Первый может остаться у ворот.',
          rule: '6.1.4.4',
        },
        {
          label: 'Остался на 4 с',
          id: 'crease-exit',
          frame: 2,
          fact: 'Выезд свободен. Второй защитник остался на 4 секунды. Это первый такой случай, угрозы воротам нет.',
          result: 'Потеря владения',
          effect:
            'На выезд было 3 секунды. Судья отдаёт мяч сопернику, обе команды играют в полном составе.',
          rule: '6.1.4.5',
        },
        {
          label: 'Не смог выехать',
          id: 'crease-trapped',
          frame: 2,
          fact: 'Прошли 4 секунды. Второй защитник пытался выехать, но соперник перекрыл ему дорогу.',
          result: 'Защитника не штрафуют',
          effect:
            'Защитник может продолжить игру. Действия соперника судья оценит отдельно.',
          rule: '6.1.4.4.1',
        },
      ],
    };

  if (id === 'crease-mallet')
    return {
      title: 'Где клюшка касается покрытия?',
      choices: [
        {
          label: 'Внутри зоны',
          id,
          frame: 2,
          fact: 'Колёса снаружи, но биток уже 4 секунды касается покрытия в зоне. Мяч и игрок с мячом ещё не входили.',
          result: 'Потеря владения',
          effect:
            'Касания клюшкой достаточно. За первое нарушение без голевого момента мяч получает соперник. Удаления нет.',
          rule: '6.1.4.1',
        },
        {
          label: 'За границей зоны',
          ...variant(id, 'outside'),
          frame: 2,
          fact: 'Нападающий 4 секунды держит биток на покрытии снаружи. Оба колеса тоже за пределами зоны.',
          result: 'Игра продолжается',
          effect:
            'Ни клюшка, ни колёса не касались покрытия внутри зоны. Отсчёт трёх секунд для этого игрока не начинался.',
          rule: '6.1.4.1',
        },
      ],
    };

  if (id === 'dab-save')
    return {
      title: 'На что опирался защитник, когда отбил удар?',
      choices: [
        {
          label: 'На покрытие',
          id,
          frame: 2,
          fact: 'Защитник поставил ногу на покрытие и без tap-in отбил мяч, который точно влетел бы в ворота.',
          result: 'Присуждённый гол',
          effect:
            'После даба защитник вне игры. Судья засчитывает гол бившей команде, хотя мяч не пересёк линию.',
          rule: '6.2.1.8.2',
        },
        {
          label: 'На педали',
          ...variant(id, 'pedals'),
          frame: 2,
          fact: 'Тот же удар в створ. Защитник всё время держал ноги на педалях и отбил мяч велосипедом.',
          result: 'Игра продолжается',
          effect:
            'Даба не было. Защитник вправе закрывать ворота велосипедом. Мяч отскочил в поле, гола нет.',
          rule: '6.2.1.1',
        },
      ],
    };

  if (id === 'dab-wall-foot' || id === 'dab-wall-hand')
    return {
      title: 'Как игрок удержал равновесие у борта?',
      choices: [
        {
          label: 'Нога на стенке',
          id: 'dab-wall-foot',
          frame: 2,
          fact: 'Игрок упёрся подошвой в вертикальную стенку борта. Под пяткой виден зазор.',
          result: 'Даба нет',
          effect:
            'На вертикальную стенку борта можно опираться ногой. Игрок может сразу бороться за мяч.',
          rule: '6.2.1.1',
        },
        {
          label: 'Нога на покрытии',
          ...variant('dab-wall-foot', 'floor'),
          frame: 2,
          fact: 'Пятка опустилась на покрытие рядом с бортом.',
          result: 'Даб',
          effect:
            'Игрок выходит из борьбы. Чтобы вернуться, нужно коснуться клюшкой борта в зоне tap-in.',
          rule: '6.2.1.1.1',
        },
        {
          label: 'Рука на борту',
          id: 'dab-wall-hand',
          frame: 2,
          fact: 'Ноги остались на педалях, но игрок удержался рукой за верхнюю кромку борта.',
          result: 'Даб',
          effect:
            'Опора на верх борта тоже считается дабом. До касания клюшкой борта в зоне tap-in игрок вне игры.',
          rule: '6.2.1.4',
        },
      ],
    };

  if (id === 'dab-tap-place')
    return {
      title: 'Где игрок коснулся борта клюшкой после даба?',
      choices: [
        {
          label: 'У ворот',
          id,
          frame: 1,
          fact: 'Игрок коснулся клюшкой борта у ворот и сразу поехал за мячом.',
          result: 'Игрок ещё вне игры',
          effect:
            'Нужен tap-in в отмеченной зоне. Если игрок уже вмешался и помог команде, судья может назначить штраф.',
          rule: '6.2.1.7',
        },
        {
          label: 'В зоне tap-in',
          ...variant(id, 'correct'),
          frame: 1,
          fact: 'Игрок коснулся клюшкой борта между отметками у центральной линии.',
          result: 'Игрок вернулся в игру',
          effect:
            'Касание засчитывают. Можно сразу бороться за мяч, ждать свистка не нужно.',
          rule: '6.2.1.7',
        },
      ],
    };

  if (id === 'dab-block')
    return {
      title: 'Как поступил соперник на пути к зоне tap-in?',
      choices: [
        {
          label: 'Перекрыл путь',
          id,
          frame: 2,
          fact: 'Игрок едет к зоне tap-in после даба. Соперник специально перекрывает ему дорогу.',
          result: 'Неспортивное поведение',
          effect:
            'В игре 3 на 3 малый штраф даёт сопернику до 30 с большинства, большой — минуту, дисциплинарный — до конца матча.',
          rule: '6.2.1.6.1',
        },
        {
          label: 'Оставил проезд',
          ...variant(id, 'clear'),
          frame: 2,
          fact: 'Соперник затормозил в стороне и оставил игроку после даба свободный путь к борту.',
          result: 'Нарушения нет',
          effect:
            'Соперник не мешает проезду. Игрок после даба сможет вернуться в игру, когда коснётся клюшкой борта в зоне tap-in.',
          rule: '6.2.1.6',
        },
      ],
    };

  if (id === 'foul-in-crease')
    return {
      title: 'Где защитник удержал игрока с мячом?',
      choices: [
        {
          label: 'В зоне ворот',
          id,
          frame: 2,
          fact: 'Защитник задержал игрока с мячом в зоне ворот. Контакт безопасный, голевого момента нет.',
          result: 'Малый штраф',
          effect:
            'Атака получает мяч и до 30 секунд большинства. Если команда в большинстве забьёт, штраф закончится досрочно.',
          rule: '7.2.3',
        },
        {
          label: 'Вне зоны',
          ...variant(id, 'outside'),
          frame: 2,
          fact: 'Та же задержка вне зоны ворот в нейтральной позиции. Контакт безопасный, атака не лишилась преимущества.',
          result: 'Потеря владения',
          effect:
            'Судья отдаёт мяч пострадавшей команде. Удаления нет, обе команды сохраняют состав.',
          rule: '7.1.1',
        },
      ],
    };
}
