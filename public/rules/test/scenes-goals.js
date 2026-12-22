// The frames show what was seen. Any decision about a goal belongs to the quiz.
function goalScene(q) {
  const legend = q.legend;

  // The head of the trail stays behind the moving ball.
  function trail(p, start, end, gap = 22, color = p.ball, inset = 0) {
    const dx = end[0] - start[0],
      dy = end[1] - start[1];
    const length = Math.hypot(dx, dy);
    if (length <= gap + inset + 6) return;
    const tail = [
      start[0] + (inset * dx) / length,
      start[1] + (inset * dy) / length,
    ];
    p.arrow(
      [tail, [end[0] - (gap * dx) / length, end[1] - (gap * dy) / length]],
      color,
    );
  }

  // A fixed inset uses the same coordinates as the play. A thin lead line
  // ends on the rim of the contact area, never on the ball or on a player.
  function detail(p, [x, y], [cx, cy], r, zoom, render) {
    const { ctx, circle, stroke, ink, line, dim } = p;
    const dx = cx - x,
      dy = cy - y,
      d = Math.hypot(dx, dy);
    const radius = r / zoom;
    const lead = [
      [x + (dx * radius) / d, y + (dy * radius) / d],
      [cx - (dx * r) / d, cy - (dy * r) / d],
    ];
    stroke(lead, ink, 5);
    stroke(lead, dim, 2.5);
    circle(x, y, radius, null, line + '88', 2);
    circle(cx, cy + 3, r + 5, '#06132760');
    const wash = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    wash.addColorStop(0, '#294861');
    wash.addColorStop(1, '#0b1c2f');
    circle(cx, cy, r, wash);
    ctx.save();
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-x, -y);
    render();
    ctx.restore();
    circle(cx, cy, r, null, ink, 7);
    circle(cx, cy, r, null, line, 3.5);
  }

  // The lens follows the incoming ball, then holds the exact point of
  // contact while the main view shows where the ball went next.
  function rebound(p, i, start, hit, end, surface, focus, inset) {
    const position = [
      p.at([start[0], hit[0], end[0]]),
      p.at([start[1], hit[1], end[1]]),
    ];
    const radius = 37;
    detail(p, focus, inset, 88, 88 / radius, () => {
      surface();
      p.ballAt(...(i < 2 ? position : hit), 15);
    });
    surface();
    if (i > 0) {
      trail(p, start, i === 1 ? position : hit, radius + 5, p.ball, 23);
      p.ring(...focus, radius, p.ball, i === 2 ? 1 : (p.t - 0.72) / 0.28);
    }
    if (i === 2) {
      const direction = Math.atan2(end[1] - hit[1], end[0] - hit[0]);
      const exit = [
        hit[0] + (radius + 7) * Math.cos(direction),
        hit[1] + (radius + 7) * Math.sin(direction),
      ];
      trail(p, exit, position, end[0] > 600 ? 42 : 23);
    }
    p.ballAt(...position, 15);
  }

  // Horizontal head = strike with the end. Rotate by 90° for a push with the long side.
  function mallet(p, start, x, y, angle, color, size = 1, face = '') {
    const { ctx, stroke, rounded, line, ink } = p;
    stroke([start, [x, y]], ink, 8 * size);
    stroke([start, [x, y]], line, 4 * size);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    const tint = ctx.createLinearGradient(0, -9, 0, 9);
    tint.addColorStop(0, line);
    tint.addColorStop(0.24, color);
    tint.addColorStop(0.67, color);
    tint.addColorStop(1, color === p.coral ? '#be5037' : '#2074ac');
    rounded(-19, -9, 38, 18, 3, tint, ink, 2);
    for (const k of [14, -14])
      stroke(
        [
          [k, -7],
          [k, 7],
        ],
        ink,
        1.6,
      );
    if (face) {
      const edge =
        face === 'side'
          ? [
              [-15, -9],
              [15, -9],
            ]
          : [
              [19, -6],
              [19, 6],
            ];
      stroke(edge, ink, 3.8);
      stroke(edge, p.ball, 2);
    }
    ctx.restore();
  }

  // The wrist follows through just after impact, preserving the shaft length.
  function striker(p, i, x, y, towardX, towardY) {
    const a = Math.atan2(towardY - y, towardX - x);
    const hx = x - Math.cos(a) * 38;
    const hy = y - Math.sin(a) * 38;
    const drive = i === 0 ? 0 : i === 1 ? 1 - (1 - p.t) ** 3 : 1;
    const hand = [hx - 44 + 17 * drive, hy - 49];
    const turn = -0.28 * drive;
    const dx = Math.cos(turn),
      dy = Math.sin(turn);
    p.rider(hand[0] - 33, hand[1] - 23, 0, p.blue, {
      mallet: false,
      scale: 1.27,
    });
    mallet(
      p,
      hand,
      hand[0] + 44 * dx - 49 * dy,
      hand[1] + 44 * dy + 49 * dx,
      a + turn,
      p.blue,
      1.2,
      'end',
    );
  }

  if (q.id === 'goal-line') {
    const across = q.variant === 'across';
    return {
      legend: [
        ['blue', 'Биток'],
        ['ball', 'Мяч'],
      ],
      frames: [
        ['Удар', 'Игрок бьёт по мячу торцом битка в сторону ворот.'],
        ['У линии', 'Мяч приближается к белой полосе между штангами.'],
        [
          'Край мяча',
          across
            ? 'Между краем мяча и белой полосой уже виден просвет.'
            : 'Центр мяча за линией, край ещё над ней. Пунктир показывает, где под мячом проходит дальний край полосы.',
        ],
      ],
      draw(p, i) {
        const { ctx, blue, line, stroke, circle, rounded, ballAt, ink } = p;
        const x = p.at([251, 360, across ? 539 : 475]);
        const lineX = 448,
          y = 220,
          r = 51;
        ctx.save();
        rounded(lineX, 70, 217, 300, 10, '#0c2036ed', '#bdd4ee', 5);
        ctx.clip();
        for (let dx = -300; dx < 530; dx += 35) {
          for (const s of [1, -1])
            stroke(
              [
                [lineX + dx, 70],
                [lineX + dx + 300 * s, 370],
              ],
              '#b3cde64a',
              2.5,
            );
        }
        ctx.restore();
        stroke(
          [
            [lineX, 70],
            [lineX, 370],
          ],
          line,
          14,
        );
        for (const post of [70, 370]) {
          circle(lineX, post, 15, line, ink, 3);
          circle(lineX, post, 8, '#a2b9cd');
        }
        const move = i === 0 ? 0 : i === 1 ? 1 - (1 - p.t) ** 2 : 1;
        const swing = -0.19 * move;
        mallet(
          p,
          [45, -12],
          45 + 79 * Math.cos(swing) - 232 * Math.sin(swing),
          -12 + 79 * Math.sin(swing) + 232 * Math.cos(swing),
          swing,
          blue,
          4,
          'end',
        );
        trail(p, [257, 220], [Math.min(x, 475), 220], 76);
        ballAt(x, y, r);
        // Trace the back edge of the painted strip where the ball hides it.
        const edge = lineX + 7;
        if (Math.abs(edge - x) < r) {
          const half = Math.sqrt(r * r - (edge - x) ** 2);
          stroke(
            [
              [edge, y - half],
              [edge, y + half],
            ],
            ink,
            4,
            [6, 8],
          );
        }
      },
    };
  }

  if (q.id === 'shuffle-goal' || q.id === 'own-shuffle') {
    const own = q.id === 'own-shuffle';
    const target = own ? 'свои' : 'чужие';
    return {
      legend,
      frames: [
        ['Касание', 'К мячу прикасается длинная сторона битка.'],
        [
          'Толчок',
          (own ? 'Защитник' : 'Нападающий') +
            ' направляет мяч в ' +
            target +
            ' ворота.',
        ],
        [
          'У ворот',
          'Мяч без других касаний целиком пересёк линию и попал в ' +
            target +
            ' ворота.',
        ],
      ],
      draw(p, i) {
        const { field, rider, ballAt, blue, coral } = p;
        const color = own ? coral : blue;
        field({ center: -1, goal: true });
        const start = 285;
        const x = p.at([start, 436, 615]);
        // The cycling player keeps the ball against the side of the mallet for
        // the first part of the push. The ball then rolls ahead on its own.
        // A smooth release prevents the rider from stopping abruptly while
        // the ball continues along the same line.
        const delta = x - start;
        const release = Math.max(0, Math.min(1, (delta - 56) / 62));
        const push =
          Math.min(56, delta) + 62 * (release - (release * release) / 2);
        const size = 1.65;
        const head = start - 9 * size - 15;
        const showHead = (move) =>
          mallet(
            p,
            [head - 57 + move, 159],
            head + move,
            220,
            Math.PI / 2,
            color,
            size,
            'side',
          );
        rider(head - 91 + push, 135, 0, color, { mallet: false, scale: 1.32 });
        showHead(push);
        if (x > start + push + 22)
          trail(p, [start + push + 22, 220], [x, 220], 43);
        ballAt(x, 220, 15);
        // Keep the side used to touch the ball in view after it rolls away.
        const point = [start - 15 + push, 220];
        detail(p, point, [151, 301], 86, 2.45, () => {
          showHead(push);
          ballAt(start + push, 220, 15);
        });
      },
    };
  }

  if (q.id === 'awarded-minor' || q.id === 'awarded-major') {
    const hold = q.id === 'awarded-minor';
    const guarded = q.variant === 'guarded';
    return {
      legend,
      possiblePath: true,
      frames: [
        [
          'Выход',
          guarded
            ? 'Вратарь закрывает створ перед нападающим с мячом.'
            : 'Нападающий с мячом едет к пустым воротам.',
        ],
        [
          'Сближение',
          hold
            ? 'Защитник догоняет нападающего и тянется к нему рукой.'
            : 'Защитник направляет переднее колесо в велосипед нападающего.',
        ],
        [
          'Контакт',
          hold
            ? 'Защитник задержал игрока рукой. Пунктир показывает, куда мог пойти мяч.'
            : 'Защитник въехал в велосипед нападающего. Пунктир показывает возможный путь мяча.',
        ],
      ],
      draw(p, i) {
        const { field, rider, ring, arrow, ballAt, blue, coral, ball } = p;
        const x = p.at([191, 251, 324]);
        field({ center: -200, goal: true });
        const scale = 1.23;
        rider(x, 232, 0, blue, { flip: true, scale });
        ballAt(x + 98, 173, 15);
        arrow(
          [[x + 125, 176], guarded ? [521, 200] : [616, 212]],
          ball,
          [12, 11],
        );
        if (guarded) rider(558, 207, 90, coral, { scale: 1.12, mallet: false });
        const dx = x - (hold ? p.at([81, 49, 15]) : p.at([105, 102, 102]));
        const dy = hold ? p.at([363, 346, 319]) : p.at([352, 338, 306]);
        const arm = hold ? p.at([0, 0.7, 1]) : 0;
        const angle = hold ? 0 : p.at([-6, -15, -54]);
        rider(dx, dy, angle, coral, { arm, flip: hold, mallet: false, scale });
        const radians = (angle * Math.PI) / 180;
        const cx = dx + scale * (hold ? 26 - 14 * arm : 64 * Math.cos(radians));
        const cy =
          dy + scale * (hold ? -18 - 35 * arm : 64 * Math.sin(radians));
        if (i === 2) ring(cx, cy, 34, coral);
        arrow(
          [
            [40, 232],
            [x - 94, 232],
          ],
          blue,
        );
      },
    };
  }

  if (q.id === 'throw-goal') {
    const aside = q.variant === 'aside';
    const contact = q.variant === 'contact';
    return {
      legend,
      possiblePath: true,
      frames: [
        [
          'Перед ударом',
          'Атакующий готовится ударить по мячу прямо перед воротами.',
        ],
        ['Бросок', 'Защитник бросает перчатку во время игры.'],
        [
          'Перчатка',
          aside
            ? 'Перчатка упала в стороне и никому не помешала.'
            : contact
              ? 'Перчатка задела нападающего.'
              : 'Перчатка перед воротами помешала ударить. Она никого не задела.',
        ],
      ],
      draw(p, i) {
        const {
          field,
          rider,
          arrow,
          ring,
          ballAt,
          blue,
          coral,
          ball,
          ctx,
          rounded,
          ink,
          stroke,
        } = p;
        field({ center: 74, goal: true });
        const ax = p.at([212, 247, 264]);
        rider(ax, 174, 0, blue);
        ballAt(ax + 88, 222, 15);
        // Lead into the throw with the forearm. The glove follows the
        // hand until release, and its shadow returns to it at landing.
        const phase = p.at([0, 0.53, 1]);
        const reach = Math.min(1, phase / 0.14);
        const arm = 0.28 + 0.72 * reach;
        const flight = (phase - 0.14 * reach) / 0.86;
        const lift = Math.sin(Math.PI * flight);
        rider(361, 83, 0, coral, { arm, mallet: false });
        arrow(
          [
            [ax + 110, 222],
            [613, 222],
          ],
          ball,
          [12, 11],
        );
        const x = 387 - 14 * arm + (contact ? -88 : 110) * flight;
        const y = 101 + 35 * arm + (aside ? -40 : contact ? 3 : 84) * flight;
        const height = 14 * lift;
        trail(p, [373, 136], [x, y], 32, coral);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(
          x + height * 0.45,
          y + height + 6,
          22,
          14,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = '#06122173';
        ctx.fill();
        ctx.translate(x, y - height * 0.35);
        ctx.rotate(-0.27 + 1.13 * flight);
        ctx.scale(1.33 + lift * 0.18, 1.33 + lift * 0.18);
        rounded(-11, 6, 22, 14, 3, coral, ink);
        stroke(
          [
            [-8, 14],
            [8, 14],
          ],
          '#ffdfcf',
          2,
        );
        rounded(-12, -9, 25, 21, 6, coral, ink);
        rounded(-19, -6, 13, 14, 6, coral, ink);
        for (let k = 0; k < 4; k++) {
          const top = [-17, -21, -19, -16][k];
          rounded(-12 + k * 6, top, 7, -top - 4, 3, coral, ink, 1.6);
        }
        stroke(
          [
            [-9, -1],
            [9, -1],
          ],
          '#ffdfcf',
          2.5,
        );
        ctx.restore();
        if (i === 2) ring(x, y, 40, coral);
      },
    };
  }

  if (q.id === 'fallen-mallet') {
    const wide = q.variant === 'wide';
    return {
      legend,
      possiblePath: true,
      frames: [
        ['Удар', 'Игрок бьёт по мячу торцом битка.'],
        [
          'Касание',
          wide
            ? 'Мяч попал в лежащую клюшку. Без неё он прошёл бы мимо ворот.'
            : 'На пути мяча лежит клюшка. Без неё мяч целиком пересёк бы линию.',
        ],
        [
          'Отскок',
          'Мяч отлетел вверх по схеме. Пунктир показывает, куда мяч попал бы без клюшки.',
        ],
      ],
      draw(p, i) {
        const { field, arrow, coral, ball } = p;
        field({ center: -200, goal: true });
        const start = wide ? [278, 153] : [228, 220];
        const hit = [406, 220],
          angle = -0.57;
        const slope = (hit[1] - start[1]) / (hit[0] - start[0]);
        const reflected = 2 * angle - Math.atan(slope);
        const end = [hit[0] - 148 / Math.tan(reflected), 72];
        striker(p, i, ...start, ...hit);
        const onSurface = (depth) => [
          hit[0] - Math.sin(angle) * depth,
          hit[1] + Math.cos(angle) * depth,
        ];
        const surface = () =>
          mallet(p, [493, 355], ...onSurface(15 + 9 * 1.5), angle, coral, 1.5);
        arrow(
          [
            [459, 220 + 53 * slope],
            [618, 220 + 212 * slope],
          ],
          ball,
          [12, 11],
        );
        rebound(p, i, start, hit, end, surface, onSurface(10), [290, 325]);
      },
    };
  }

  if (q.id === 'ricochet' || q.id === 'out-wheel') {
    const out = q.id === 'out-wheel';
    const direct = q.variant === 'direct';
    const side = q.variant === 'attack' || q.variant === 'defence';
    return {
      legend,
      frames: [
        [
          'Удар',
          out
            ? 'Игрок А бьёт по мячу.'
            : 'Нападающий бьёт по мячу торцом битка.',
        ],
        [
          direct ? 'Полёт' : 'Касание',
          direct
            ? 'Мяч пролетает мимо игрока Б.'
            : side
              ? 'Мяч касается длинной стороны битка.'
              : out
                ? 'Мяч касается колеса игрока Б.'
                : 'На пути мяча оказывается колесо защитника.',
        ],
        [
          direct ? 'За бортом' : 'Отскок',
          direct
            ? 'Мяч вылетел за борт без других касаний.'
            : side
              ? 'После отскока весь мяч пересёк линию ворот.'
              : out
                ? 'От колеса игрока Б мяч отскочил за борт площадки.'
                : 'Мяч отскочил от колеса и целиком пересёк линию ворот.',
        ],
      ],
      draw(p, i) {
        const { ctx, field, rider, coral } = p;
        const start = out ? [232, 280] : [240, 304];
        const hit = out ? [414, 250] : [430, 166];
        const end = out ? [565, 55] : [616, 220];
        if (out) {
          ctx.save();
          ctx.translate(0, 85);
          field({ center: -200 });
          ctx.restore();
        } else {
          field({ center: -200, goal: true });
        }

        // The surface bisects the incoming and reflected rays. Position the
        // tyre or the long face of the mallet tangent to the ball at impact.
        const angle =
          (Math.atan2(hit[1] - start[1], hit[0] - start[0]) +
            Math.atan2(end[1] - hit[1], end[0] - hit[0])) /
          2;
        const ux = Math.cos(angle),
          uy = Math.sin(angle);
        const normal = out ? 1 : -1;
        const onSurface = (depth) => [
          hit[0] - uy * depth * normal,
          hit[1] + ux * depth * normal,
        ];
        const focus = onSurface(11);
        const surface = () => {
          if (side) {
            const color = q.variant === 'attack' ? p.blue : coral;
            const [mx, my] = onSurface(15 + 9 * 1.4);
            rider(mx - 92, my - 54, 0, color, { mallet: false, scale: 1.22 });
            mallet(p, [mx - 60, my - 32], mx, my, angle, color, 1.4);
          } else {
            const [tx, ty] = onSurface(15 + 7 * 1.22);
            rider(tx - 60 * ux, ty - 60 * uy, (angle * 180) / Math.PI, coral, {
              mallet: false,
              scale: 1.22,
            });
          }
        };
        if (direct) {
          detail(p, focus, [578, 304], 88, 88 / 37, surface);
          surface();
          striker(p, i, ...start, ...end);
          const x = p.at([232, 398.5, 565]);
          const y = p.at([280, 167.5, 55]);
          trail(p, start, [x, y], 28, p.ball, 23);
          p.ballAt(x, y, 15);
          return;
        }
        striker(p, i, ...start, ...hit);
        rebound(
          p,
          i,
          start,
          hit,
          end,
          surface,
          focus,
          out ? [578, 304] : [159, 130],
        );
      },
    };
  }
}

// A comparison reuses the camera, team colours and frame of the original play.
// Only the counterfactuals need a story of their own.
function goalStudy(id) {
  function variation(
    source,
    variant,
    label,
    fact,
    result,
    effect,
    rule,
    legend,
  ) {
    return {
      id: source + '-' + variant,
      label,
      frame: 2,
      fact,
      result,
      effect,
      rule,
      story: goalScene({ id: source, variant, legend }),
    };
  }
  const teams = [
    ['blue', 'Атака'],
    ['coral', 'Защита'],
    ['ball', 'Мяч'],
  ];

  if (id === 'goal-line') {
    return {
      title: 'Какая часть мяча должна пересечь линию?',
      choices: [
        {
          id,
          label: 'На линии',
          frame: 2,
          fact: 'После удара торцом центр мяча уже за линией, но край мяча ещё над ней.',
          result: 'Гола пока нет',
          effect:
            'Игра продолжается. Положение центра мяча само по себе ничего не решает.',
          rule: '5.6.1.1',
        },
        variation(
          id,
          'across',
          'Целиком за линией',
          'После того же удара весь мяч прошёл за дальний край белой полосы между штангами.',
          'Гол',
          'Атака получает очко. Команда, которая пропустила гол, начинает с мячом.',
          '5.6.1.1',
        ),
      ],
    };
  }

  if (id === 'shuffle-goal' || id === 'own-shuffle') {
    return {
      title: 'Боком битка в свои или в чужие ворота?',
      choices: [
        {
          id: 'shuffle-goal',
          label: 'В чужие',
          frame: 2,
          fact: 'Игрок толкнул мяч длинной стороной битка. Весь мяч пересёк линию чужих ворот.',
          result: 'Гола нет',
          effect:
            'Толчок боком битка не считается ударом. Мяч получает защита, удаления нет.',
          rule: '5.6.2.1',
        },
        {
          id: 'own-shuffle',
          label: 'В свои',
          frame: 2,
          fact: 'Игрок толкнул мяч длинной стороной битка. Весь мяч пересёк линию своих ворот.',
          result: 'Автогол',
          effect:
            'При автоголе способ касания не важен. Очко получает соперник. Штрафа нет.',
          rule: '5.6.3.1',
        },
      ],
    };
  }

  if (id === 'awarded-minor' || id === 'awarded-major') {
    return {
      title: 'Когда судья присудит гол и оставит штраф?',
      choices: [
        {
          id: 'awarded-minor',
          label: 'Задержал рукой',
          frame: 2,
          fact: 'Защитник задержал игрока рукой и сорвал почти верный гол в пустые ворота. За это полагался малый штраф.',
          result: 'Гол без удаления',
          effect:
            'Судья присуждает гол и снимает малый штраф. Защита начинает с мячом в полном составе.',
          rule: '7.5.1.1',
        },
        {
          id: 'awarded-major',
          label: 'Опасно въехал',
          frame: 2,
          fact: 'Защитник сорвал почти верный гол в пустые ворота опасным наездом. За наезд полагался большой штраф.',
          result: 'Гол и большой штраф',
          effect:
            'Защита начинает с мячом и с этого момента играет минуту в меньшинстве. Гол не сокращает срок.',
          rule: '7.5.1.2',
        },
        variation(
          'awarded-minor',
          'guarded',
          'Вратарь на месте',
          'Защитник задержал игрока рукой и сорвал явный голевой момент. Вратарь стоял в створе и мог отбить мяч.',
          'Малый штраф без гола',
          'Атака получает мяч и играет в большинстве 30 секунд или до своего первого гола.',
          '7.2.1',
          teams,
        ),
      ],
    };
  }

  if (id === 'throw-goal') {
    return {
      title: 'Куда попала брошенная перчатка?',
      choices: [
        variation(
          id,
          'aside',
          'В сторону',
          'Защитник бросил перчатку в сторону. Она никого не задела и не повлияла на игру.',
          'Малый штраф',
          'Соперник получает мяч и играет в большинстве 30 секунд или до своего первого гола.',
          '6.4.7.1',
          teams,
        ),
        {
          id,
          label: 'Перед воротами',
          frame: 2,
          fact: 'Защитник бросил перчатку перед своими воротами и помешал сопернику ударить. Перчатка никого не задела.',
          result: 'Гол и большой штраф',
          effect:
            'Атака получает очко. Защита играет в меньшинстве целую минуту, даже если пропустит ещё гол.',
          rule: '6.4.7.1.1',
        },
        variation(
          id,
          'contact',
          'В соперника',
          'В матче 3 на 3 брошенная перчатка задела соперника. Никто не упал.',
          'Дисциплинарный штраф',
          'Даже без падения игрока удаляют до конца матча. Соперник получает мяч и до конца играет в большинстве.',
          '6.4.7.2',
          teams,
        ),
      ],
    };
  }

  if (id === 'ricochet') {
    return {
      title: 'От чего мяч отскочил в ворота после удара торцом?',
      choices: [
        {
          id,
          label: 'Колесо защитника',
          frame: 2,
          fact: 'Мяч отскочил от колеса защитника и целиком пересёк линию ворот.',
          result: 'Гол',
          effect:
            'Рикошет от колеса разрешён. Атака получает очко, удаления нет.',
          rule: '5.6.1.1.1',
        },
        variation(
          id,
          'defence',
          'Биток защитника',
          'Мяч отскочил от длинной стороны битка защитника и целиком пересёк линию ворот.',
          'Гол',
          'Отскок от битка защитника не отменяет гол. Атака получает очко.',
          '5.6.1.1.1',
          teams,
        ),
        variation(
          id,
          'attack',
          'Биток партнёра',
          'Мяч отскочил от длинной стороны битка партнёра по атаке и целиком пересёк линию ворот.',
          'Гола нет',
          'Отскок от длинной стороны битка атакующего игрока отменяет гол. Мяч получает защита.',
          '5.6.1.1.1',
          [
            ['blue', 'Игроки атаки'],
            ['ball', 'Мяч'],
          ],
        ),
      ],
    };
  }

  if (id === 'fallen-mallet') {
    return {
      title: 'Куда пошёл бы мяч без лежащей клюшки?',
      choices: [
        {
          id,
          label: 'В створ',
          frame: 2,
          fact: 'Без лежащей клюшки весь мяч после удара прошёл бы за линию между штангами.',
          result: 'Присуждённый гол',
          effect:
            'Атака получает очко. Судья отдельно решает, как наказать игрока за потерю клюшки.',
          rule: '7.5.2',
        },
        variation(
          id,
          'wide',
          'Мимо створа',
          'Без лежащей клюшки мяч после удара прошёл бы за пределами створа.',
          'Гола нет',
          'Клюшка изменила путь мяча, поэтому судья фиксирует её потерю. Штраф зависит от последствий.',
          '6.4.8.2.1',
          [
            ['blue', 'Атака'],
            ['coral', 'Лежащая клюшка'],
            ['ball', 'Мяч'],
          ],
        ),
      ],
    };
  }

  if (id === 'out-wheel') {
    return {
      title: 'Кто последним коснулся мяча перед вылетом за борт?',
      choices: [
        {
          id,
          label: 'От колеса Б',
          frame: 2,
          fact: 'Игрок А ударил по мячу. Перед вылетом за борт мяч задел колесо игрока Б.',
          result: 'Мяч команде А',
          effect:
            'Судья останавливает игру. Даже случайное касание колеса считается касанием команды Б. Удаления нет.',
          rule: '5.7.1.1.1',
        },
        variation(
          id,
          'direct',
          'Сразу от А',
          'Игрок А ударил по мячу. Мяч вылетел за борт, не задев игрока Б и его велосипед.',
          'Мяч команде Б',
          'Судья останавливает игру. Последним мяча коснулся игрок А, поэтому его команда теряет владение.',
          '5.7.1.1.1',
          [
            ['blue', 'Команда А'],
            ['coral', 'Команда Б'],
            ['ball', 'Мяч'],
          ],
        ),
      ],
    };
  }
}
