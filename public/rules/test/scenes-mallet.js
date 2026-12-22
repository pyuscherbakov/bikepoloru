// Details of mallet, wheel and hand contacts. The last frame also works as a still.
function malletScene(q) {
  const id = q.id;
  const opponents = [
    ['blue', 'Игрок'],
    ['coral', 'Соперник'],
  ];
  const ballLegend = ['ball', 'Мяч'];
  const withBall = [...opponents, ballLegend];
  // Some actions have a strict order within one shot (catch, then curl the fingers).
  const phase = (t, start, end) =>
    Math.max(0, Math.min(1, (t - start) / (end - start)));
  const arc = (t) => 4 * t * (1 - t);

  function ground({ stroke, dim }, y = 332) {
    stroke(
      [
        [28, y],
        [692, y],
      ],
      dim,
      3,
    );
    for (let x = 35; x < 684; x += 24)
      stroke(
        [
          [x, y + 11],
          [x + 8, y + 3],
        ],
        '#92abc680',
        2,
      );
  }

  function mallet(p, start, end, color, angle, scale = 1) {
    const { ctx, stroke, ink, rounded, line } = p;
    stroke([start, end], ink, 11 * scale);
    stroke([start, end], color, 6 * scale);
    ctx.save();
    ctx.translate(...end);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.scale(scale, scale);
    rounded(-24, -10, 48, 20, 5, color, ink, 3);
    stroke(
      [
        [-16, -5],
        [16, -5],
      ],
      line,
      2,
    );
    stroke(
      [
        [-17, -8],
        [-17, 8],
      ],
      ink,
      2,
    );
    ctx.restore();
  }

  // Solve the elbow and knees from the two fixed segments. Front and back
  // pedals are always diametrically opposed, even when the wheel is lifted.
  function joint([x, y], end, a, b, side) {
    const dx = end[0] - x,
      dy = end[1] - y,
      d = Math.max(0.001, Math.hypot(dx, dy));
    const along = (a * a - b * b + d * d) / (2 * d);
    const bend = side * Math.sqrt(Math.max(0, a * a - along * along));
    return [x + (along * dx - bend * dy) / d, y + (along * dy + bend * dx) / d];
  }

  // Local coordinates are relative to the midpoint between the wheel axles.
  function cyclist(
    p,
    x,
    y,
    color,
    {
      mirror = false,
      size = 1,
      dab = 0,
      hand,
      roll = 0,
      pitch = 0,
      gaze = 0,
    } = {},
  ) {
    const { ctx, circle, stroke, line, ink, rounded, coral } = p;
    const dark = color === coral ? '#b94935' : '#1d659f';
    const trim = color === coral ? '#ffe8d9' : '#def4ff';
    const rubber = '#09182b';
    const limb = (points, width, tint) => {
      stroke(points, rubber, width + 4);
      stroke(points, tint, width);
    };
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(mirror ? -size : size, size);
    for (const [cx, w] of [
      [-55, 37],
      [55, 36 - 155 * pitch],
    ]) {
      ctx.beginPath();
      ctx.ellipse(cx, 43, w, 4, 0, 0, 2 * Math.PI);
      ctx.fillStyle = '#07182f75';
      ctx.fill();
    }
    ctx.translate(-55, 0);
    ctx.rotate(-pitch);
    ctx.translate(55, 0);
    const spin = roll / (40 * size);
    for (const cx of [-55, 55]) {
      circle(cx, 0, 39, '#10213695', rubber, 6);
      circle(cx, 0, 36, null, line, 2.6);
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6 + spin;
        stroke(
          [
            [cx, 0],
            [cx + Math.cos(a) * 36, Math.sin(a) * 36],
          ],
          '#6b89a6',
          1.4,
        );
      }
      // A short rim reflector makes the direction of rotation legible.
      ctx.beginPath();
      ctx.arc(cx, 0, 37, spin + 0.4, spin + 0.93);
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    const hip = [-23 - 4 * dab, -73 + 8 * dab];
    const crank = 0.84 + spin * 0.52;
    const pedal = (side) => [
      -4 + side * 17 * Math.cos(crank),
      3 + side * 17 * Math.sin(crank),
    ];
    function leg(near) {
      const foot = pedal(near ? 1 : -1);
      const step = near ? dab : 0;
      const ankle = [foot[0] - 6, foot[1] - 9];
      // The supporting shoe is horizontal at ground contact, accounting for
      // the pitch of the bicycle about its rear axle.
      const toeDown = (42 + 25 * Math.sin(pitch)) / Math.cos(pitch) - 9;
      ankle[0] += (-30 - ankle[0]) * step;
      ankle[1] += (toeDown - ankle[1]) * step - 9 * arc(step);
      const knee = joint(hip, ankle, 52, 53, -1);
      limb([knee, ankle], 11, near ? line : '#7891ac');
      limb([hip, knee], 19, near ? '#47688c' : '#2a4664');
      stroke(
        [hip, [hip[0] * 0.45 + knee[0] * 0.55, hip[1] * 0.45 + knee[1] * 0.55]],
        '#233c5d',
        20,
      );
      if (near) {
        stroke(
          [
            [hip[0] + 3, hip[1] - 7],
            [knee[0] - 3, knee[1] - 8],
          ],
          color,
          3,
        );
        stroke(
          [
            [knee[0] + 1, knee[1] + 13],
            [knee[0] - 2, knee[1] + 13],
          ],
          dark,
          5,
        );
      }
      ctx.save();
      ctx.translate(...ankle);
      ctx.rotate(pitch * step);
      rounded(-6, -3, 24, 11, 4, near ? color : '#6986a4', rubber, 3);
      stroke(
        [
          [-4, 7],
          [17, 7],
        ],
        trim,
        2,
      );
      ctx.restore();
    }
    leg(false);
    // Seatstays, head tube, fork and chain. Keep the hub separate from
    // the fork so a hook behind the fork is visible even on a phone.
    stroke(
      [
        [-55, -4],
        [-4, -6],
        [-4, 12],
        [-55, 4],
        [-55, -4],
      ],
      '#90a8be',
      2,
    );
    limb(
      [
        [-55, 0],
        [-4, 3],
        [39, -54],
        [-20, -54],
        [-55, 0],
      ],
      4,
      color,
    );
    limb(
      [
        [-25, -66],
        [-4, 3],
      ],
      4,
      color,
    );
    limb(
      [
        [55, 0],
        [39, -54],
        [35, -72],
        [49, -80],
        [55, -80],
      ],
      5,
      color,
    );
    limb(
      [
        [-38, -66],
        [-12, -66],
      ],
      4,
      line,
    );
    circle(-4, 3, 10, ink, color, 3);
    stroke([pedal(-1), [-4, 3], pedal(1)], line, 4);
    for (const cx of [-55, 55]) circle(cx, 0, 5, color, rubber, 2);
    for (const k of [-1, 1]) {
      const [px, py] = pedal(k);
      rounded(px - 9, py, 18, 4, 2, ink, line, 1);
    }
    const shoulder = [12 + 6 * dab, -117 + dab * 13];
    const bar = [52, -80];
    const arm = (grip, near) => {
      const elbow = joint(shoulder, grip, 31, 31, 1);
      limb([shoulder, elbow, grip], 11, near ? color : dark);
      stroke([elbow, grip], 9, near ? trim : '#9ab3cd');
      circle(...grip, 6, ink, near ? color : trim, 2.4);
    };
    arm(bar, false);
    limb([hip, shoulder], 28, color);
    stroke(
      [
        [hip[0] - 6, hip[1] - 8],
        [shoulder[0] - 9, shoulder[1] - 4],
      ],
      trim,
      4,
    );
    stroke(
      [
        [hip[0] + 4, hip[1] - 2],
        [shoulder[0] + 2, shoulder[1] + 9],
      ],
      dark,
      5,
    );
    leg(true);
    limb([shoulder, [shoulder[0] + 7, shoulder[1] - 11]], 11, trim);
    arm(hand || bar, true);
    ctx.save();
    ctx.translate(shoulder[0] + 11, shoulder[1] - 20);
    ctx.rotate(gaze);
    circle(0, 0, 16, trim, rubber, 3);
    stroke(
      [
        [-9, -1],
        [0, 13],
        [8, 11],
      ],
      dark,
      3,
    );
    circle(-6, 0, 4, rubber);
    rounded(1, -6, 19, 10, 4, rubber, ink, 1);
    stroke(
      [
        [9, -4],
        [15, -4],
      ],
      '#92b6d2',
      2,
    );
    rounded(-19, -20, 38, 18, 8, color, rubber, 3);
    stroke(
      [
        [-3, -4],
        [22, -4],
      ],
      rubber,
      3,
    );
    for (const vx of [-12, -3, 6])
      stroke(
        [
          [vx, -10],
          [vx + 4, -13],
        ],
        dark,
        3.8,
      );
    ctx.restore();
    ctx.restore();
  }

  if (id.startsWith('high-')) {
    const redirect = id === 'high-safe';
    const distance = q.distance ?? (redirect ? 4 : 2);
    const follow = id === 'high-follow';
    return {
      legend: withBall,
      frames: follow
        ? [
            [
              'Перед ударом',
              'Мяч на покрытии. Игрок готовится к обычному удару.',
            ],
            ['Удар', 'Игрок бьёт по мячу, пока биток у покрытия.'],
            [
              'После удара',
              'Мяч уже ушёл. Только теперь клюшка поднимается выше руля соперника.',
            ],
          ]
        : redirect
          ? [
              [
                'Дистанция',
                `Мяч летит по воздуху. До ближайшего соперника ${distance} метра.`,
              ],
              [
                'Касание',
                'Игрок поднимает клюшку без замаха и касается мяча сверху.',
              ],
              ['Вниз', 'Мяч идёт вертикально вниз, прямо под клюшку.'],
            ]
          : [
              ['Дистанция', 'Мяч в воздухе. До соперника 2 метра.'],
              ['Подъём', 'Игрок поднимает клюшку выше руля соперника.'],
              [
                'Попытка',
                'Игрок тянется к летящему мячу выше руля. Клюшка не касается соперника.',
              ],
            ],
      draw(p, i) {
        const {
          ctx,
          blue,
          coral,
          ball,
          dim,
          line,
          stroke,
          arrow,
          ballAt,
          tag,
          ring,
        } = p;
        // Measure from one handlebar to the other. The 2 m and 4 m views
        // share a camera and leave the ball and the blue rider in place.
        const other = follow ? 576 : 242 + 93 * distance;
        // The follow-through starts only once the ball has left the ground-level hit.
        // For a downward deflection the head has to get above the ball first.
        const lift = follow
          ? i === 2
            ? phase(p.t, 0.22, 1)
            : 0
          : redirect
            ? p.at([0, 1, 1])
            : p.at([0, 0.66, 1]);
        const hand = [
          59 + 4 * lift - (follow ? p.at([42, 0, 0]) : 0),
          -79 - 65 * lift,
        ];
        const swing = (u) => {
          const extra = q.overSwing ? phase(u, 0.52, 1) : 0;
          return [
            303 + 25 * u + 32 * arc(u) - 109 * extra ** 2,
            317 - 208 * u - 76 * extra,
          ];
        };
        let head;
        if (follow) {
          head =
            i === 2
              ? swing(lift)
              : [p.at([249, 303, 303]), p.at([315, 317, 317])];
        } else if (redirect) {
          const reach = phase(lift, 0.62, 1);
          head = [
            281 + 31 * reach,
            218 - 143 * phase(lift, 0, 0.72) + 21 * reach,
          ];
        } else {
          head = [p.at([310, 309, 309]) + 8 * arc(lift), p.at([235, 162, 114])];
        }
        ground(p);
        const offset = follow ? 0 : -8;
        stroke(
          [
            [199 + offset, 210],
            [680, 210],
          ],
          dim,
          3,
          [8, 8],
        );
        stroke(
          [
            [657, 58],
            [657, 210],
          ],
          dim,
          2.5,
        );
        stroke(
          [
            [648, 210],
            [666, 210],
          ],
          line,
          4,
        );
        tag(586, 35, 'Уровень руля');
        ctx.save();
        ctx.translate(offset, 0);
        cyclist(p, 138, 290, blue, {
          hand,
          gaze: follow ? 0.33 - 0.47 * lift : -0.08 - 0.15 * lift,
        });
        cyclist(p, other, 290, coral, {
          mirror: true,
          gaze: follow ? 0.28 : -0.15,
        });
        const angle =
          -26 +
          (redirect ? 26 : 91) * lift +
          (q.overSwing ? 102 * phase(lift, 0.52, 1) : 0);
        mallet(p, [138 + hand[0], 290 + hand[1]], head, blue, angle, 0.85);
        p.circle(138 + hand[0], 290 + hand[1], 6, p.ink, blue, 2.4);
        if (!follow) {
          stroke(
            [
              [190, 382],
              [other - 52, 382],
            ],
            dim,
            3,
          );
          for (const x of [190, other - 52])
            stroke(
              [
                [x, 373],
                [x, 391],
              ],
              line,
              3,
            );
          tag((138 + other) / 2, 382, distance + ' м');
        }
        if (follow) {
          const bx =
            i === 2 ? 335 + 104 * phase(p.t, 0, 0.87) : p.at([334, 335, 439]);
          ballAt(bx, 318, 13);
          if (i === 1) ring(319, 316, 33);
          if (i === 2) {
            ring(319, 316, 33, ball, 1 - phase(p.t, 0, 0.21));
            if (bx > 366)
              arrow(
                [
                  [312, 318],
                  [bx - 22, 318],
                ],
                ball,
              );
            if (lift > 0.4) {
              const tip = lift - (q.overSwing ? 0.1 : 0.18);
              arrow(
                Array.from({ length: 10 }, (_, k) =>
                  swing(0.07 + (k * (tip - 0.07)) / 9),
                ),
                blue,
              );
            }
          }
        } else if (redirect) {
          const by =
            i === 2
              ? 119 + 177 * p.t * (0.48 + 0.52 * p.t)
              : 84 + 35 * lift - 16 * arc(lift);
          if (i === 2) ring(312, 111, 34, ball, 1 - phase(p.t, 0, 0.22));
          if (by > 170)
            arrow(
              [
                [312, 120],
                [312, by - 26],
              ],
              ball,
            );
          ballAt(452 - 140 * lift, by, 13);
          if (i === 1) ring(312, 111, 34);
        } else {
          // A shallow airborne path leaves a clear gap between the ball and
          // the mallet at full reach. Show the approach and the rise separately.
          const flight = p.at([0, 0.6, 1]);
          const path = (t) => [469 - 121 * t, 90 + 16 * t - 19 * arc(t)];
          const pos = path(flight);
          if (flight > 0.3) {
            const tail = Math.max(0, flight - 0.78),
              tip = flight - 0.23;
            // Keep the last segment long enough for a readable arrowhead.
            arrow(
              [path(tail), path(tail + 0.48 * (tip - tail)), path(tip)],
              ball,
            );
          }
          ballAt(...pos, 13);
          if (lift > 0.55)
            arrow(
              [
                [305, 241],
                [305, head[1] + 43],
              ],
              blue,
              [],
              5,
            );
          if (i === 2) {
            ring(331, 110, 40);
          }
        }
        ctx.restore();
      },
    };
  }

  if (['hook-legal', 'hook-away', 'neutral-foul'].includes(id)) {
    const away = id === 'hook-away';
    const neutral = id === 'neutral-foul';
    return {
      legend: neutral ? opponents : withBall,
      frames: neutral
        ? [
            [
              'В центре',
              'Игроки сближаются у центра площадки. Соперник без мяча.',
            ],
            ['Касание', 'Клюшки игроков соприкасаются.'],
            q.release
              ? ['Разошлись', 'Клюшки скользнули друг по другу и разошлись.']
              : ['Удержание', 'Клюшка соперника зажата. Голевого момента нет.'],
          ]
        : away
          ? [
              ['Сближение', 'Мяч находится рядом с обеими клюшками.'],
              ['Касание', 'Клюшки сходятся. Мяч начинает уходить.'],
              [
                'Мяч ушёл',
                q.release
                  ? 'Как только мяч укатился, игрок убрал клюшку.'
                  : 'Мяч уже вне досягаемости. Игрок всё ещё держит клюшку соперника.',
              ],
            ]
          : [
              ['Сближение', 'До мяча можно дотянуться клюшкой.'],
              ['Касание', 'Игрок ненадолго цепляет клюшку соперника.'],
              [
                'Игра в мяч',
                'Игрок сразу отпускает клюшку соперника и сам играет в мяч.',
              ],
            ],
      draw(p, i) {
        const { field, rider, blue, coral, ball, ballAt, ring, arrow } = p;
        const release = i === 2 && (q.release || (!away && !neutral));
        // Both heads stay hooked as the riders roll forward and the shafts pivot.
        const held = neutral && i === 2 && !release ? p.t : 0;
        const tug = away && i === 2 ? 11 * arc(p.t) : -13 * held;
        const approach = p.at([1, 0, 0]);
        field({ center: 360 });
        const ax = 180 - 24 * approach + 16 * held;
        const bx = 489 + 27 * approach - 5 * held;
        rider(ax, 122, 0, blue, { mallet: false, scale: 1.65 });
        rider(bx, 319, 180, coral, { mallet: false, scale: 1.65 });
        mallet(
          p,
          [bx - 44, 289],
          [324 + tug, 237 + 34 * held],
          coral,
          -52,
          1.2,
        );
        const head = release
          ? [
              p.mix(352, q.release ? 318 : 382) - 13 * arc(p.t),
              p.mix(217, 141) - 9 * arc(p.t),
            ]
          : [
              352 - 45 * approach + tug + 12 * arc(approach),
              217 - 85 * approach + 34 * held,
            ];
        // The cylindrical head only needs a small turn to reach the ball after release.
        mallet(
          p,
          [ax + 43, 152],
          head,
          blue,
          release ? p.mix(-66, -97) : -66 - 25 * approach,
          1.2,
        );
        if (!neutral) {
          const x = away ? p.at([408, 495, 612]) : 408;
          const y = away ? p.at([145, 135, 101]) : 145;
          if (x > 465)
            arrow(
              [
                [413, 145],
                [x - 28, y + 6],
              ],
              ball,
            );
          ballAt(x, y, 14);
        }
        if (release) {
          // Follow the same mallet as it moves away or reaches the ball.
          ring(p.mix(344, q.release ? 318 : 393), p.mix(230, 143), 44, ball, 1);
          if (p.t > 0.82)
            arrow(
              [
                [354, 239],
                [head[0] + (q.release ? 9 : -13), head[1] + 52],
              ],
              blue,
            );
        } else if (i) {
          ring(
            344 + tug,
            230 + 34 * held,
            44,
            ball,
            i === 2 ? 1 : phase(p.t, 0.82, 1),
          );
        }
      },
    };
  }

  if (['hook-bike', 'jam-wheel', 'unsafe-unintended'].includes(id)) {
    const fork = id === 'hook-bike';
    return {
      legend: [
        ['blue', 'Клюшка'],
        ['coral', 'Соперник'],
      ],
      frames: fork
        ? [
            [
              'Сближение',
              'Клюшка приближается к передней вилке велосипеда соперника.',
            ],
            ['Касание', 'Биток оказывается за вилкой над передней осью.'],
            [
              'Рывок',
              'Игрок тянет за вилку. Клюшка соперника в контакте не участвует.',
            ],
          ]
        : [
            [
              'Движение',
              q.planted
                ? 'Соперник едет вперёд. Впереди неподвижно стоит клюшка.'
                : 'Соперник едет вперёд. Перед колесом появляется клюшка.',
            ],
            ['Под колесом', 'Биток оказывается под передним колесом.'],
            [
              'Нога на земле',
              'После контакта с клюшкой соперник ставит ногу на покрытие.',
            ],
          ],
      draw(p, i) {
        const { coral, blue, ball, ring, arrow, stroke } = p;
        // After the hook, the fork and the mallet travel together for the short pull.
        const pull = fork ? p.at([0, -21, 0]) : 0;
        const x = p.at([175, 240, 240]) + pull;
        ground(p, 352);
        const jam = fork ? 0 : p.at([0, 1, 1]);
        const slide = q.planted ? 1 : jam;
        const head = fork
          ? [p.at([407, 293, 293]) + pull, 215]
          : [491 - 127 * slide, 296 + 41 * slide];
        // The front tire is tangent to the rounded lip of the mallet. Solve the
        // short rise around the grounded rear wheel; do not let the head drift
        // through the stationary tyre as the mallet approaches.
        let pitch = 0;
        if (!fork) {
          const lip = [head[0] - 25, head[1] - 6];
          for (let n = 0; n < 4; n++) {
            const axleX = x - 82.5 + 165 * Math.cos(pitch);
            const dx = Math.max(0, lip[0] - axleX);
            const rise =
              289 - lip[1] + Math.sqrt(Math.max(0, 70 * 70 - dx * dx));
            pitch = Math.asin(Math.max(0, rise) / 165);
          }
        }
        const dab = fork ? 0 : p.at([0, 0, 1]);
        cyclist(p, x, 289, coral, {
          size: 1.5,
          roll: x - 175,
          gaze: 0.25 + 0.16 * jam,
          dab,
          pitch,
        });
        mallet(
          p,
          q.planted ? [444, 58] : [652 + pull, 128],
          head,
          blue,
          fork ? 70 : -8 * (1 - slide),
          1.25,
        );
        if (fork) {
          // The shaft passes behind the fork. Show its near edge in front of the head.
          const forkEdge = [
            [x + 58.5, 208],
            [x + 82.5, 289],
          ];
          stroke(forkEdge, p.ink, 14);
          stroke(forkEdge, coral, 9);
        }
        if (!i || (i === 1 && p.t < 0.8)) {
          arrow(
            [
              [x + 130, 102],
              [x + 224, 102],
            ],
            coral,
          );
        }
        if (!i) return;
        const focus = i === 2 ? 1 : phase(p.t, 0.8, 1);
        if (fork) {
          ring(306 + pull, 216, 42, ball, focus);
          if (i === 2 && p.t > 0.1)
            arrow(
              [
                [387, 235],
                [387 + 152 * p.t, 235 - 39 * p.t],
              ],
              blue,
            );
        } else {
          // In the moving case, leave the short approach stroke in view
          // after contact. In the static counterpart the mallet never moves.
          if (!q.planted && jam > 0.45) {
            arrow(
              [
                [502, 285],
                [head[0] + 46, head[1] - 14],
              ],
              blue,
            );
          }
          ring(350, 321, 46, ball, focus);
          if (dab > 0.76) {
            const dx = 31 * phase(dab, 0.76, 1);
            stroke(
              [
                [203 - dx, 353],
                [203 + dx, 353],
              ],
              coral,
              6,
            );
          }
        }
      },
    };
  }

  if (id === 'carry' || id === 'pinch-time') {
    const carried = id === 'carry';
    const seconds = q.seconds ?? 3;
    return {
      legend: [['blue', 'Биток'], ballLegend],
      frames: carried
        ? [
            ['У покрытия', 'Мяч лежит в отверстии битка у самого покрытия.'],
            [
              'Подъём',
              'Игрок поднимает биток отверстием вверх. Мяч остаётся внутри.',
            ],
            [
              'В движении',
              'Игрок едет вперёд, удерживая мяч в битке, как в чашке.',
            ],
          ]
        : [
            [
              'Сближение',
              'Мяч лежит на покрытии. Игрок опускает на него биток.',
            ],
            [
              'Прижим',
              'Биток накрывает мяч отверстием и прижимает его к покрытию.',
            ],
            [
              'Время',
              `Игрок держит мяч прижатым к покрытию ${seconds} секунды.`,
            ],
          ],
      draw(p, i) {
        const { ctx, blue, ink, dim, stroke, ballAt, arrow, rounded } = p;
        const x = carried ? p.at([258, 298, 480]) : 339;
        const y = carried ? p.at([210, 128, 128]) : 307;
        ground(p, 350);
        // Longitudinal section. Show the inside wall behind the ball.
        const top = carried ? y + 24 : y - p.at([229, 152, 152]);
        const bottom = top + 112;
        ctx.beginPath();
        ctx.ellipse(x, 347, carried ? 72 : 40, 6, 0, 0, 2 * Math.PI);
        ctx.fillStyle = '#0d182c99';
        ctx.fill();
        const shaft = [
          [x - 190, top - 48],
          [x - 59, top + 56],
        ];
        stroke(shaft, ink, 19);
        stroke(shaft, blue, 12);
        rounded(x - 64, top, 128, 112, 7, '#243f59');
        for (let k = -40; k <= 40; k += 20) {
          stroke(
            [
              [x + k, top + 6],
              [x + k, bottom - 6],
            ],
            dim,
            1,
            [4, 8],
          );
        }
        ballAt(x, y, 42);
        for (const sign of [-1, 1]) {
          rounded(x + sign * 54 - 11, top - 3, 22, 118, 5, blue, ink, 3);
          stroke(
            [
              [x + sign * 54, top + 7],
              [x + sign * 54, bottom - 7],
            ],
            ink,
            2,
            [3, 8],
          );
        }
        const closedEnd = carried ? bottom - 10 : top;
        rounded(x - 66, closedEnd - 4, 132, 17, 4, blue, ink, 3);
        if (carried) {
          // The ball rests on the two lips of the socket. Keep it seated as the head lifts.
          rounded(x - 67, top - 7, 29, 16, 5, blue, ink, 3);
          rounded(x + 38, top - 7, 29, 16, 5, blue, ink, 3);
          if (i === 1 && p.t > 0.12) {
            arrow(
              [
                [400, 300],
                [400, 300 - 133 * p.t],
              ],
              blue,
            );
          } else if (i === 2) {
            const turn = phase(p.t, 0, 0.28);
            arrow(
              [
                [x + 102, 300 - 90 * turn],
                [x + 102 + 90 * turn, 167 + 43 * turn],
              ],
              blue,
            );
          }
        } else {
          rounded(x - 67, bottom - 7, 43, 16, 5, blue, ink, 3);
          rounded(x + 24, bottom - 7, 43, 16, 5, blue, ink, 3);
          arrow(
            [
              [x, top - p.at([46, 89, 89])],
              [x, top - 16],
            ],
            blue,
          );
          const held = i === 2 ? seconds * p.t : 0;
          p.circle(553, 181, 59, ink, dim, 3);
          if (held) {
            ctx.beginPath();
            ctx.arc(
              553,
              181,
              59,
              -Math.PI / 2,
              Math.PI * ((2 * held) / 3 - 0.5),
            );
            ctx.strokeStyle = blue;
            ctx.lineWidth = 6;
            ctx.stroke();
          }
          p.label(553, 181, Math.floor(held) + ' с', p.line, 36, 'center', 700);
        }
      },
    };
  }

  if (id === 'scoop-turns') {
    const turns = q.turns ?? 4;
    return {
      legend: [['blue', 'Биток'], ballLegend],
      frames: [
        ['Начало', 'Игрок ведёт мяч в отверстии битка ниже руля.'],
        ['Два поворота', 'Биток с мячом уже дважды изменил направление.'],
        [
          'Траектория',
          `Биток с мячом сменил направление ${turns} раза. Всё движение ниже руля.`,
        ],
      ],
      draw(p, i) {
        const { field, ball, ink, blue, label, circle, arrow, ballAt, stroke } =
          p;
        field({ center: 360 });
        const path = [
          [68, 236],
          [178, 111],
          [286, 268],
          [394, 111],
          [502, 268],
          [610, 118],
        ];
        // Traverse every vertex in order. Interpolating directly between the three
        // stills would cut across the zigzag and conceal the four changes of direction.
        const elapsed = p.at([0.54, 2.58, turns + 1]);
        const n = Math.ceil(elapsed) - 1;
        const u = elapsed - n;
        // Slow the head for each turn. The numbered marker appears only
        // once the outgoing segment is established; it never disappears.
        const fraction = u - (0.75 * Math.sin(u * 2 * Math.PI)) / (2 * Math.PI);
        const [a, b] = path[n],
          [endX, endY] = path[n + 1];
        const x = a + (endX - a) * fraction,
          y = b + (endY - b) * fraction;
        const length = Math.hypot(x - a, y - b);
        if (n) stroke(path.slice(0, n + 1), ball, 6);
        if (length > 49) {
          arrow(
            [
              [a, b],
              [x - (28 * (x - a)) / length, y - (28 * (y - b)) / length],
            ],
            ball,
          );
        }
        for (let k = 1; k <= n; k++) {
          if (k === n && length < 49) continue;
          const [cx, cy] = path[k];
          circle(cx, cy, 25, ball, ink, 3);
          label(cx, cy, String(k), ink, 30, 'center', 700);
        }
        const turnAngle = (n % 2 === 0 ? -1 : 1) * Math.sin(Math.PI * fraction);
        const angle = -34 + 22 * turnAngle;
        const radians = (angle * Math.PI) / 180;
        // Keep the ball seated at the open end of the bit as it turns.
        mallet(
          p,
          [x + 54 + 23 * turnAngle, y + 118],
          [x + 29 * Math.cos(radians), y + 29 * Math.sin(radians)],
          blue,
          angle,
          1.65,
        );
        ballAt(x, y, 17);
      },
    };
  }

  if (id === 'grab' || id === 'keeper-hand') {
    const keeper = id === 'keeper-hand';
    const catches = q.catches ?? !keeper;
    const down = !keeper && !catches;
    return {
      legend: [keeper ? ['coral', 'Защитник'] : ['blue', 'Игрок'], ballLegend],
      frames: [
        [
          'Полёт',
          keeper
            ? 'Мяч летит ниже плеч защитника, который находится в своей зоне ворот.'
            : 'Мяч летит прямо в руку игрока.',
        ],
        [
          'Касание',
          catches
            ? 'Игрок сжимает пальцы вокруг мяча и удерживает его.'
            : 'Игрок встречает мяч открытой ладонью.',
        ],
        catches
          ? ['Отпускает', 'Игрок разжимает пальцы и выпускает мяч.']
          : [
              'Отскок',
              down
                ? 'Мяч сразу идёт вниз под ладонь.'
                : 'Мяч отлетает в сторону. Ладонь остаётся открытой.',
            ],
      ],
      draw(p, i) {
        const {
          ctx,
          blue,
          coral,
          ball,
          line,
          ink,
          dim,
          stroke,
          arrow,
          ballAt,
          tag,
        } = p;
        const color = keeper ? coral : blue;
        const seam = keeper ? '#9b423b' : '#286191';
        const closure =
          !catches || !i
            ? 0
            : i === 1
              ? phase(p.t, 0.64, 1)
              : 1 - phase(p.t, 0, 0.35);
        const x = keeper ? 407 : 413;
        const y = 202;
        if (keeper) {
          stroke(
            [
              [44, 80],
              [678, 80],
            ],
            dim,
            3,
            [8, 8],
          );
          tag(203, 80, 'Уровень плеч');
        }
        const handStroke = (points, width, tint = color) => {
          stroke(points, ink, width + 6);
          stroke(points, tint, width);
        };
        ctx.save();
        if (keeper && !catches && i) {
          ctx.translate(675, 329);
          ctx.rotate((i === 1 ? 0.045 : -0.07) * arc(p.t));
          ctx.translate(-675, -329);
        }
        // The cuff and the palm stay behind the ball. Only the fingertips
        // pass in front of it during a catch.
        handStroke(
          [
            [760, 365],
            [560, 253],
            [500, 217],
          ],
          80,
          seam,
        );
        stroke(
          [
            [759, 340],
            [594, 248],
          ],
          color,
          18,
        );
        handStroke(
          [
            [518, 218],
            [564, 255],
          ],
          78,
        );
        handStroke(
          [
            [533, 284],
            [580, 213],
          ],
          15,
          line,
        );
        ctx.beginPath();
        ctx.moveTo(449, 141);
        ctx.bezierCurveTo(505, 135, 536, 153, 551, 215);
        ctx.bezierCurveTo(556, 248, 504, 284, 457, 271);
        ctx.lineTo(426, 241);
        ctx.lineTo(426, 153);
        ctx.closePath();
        ctx.lineWidth = 4;
        ctx.strokeStyle = ink;
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.fill();
        stroke(
          [
            [483, 161],
            [501, 165],
            [518, 180],
          ],
          '#ffffff77',
          8,
        );
        for (let k = 0; k < 4; k++) {
          const fy = y - 49 + k * 31;
          const endX = [379, 351, 358, 368][k];
          const fyEnd = fy - 11 + 10 * closure + k * 2;
          handStroke(
            [
              [457, fy],
              [407, fy - 3],
              [endX + (383 - endX) * closure, fyEnd],
            ],
            26,
          );
          stroke(
            [
              [408, fy - 10],
              [406, fy + 5],
            ],
            seam,
            3,
          );
        }
        handStroke(
          [
            [495, 233],
            [461, 265],
            [415 + 21 * closure, 254],
          ],
          33,
        );
        stroke(
          [
            [459, 255],
            [454, 271],
          ],
          seam,
          3,
        );
        ctx.restore();
        if (i === 0) {
          arrow(
            [
              [61, 190],
              [219, 190],
            ],
            ball,
          );
          ballAt(286, 190, 43);
        } else {
          // A deflection leaves the palm immediately. Only the catch has a
          // stationary phase while the fingers fold over the ball.
          const arrival = i === 1 ? phase(p.t, 0, catches ? 0.64 : 1) : 1;
          const exit = i !== 2 ? 0 : catches ? phase(p.t, 0.35, 1) : p.t;
          const bx =
            286 + (x - 286) * arrival - exit * (down ? 0 : catches ? 108 : 226);
          const by =
            190 +
            (y - 190) * arrival +
            (catches ? exit * exit * 154 : exit * 145);
          arrow(
            [
              [61, 190],
              [219 + 106 * arrival, 190],
            ],
            ball,
          );
          if (down && exit > 0.68) {
            arrow(
              [
                [x, 197],
                [x, by - 52],
              ],
              ball,
            );
          } else if (keeper && !catches && exit > 0.45) {
            arrow(
              [
                [355, 235],
                [bx + 52, by - 33],
              ],
              ball,
            );
          } else if (catches && exit > 0.77) {
            arrow(
              [
                [362, 262],
                [bx + 25, by - 54],
              ],
              ball,
            );
          }
          ballAt(bx, by, 43 + arrival - exit * (keeper ? 5 : 4));
          if (closure > 0) {
            for (let k = 0; k < 3; k++) {
              const fy = y - 31 + k * 29;
              const ex = 376 + [33, 39, 29][k] * closure;
              handStroke(
                [
                  [377, fy],
                  [ex, fy + 6 * closure],
                ],
                23 * closure,
              );
            }
            handStroke(
              [
                [459, 255],
                [459 - 18 * closure, 255 - 35 * closure],
              ],
              28 * closure,
            );
          }
        }
      },
    };
  }
}

function malletStudy(id) {
  const play = 'Игра продолжается';
  const turnover =
    'Потеря владения. Соперник получает мяч, обе команды остаются в полном составе.';
  const minor =
    'Малый штраф. Соперник получает мяч и играет 3 на 2 в течение 30 секунд или до своего первого гола.';

  switch (id) {
    case 'high-stick':
    case 'high-safe':
      return {
        title: 'Как влияет расстояние до соперника?',
        choices: [
          {
            label: '2 м · промах',
            id: 'high-stick',
            frame: 2,
            fact: 'Игрок потянулся к мячу выше руля и промахнулся. Судья счёл попытку непреднамеренно опасной.',
            result: 'Высоко поднятая клюшка',
            rule: '6.4.4.1',
            effect:
              'Малый штраф уже за попытку. Соперник получает мяч и играет 3 на 2 в течение 30 секунд или до своего гола.',
          },
          {
            label: '2 м · вниз',
            id: 'high-near',
            frame: 2,
            story: malletScene({ id: 'high-safe', distance: 2 }),
            fact: 'Мяч выше руля. Игрок без замаха направил его вниз в 2 м от соперника. Судья счёл это опасной неосторожностью.',
            result: 'Высоко поднятая клюшка',
            effect: minor,
            rule: '6.4.4.1',
          },
          {
            label: '4 м · вниз',
            id: 'high-safe',
            frame: 2,
            fact: 'Мяч выше руля. Игрок без замаха направил его вниз в 4 м от соперника.',
            result: play,
            rule: '6.4.4.1.1',
            effect:
              'На безопасном расстоянии, примерно от трёх метров, можно так направить мяч прямо под клюшку.',
          },
        ],
      };
    case 'high-follow':
      return {
        title: 'Игрок контролировал клюшку после удара?',
        choices: [
          {
            label: 'Остановил сам',
            id,
            frame: 2,
            fact: 'После удара по мячу на земле игрок плавно остановил клюшку выше руля. Судья не увидел опасности.',
            result: play,
            rule: '6.4.4.4',
            effect:
              'При обычном ударе судья оценивает, было ли движение опасным и контролировал ли его игрок.',
          },
          {
            label: 'Потерял контроль',
            id: 'follow-wild',
            frame: 2,
            story: malletScene({ id, overSwing: true }),
            fact: 'После удара по мячу на земле клюшку занесло выше руля. Судья счёл этот взмах непреднамеренно опасным.',
            result: 'Высоко поднятая клюшка',
            effect: minor,
            rule: '6.4.4.4',
          },
        ],
      };
    case 'hook-legal':
    case 'hook-away':
      return {
        title: 'Когда игрок отпустил клюшку соперника?',
        choices: [
          {
            label: 'Мяч рядом',
            id: 'hook-legal',
            frame: 2,
            fact: 'Игрок мог сразу достать мяч. Он на миг зацепил клюшку соперника, отпустил её и сам сыграл мяч.',
            result: play,
            rule: '6.4.6.2.1',
            effect:
              'Короткий зацеп разрешён, чтобы самому забрать мяч, до которого уже можно дотянуться.',
          },
          {
            label: 'Мяч ушёл, отпустил',
            id: 'hook-release',
            frame: 2,
            story: malletScene({ id: 'hook-away', release: true }),
            fact: 'Игрок потянулся за близким мячом. Как только мяч укатился, игрок отпустил клюшку соперника.',
            result: play,
            rule: '6.4.6.2.1.2',
            effect:
              'Зацеп закончился вовремя. Соперник снова может свободно двигать клюшкой.',
          },
          {
            label: 'Мяч ушёл, держит',
            id: 'hook-away',
            frame: 2,
            fact: 'До мяча уже не достать, а игрок всё держит клюшку соперника. Опасности и заметного преимущества нет.',
            result: 'Нарушение при зацепе',
            effect: turnover,
            rule: '6.4.6.2.1.2',
          },
        ],
      };
    case 'neutral-foul':
      return {
        title: 'Что произошло с клюшками вдали от мяча?',
        choices: [
          {
            label: 'Задели случайно',
            id: 'hook-glance',
            frame: 2,
            story: malletScene({ id, release: true }),
            fact: 'У центра площадки клюшки случайно задели друг друга и сразу разошлись. Мяч далеко.',
            result: play,
            rule: '6.1.3.3.2.1',
            effect:
              'За случайное касание клюшек судья не назначает штраф. Оба продолжают игру.',
          },
          {
            label: 'Игрок удержал',
            id,
            frame: 2,
            fact: 'У центра игрок удержал клюшку соперника без мяча. Опасности не было, явного преимущества соперник не потерял.',
            result: 'Помеха клюшкой',
            effect: turnover,
            rule: '6.1.3.3.1',
          },
        ],
      };
    case 'hook-bike':
    case 'jam-wheel':
    case 'unsafe-unintended': {
      const penalty = id === 'unsafe-unintended';
      const active = {
        label: penalty ? 'Первый раз' : 'Подставил',
        id: penalty ? id : 'jam-wheel',
        frame: 2,
        story: malletScene({ id: 'jam-wheel', showPath: true }),
        fact: 'Соперник опёрся ногой о землю. Судья счёл подстановку непреднамеренно опасной. Это первый фол игрока.',
        result: 'Подстановка клюшки',
        effect: minor,
        rule: penalty ? '7.2.2' : '6.4.5.1',
      };
      if (penalty) {
        return {
          title: 'Игрок уже получал малый штраф за подстановку?',
          choices: [
            active,
            {
              label: 'После малого',
              id: 'jam-again',
              frame: 2,
              story: malletScene({ id: 'jam-wheel', showPath: true }),
              fact: 'Соперник снова опёрся ногой о землю. В этом матче игрок уже получал малый штраф за подстановку клюшки.',
              result: 'Большой штраф',
              rule: '7.3.1',
              effect:
                'Соперник получает мяч и играет 3 на 2 всю минуту. Гол команды в большинстве этот срок не сокращает.',
            },
          ],
        };
      }
      const planted = {
        label: 'Упёр в землю',
        id: 'jam-planted',
        frame: 2,
        story: malletScene({ id: 'jam-wheel', planted: true }),
        fact: 'Игрок стоял, прочно уперев клюшку в землю. Соперник сам случайно наехал на неё и поставил ногу на землю.',
        result: 'Нет подстановки',
        rule: '6.4.5.1.1',
        effect:
          'Стоявшему игроку штрафа нет. Чтобы вернуться в игру, сопернику нужно коснуться клюшкой борта в зоне tap-in.',
      };
      if (id === 'hook-bike') {
        return {
          title: 'Что игрок сделал клюшкой у переднего колеса?',
          choices: [
            {
              label: 'Зацепил вилку',
              id,
              frame: 2,
              fact: 'Игрок зацепил клюшкой вилку велосипеда и потянул. Судья признал это непреднамеренно опасным.',
              result: 'Зацеп велосипеда',
              effect: minor,
              rule: '6.4.6.1',
            },
            active,
            planted,
          ],
        };
      }
      return {
        title: 'Как клюшка оказалась под колесом?',
        choices: [planted, active],
      };
    }
    case 'carry':
    case 'pinch-time': {
      const two = {
        label: id === 'carry' ? 'Прижал к земле' : '2 секунды',
        id: 'pinch-two',
        frame: 2,
        story: malletScene({ id: 'pinch-time', seconds: 2 }),
        fact: 'В центре площадки игрок прижал мяч отверстием битка к покрытию ровно на две секунды.',
        result: play,
        rule: '4.4.1',
        effect:
          'Такой прижим разрешён до двух секунд включительно. Дальше мяч нужно отпустить.',
      };
      if (id === 'carry') {
        return {
          title: 'Как игрок удерживает мяч ниже руля?',
          choices: [
            two,
            {
              label: 'Везёт как в чашке',
              id,
              frame: 2,
              fact: 'В центре игрок везёт мяч в битке отверстием вверх. Мяч держится под своим весом. Явного преимущества нет.',
              result: 'Перенос мяча',
              effect: turnover,
              rule: '4.6.2',
            },
          ],
        };
      }
      return {
        title: 'Как долго мяч прижат к покрытию?',
        choices: [
          two,
          {
            label: '3 секунды',
            id,
            frame: 2,
            fact: 'В центре площадки игрок прижал мяч отверстием битка к покрытию на три секунды. Явного преимущества нет.',
            result: 'Прижим дольше двух секунд',
            effect: turnover,
            rule: '4.4.1',
          },
        ],
      };
    }
    case 'scoop-turns':
      return {
        title: 'Сколько раз биток с мячом сменил направление?',
        choices: [
          {
            label: '3 раза',
            id: 'scoop-three',
            frame: 2,
            story: malletScene({ id, turns: 3 }),
            fact: 'Игрок ведёт мяч в отверстии битка за счёт движения клюшки. Он трижды сменил направление ниже руля.',
            result: play,
            rule: '4.5.3',
            effect:
              'Три смены направления разрешены. Чтобы продолжить без нарушения, нужно выпустить мяч до четвёртой.',
          },
          {
            label: '4 раза',
            id,
            frame: 2,
            fact: 'У центра игрок в четвёртый раз сменил направление, ведя мяч в битке ниже руля. Явного преимущества нет.',
            result: 'Лишняя смена направления',
            effect: turnover,
            rule: '4.5.3',
          },
        ],
      };
    case 'grab':
      return {
        title: 'Что сделал игрок рукой в центре площадки?',
        choices: [
          {
            label: 'Сразу вниз',
            id: 'hand-down',
            frame: 2,
            story: malletScene({ id, catches: false }),
            fact: 'Игрок остановил летящий мяч открытой ладонью и сразу направил его вниз, прямо под ладонь.',
            result: play,
            rule: '4.7.2.1',
            effect:
              'Штрафа нет. Мяч сразу пошёл к покрытию под точкой касания, пальцы остались разжаты.',
          },
          {
            label: 'Сжал пальцы',
            id,
            frame: 1,
            fact: 'Игрок поймал мяч, ненадолго зажал его в руке и отпустил. Заметного преимущества не получил.',
            result: 'Захват мяча рукой',
            effect: turnover,
            rule: '4.7.2',
          },
        ],
      };
    case 'keeper-hand':
      return {
        title: 'Как защитник в своей зоне ворот спас от гола?',
        choices: [
          {
            label: 'Отбил в сторону',
            id,
            frame: 2,
            fact: 'Мяч летел в ворота ниже плеч защитника. Тот отбил его в сторону открытой ладонью.',
            result: play,
            rule: '4.8.2.1',
            effect:
              'В своей зоне ворот защитник может так изменить направление летящего мяча, если не хватает его.',
          },
          {
            label: 'Поймал',
            id: 'keeper-catch',
            frame: 1,
            story: malletScene({ id, catches: true }),
            fact: 'Мяч летел в ворота ниже плеч защитника. Тот поймал его и лишил соперника явного голевого момента.',
            result: 'Захват мяча рукой',
            effect: minor,
            rule: '7.2.1',
          },
        ],
      };
  }
}
