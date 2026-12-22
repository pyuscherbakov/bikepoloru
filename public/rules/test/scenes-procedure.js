// Side view. The shoe leaves the pedal, meets the ball and follows through.
function kickDetail(p, i, color, ballX = 423, t = p.t) {
  const { ctx, ink, line, dim, stroke, circle, rounded, arrow, ring, ballAt } =
    p;
  const mix = (from, to) => from + (to - from) * t;
  // This close-up also occurs inside other sequences, so use its local stage.
  const reach = i === 1 ? t : i === 2 ? 1 : 0;
  const follow = i === 2 ? t : 0;
  const lift = 4 * reach * (1 - reach);
  const tx = 339 + 61 * reach + 55 * follow;
  const ty = 320 + 43 * reach - 33 * lift - 62 * follow;
  const angle = 0.08 * reach - 0.26 * follow - 0.08 * lift;
  const crank = Math.atan2(59, 54) + 0.92 * reach;
  const pedal = [227 + 80 * Math.cos(crank), 284 + 80 * Math.sin(crank)];
  stroke(
    [
      [0, 390],
      [720, 390],
    ],
    dim,
    4,
  );
  stroke(
    [
      [0, 400],
      [720, 400],
    ],
    '#b2cfe632',
    3,
  );
  // Only the rear part of the bicycle and the near pedal are in the crop.
  circle(17, 255, 128, null, ink, 15);
  circle(17, 255, 120, null, dim, 4);
  for (let a = 0; a < Math.PI; a += Math.PI / 14) {
    const dx = Math.cos(a) * 119,
      dy = Math.sin(a) * 119;
    stroke(
      [
        [17 - dx, 255 - dy],
        [17 + dx, 255 + dy],
      ],
      '#9cb4d252',
      2,
    );
  }
  const frame = [
    [17, 255],
    [145, 98],
    [227, 284],
    [17, 255],
  ];
  for (const [tint, width] of [
    [ink, 20],
    [color, 12],
  ]) {
    stroke(frame, tint, width);
    stroke(
      [
        [145, 98],
        [92, -15],
      ],
      tint,
      width,
    );
    stroke(
      [
        [227, 284],
        [516, -12],
      ],
      tint,
      width + 4,
    );
    stroke(
      [
        [145, 98],
        [467, 38],
      ],
      tint,
      width,
    );
  }
  stroke(
    [
      [20, 237],
      [227, 247],
    ],
    dim,
    3,
  );
  stroke(
    [
      [15, 273],
      [227, 321],
    ],
    dim,
    3,
  );
  circle(17, 255, 18, ink, dim, 4);
  circle(227, 284, 37, ink, dim, 6);
  circle(227, 284, 23, null, dim, 3);
  // As the toes come off, the free pedal swings back and clears the heel.
  stroke([[227, 284], pedal], ink, 21);
  stroke([[227, 284], pedal], line, 9);
  circle(227, 284, 8, ink, line, 3);
  rounded(pedal[0] - 33, pedal[1] - 7, 66, 14, 4, ink, line, 3);
  circle(...pedal, 4, dim);
  const ankle = [
    tx - 80 * Math.cos(angle) + 35 * Math.sin(angle),
    ty - 80 * Math.sin(angle) - 35 * Math.cos(angle),
  ];
  // Bend at the knee while keeping both leg lengths constant.
  const hip = [140, -85];
  const dx = ankle[0] - hip[0],
    dy = ankle[1] - hip[1],
    length = Math.hypot(dx, dy);
  const along = (236 ** 2 + length ** 2 - 226 ** 2) / (2 * length);
  const out = Math.sqrt(Math.max(0, 236 ** 2 - along ** 2));
  const knee = [
    hip[0] + (along * dx + out * dy) / length,
    hip[1] + (along * dy - out * dx) / length,
  ];
  stroke([hip, knee, ankle], ink, 64);
  stroke([hip, knee, ankle], color, 53);
  stroke([hip, knee], ink, 75);
  stroke([hip, knee], '#3f617d', 64);
  stroke([hip, knee], color, 10);
  // A soft knee pad lies over the bend, with its stripe facing forwards.
  rounded(knee[0] - 19, knee[1] - 26, 48, 53, 18, ink, color, 4);
  stroke(
    [
      [knee[0] + 15, knee[1] - 12],
      [knee[0] + 18, knee[1]],
      [knee[0] + 15, knee[1] + 12],
    ],
    color,
    6,
  );
  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(angle);
  stroke(
    [
      [-81, -61],
      [-81, -26],
    ],
    line,
    40,
  );
  stroke(
    [
      [-99, -61],
      [-63, -61],
    ],
    color,
    7,
  );
  rounded(-111, -38, 63, 49, 13, ink, line, 3);
  rounded(-83, -23, 84, 36, 16, color, ink, 4);
  rounded(-112, 5, 113, 11, 5, line, ink, 3);
  for (const x of [-65, -51, -37])
    stroke(
      [
        [x, -23],
        [x - 6, -8],
      ],
      ink,
      5,
    );
  ctx.restore();
  if (i === 1) ring(401, 364, 35, p.ball, (t - 0.78) / 0.22);
  if (i === 2) {
    ring(401, 364, 35, p.ball, 1 - t * 5);
    const x = mix(423, 621),
      y = mix(365, 288) - 48 * t * (1 - t);
    const path = (u) => [423 + 198 * u, 365 - 77 * u - 48 * u * (1 - u)];
    if (t > 0.25) {
      const end = t - 0.15;
      arrow([
        path(0.1),
        path(0.1 + (end - 0.1) * 0.33),
        path(0.1 + (end - 0.1) * 0.67),
        path(end),
      ]);
    }
    ballAt(x, y, 22);
  } else {
    ballAt(ballX, 365, 22);
  }
}

function procedureScene(q) {
  const id = q.id;
  const frames = {
    'stop-in-possession': [
      ['Владение', 'Игрок А ведёт мяч клюшкой.'],
      [
        'Касание',
        'Тот же игрок А убирает ногу с педали и касается мяча носком.',
      ],
      [
        'Удар ногой',
        'Мяч отлетел от ноги игрока А. До удара мяч был у его команды.',
      ],
    ],
    'loose-foul': [
      ['Свободный мяч', 'Обе команды едут к мячу. Пока им никто не владеет.'],
      ['Удар ногой', 'Игрок Б пинает свободный мяч.'],
      ['Мяч у А', 'После удара ногой игрока Б мяч первой подбирает команда А.'],
    ],
    'delayed-regain': [
      ['Толчок', 'Игрок Б толкает соперника вытянутой рукой.'],
      ['Атака А', 'Судья отложил малый штраф Б. Команда А продолжает атаку.'],
      [
        'Перехват',
        'Мяч переходит к команде Б, у которой отложенный малый штраф.',
      ],
    ],
    'delayed-goal': [
      [
        'Толчок',
        'Игрок Б толкает соперника вытянутой рукой и срывает передачу.',
      ],
      ['Атака А', 'Судья отложил малый штраф Б. Команда А продолжает атаку.'],
      ['Гол', 'А забила до свистка. Б ещё не начала отбывать малый штраф.'],
    ],
    'delayed-major-goal': [
      ['Наезд', 'Игрок Б колесом въезжает в велосипед соперника.'],
      ['Атака А', 'Судья отложил большой штраф Б. Команда А продолжает атаку.'],
      ['Гол', 'А забила до свистка. Б ещё не начала отбывать большой штраф.'],
    ],
    'delayed-repeat': [
      ['Удар ногой', 'Игрок Б пинает мяч ногой. Мяч остаётся у команды А.'],
      ['Атака А', 'Судья отложил малый штраф Б. Команда А продолжает атаку.'],
      [
        'Блокировка',
        'Другой игрок Б преграждает путь игроку А без мяча. Его партнёр продолжает вести мяч.',
      ],
    ],
    'minor-goal': [
      ['Удар ногой', 'Игрок Б пинает мяч ногой.'],
      ['Отсчёт', 'Игрок Б начал отбывать малый штраф. А играет в большинстве.'],
      ['Гол', 'Через 10 секунд после начала малого штрафа Б команда А забила.'],
    ],
    'major-goal': [
      ['Наезд', 'Игрок Б опасно въезжает в велосипед соперника.'],
      [
        'Отсчёт',
        'Игрок Б начал отбывать большой штраф. А играет в большинстве.',
      ],
      [
        'Гол',
        'А забила, когда на таймере большого штрафа Б оставалось 40 секунд.',
      ],
    ],
    'timer-stop': [
      ['До свистка', 'На таймере малого штрафа осталось 12 секунд.'],
      ['Аут', 'Мяч вылетает за борт. Судья даёт свисток.'],
      [
        'Пауза',
        'Перед свистком оставалось 12 секунд штрафа. Сама пауза заняла 20 секунд.',
      ],
    ],
    'penalty-return': [
      [
        'Конец штрафа',
        'Штраф закончился. Игрок ждёт у двери на своей половине площадки.',
      ],
      [
        'Сигнал',
        'Ассистент даёт сигнал. Игрок въезжает на свою половину через дверь.',
      ],
      ['К мячу', 'Игрок едет прямо к мячу. Клюшкой борта он не касался.'],
    ],
    'simultaneous-minors': [
      ['Игра 3 на 3', 'Два соперника едут рядом.'],
      [
        'Сближение',
        'Игроки сближаются и одновременно вытягивают руки навстречу друг другу.',
      ],
      [
        'Два толчка',
        'Оба игрока толкают друг друга вытянутыми руками в один момент.',
      ],
    ],
    'extra-minor': [
      ['У мяча', 'Игрок команды Б подъезжает к мячу.'],
      ['Удар ногой', 'Он снимает ногу с педали и пинает мяч.'],
      ['После удара', 'Мяч отлетает от ноги игрока Б.'],
    ],
  }[id];

  const legends = {
    'stop-in-possession': [
      ['blue', 'Команда А'],
      ['ball', 'Мяч'],
    ],
    'timer-stop': [['ball', 'Мяч']],
    'penalty-return': [
      ['blue', 'Игрок'],
      ['ball', 'Мяч'],
    ],
    'simultaneous-minors': [
      ['blue', 'Одна команда'],
      ['coral', 'Соперник'],
    ],
    'extra-minor': [
      ['coral', 'Игрок Б'],
      ['ball', 'Мяч'],
    ],
  };
  return {
    legend: legends[id] ?? [
      ['blue', 'Команда А'],
      ['coral', 'Команда Б'],
      ['ball', 'Мяч'],
    ],
    frames,
    possiblePath: id === 'penalty-return',
    // The close-up ends with a cut to the attack. Announce the change of
    // play when that view appears. The goal still requires crossing the line.
    captionAt:
      id.startsWith('delayed-') || id === 'minor-goal' || id === 'major-goal'
        ? { 1: 0 }
        : undefined,
    draw(p, i) {
      const {
        ctx,
        blue,
        coral,
        ink,
        line,
        dim,
        field,
        rider,
        ring,
        ballAt,
        stroke,
        arrow,
        circle,
        rounded,
        label,
        t,
        mix,
        at,
      } = p;

      // The clock always says what the number measures, especially during stoppages.
      function clock(x, y, title, value, color = line) {
        rounded(x - 126, y - 53, 252, 106, 15, '#0b1c2f', color + '70', 2);
        label(x, y - 28, title, color, 28);
        label(x, y + 15, value, line, 51, 'center', 700);
      }

      function time(seconds) {
        return seconds === 60
          ? '01:00'
          : '00:' + String(seconds).padStart(2, '0');
      }

      // Same footprint in every comparison: a stopped clock has two bars,
      // an active one loses a circular sector as game time elapses.
      function penaltyClock(major, elapsed = null) {
        const waiting = elapsed === null;
        const full = major ? 60 : 30;
        const left = full - (elapsed ?? 0);
        const ratio = left / full;
        const x = 81,
          y = 99,
          r = 30;
        rounded(28, 48, 348, 102, 17, '#0b1c2f', coral + '88', 2);
        label(251, 77, major ? 'Большой штраф' : 'Малый штраф', coral, 27);
        label(
          251,
          119,
          waiting ? 'Отложен' : time(left),
          line,
          waiting ? 36 : 47,
          'center',
          700,
        );
        stroke(
          [
            [128, 69],
            [128, 129],
          ],
          '#48607a',
          2,
        );
        circle(x, y, r, ink, '#4d6581', 6);
        if (waiting) {
          for (const a of [-8, 8])
            stroke(
              [
                [x + a, y - 12],
                [x + a, y + 12],
              ],
              line,
              7,
            );
        } else {
          const start = -Math.PI / 2;
          const end = start + Math.PI * 2 * ratio;
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, r, start, end);
          ctx.lineWidth = 6;
          ctx.strokeStyle = line;
          ctx.stroke();
          ctx.restore();
          stroke(
            [
              [x, y],
              [x + 19 * Math.cos(end), y + 19 * Math.sin(end)],
            ],
            coral,
            5,
          );
          circle(x, y, 4, coral);
        }
      }

      function pickup(x, y, team, offset, progress) {
        ballAt(x, y, 15);
        ring(x + offset, y, 39, team, (progress - 0.85) / 0.15);
      }

      function contact(byBike) {
        field({ center: 122 });
        rider(351, 274, 0, blue, { scale: 1.65 });
        ballAt(481, 353, 17);
        if (byBike) {
          arrow(
            [
              [188, 94],
              [188, 194],
            ],
            coral,
          );
          rider(275, 160, 90, coral, { mallet: false, scale: 1.55 });
          ring(275, 262, 40);
        } else {
          rider(351, 153, 0, coral, { arm: true, scale: 1.65 });
          arrow(
            [
              [276, 207],
              [276, 261],
            ],
            coral,
          );
          ring(371, 242, 40);
        }
      }

      // Allow enough space for the next shot or interception without reversing a bike.
      const attackX =
        id === 'delayed-regain' ? 151 : id === 'delayed-repeat' ? 265 : 215;
      const attackY =
        id === 'delayed-regain' || id === 'delayed-repeat' ? 203 : 232;
      function attack() {
        const x = mix(Math.max(100, attackX - 80), attackX);
        rider(x, attackY, 0, blue, { scale: 1.25 });
        ballAt(x + 100, attackY + 60, 15);
        if (id === 'delayed-regain')
          rider(508, 321, 180, coral, { scale: 1.2 });
        if (id === 'delayed-repeat') {
          rider(92, 267, 0, blue, { mallet: false, scale: 0.9 });
          rider(313, 345, -90, coral, { mallet: false, scale: 0.83 });
        }
      }

      // The wrist draws the mallet back and then drives its end through the ball.
      // Anchor the flight to the exact position at contact.
      const hit = 0.4;
      const flight = Math.max(0, (t - hit) / (1 - hit));
      const shaft = Math.hypot(31, 30);
      const strike = Math.PI / 5;
      const headX = attackX + 55 * hit + (25 + shaft * Math.cos(strike)) * 1.25;
      const headY = attackY + (18 + shaft * Math.sin(strike)) * 1.25;
      const aim = Math.atan2(220 - headY, 615 - headX);
      const launchX = headX + 30 * Math.cos(aim);
      const launchY = headY + 30 * Math.sin(aim);
      const across = flight >= (586 + 15 - launchX) / (615 - launchX);
      function scored() {
        const x = attackX + 55 * t;
        const baseAngle = Math.atan2(30, 31);
        const windup = Math.PI * 0.41;
        const swing =
          t < 0.2
            ? baseAngle +
              (windup - baseAngle) * Math.sin(((t / 0.2) * Math.PI) / 2)
            : t < hit
              ? windup +
                (strike - windup) *
                  (1 - Math.cos((((t - 0.2) / 0.2) * Math.PI) / 2))
              : strike - 0.32 * (1 - Math.exp(-flight * 18));
        const hand = [x + 25 * 1.25, attackY + 18 * 1.25];
        const tip = [
          hand[0] + shaft * 1.25 * Math.cos(swing),
          hand[1] + shaft * 1.25 * Math.sin(swing),
        ];
        rider(x, attackY, 0, blue, { scale: 1.25, mallet: false });
        stroke([hand, tip], '#0a1525', 10);
        stroke([hand, tip], '#fff4d8', 5);
        ctx.save();
        ctx.translate(...tip);
        ctx.rotate(aim * Math.min(1, t / hit));
        rounded(-15, -7.5, 30, 15, 5, blue, '#0a1525', 3);
        stroke(
          [
            [6, -5],
            [6, 5],
          ],
          '#2182cb',
          3,
        );
        ctx.restore();
        const path = (f) => [
          launchX + f * (615 - launchX),
          launchY + f * (220 - launchY),
        ];
        const h = Math.min(1, t / hit);
        const [bx, by] =
          t < hit
            ? [
                attackX + 100 + h * (launchX - attackX - 100),
                attackY + 60 + h * (launchY - attackY - 60),
              ]
            : path(flight);
        const start = (tip[0] + 34 - launchX) / (615 - launchX);
        if (flight > start + 0.12) arrow([path(start), path(flight - 0.11)]);
        ballAt(bx, by, 15);
      }

      if (id === 'stop-in-possession') {
        if (i > 0) {
          kickDetail(p, i, blue);
        } else {
          field({ center: 139 });
          rider(292, 203, 0, blue, { scale: 1.4 });
          ballAt(402, 270, 15);
          arrow(
            [
              [422, 202],
              [565, 202],
            ],
            blue,
          );
        }
        return;
      }

      if (id === 'loose-foul') {
        if (i === 1) {
          kickDetail(p, i, coral);
          return;
        }
        field({ center: 350 });
        if (i === 0) {
          rider(145, 159, 0, coral, { scale: 1.27 });
          rider(565, 281, 180, blue, { scale: 1.27 });
          ballAt(355, 220, 15);
          arrow(
            [
              [243, 163],
              [307, 186],
            ],
            coral,
          );
          arrow(
            [
              [465, 277],
              [401, 254],
            ],
            blue,
          );
        } else {
          if (q.regain) {
            rider(274, 160, 0, coral, { scale: 1.25 });
            pickup(374, 220, coral, -14, 1);
            rider(552, 280, 180, blue, { scale: 1.25 });
            return;
          }
          const x = mix(191, 387);
          rider(mix(145, 166), 160, 0, coral, { mallet: false, scale: 1.25 });
          if (t > 0.35)
            arrow([
              [203, 220],
              [x - 26, 220],
            ]);
          rider(mix(565, 487), 280, 180, blue, { scale: 1.25 });
          pickup(x, 220, blue, 14, t);
        }
        return;
      }

      if (id === 'timer-stop') {
        const x = at([252, 587, 587]),
          y = at([310, 229, 229]);
        rounded(-15, 32, 386, 376, 14, '#7896c313', '#92abc65e');
        rounded(353, 32, 14, 376, 5, ink, dim, 3);
        if (q.live) {
          clock(176, 121, 'Оставалось', '00:12', coral);
          clock(545, 121, 'В игре', '00:20');
          rider(179, 280, 0, blue, { scale: 1.12 });
          ballAt(269, 334, 16);
          arrow(
            [
              [285, 280],
              [326, 280],
            ],
            blue,
          );
          return;
        }
        clock(176, 121, 'До паузы', '00:12', coral);
        clock(545, 121, 'Пауза', time(i === 2 ? Math.floor(20 * t) : 0));
        if (x > 323)
          arrow([
            [252, 310],
            [x - 32, y + 8],
          ]);
        ballAt(x, y, 16);
        return;
      }

      if (id === 'penalty-return') {
        // The break between the two solid board segments is the entry door.
        rounded(-14, 130, 695, 273, 15, '#7896c313', '#92abc65e');
        for (const [x, w] of [
          [-12, 174],
          [295, 388],
        ])
          rounded(x, 124, w, 12, 4, ink, dim, 3);
        stroke(
          [
            [526, 135],
            [526, 403],
          ],
          '#92abc69c',
        );
        label(209, 353, 'Своя половина', blue);
        // Roll through the doorway before turning. Align the wheels with the tangent.
        if (i === 2) {
          const x = 225 + 113 * t * t;
          const y = 152 + 112 * t - 15 * t * t;
          const angle = Math.atan2(112 - 30 * t, 226 * t);
          if (t > 0.9)
            arrow(
              [
                [225, 75],
                [225, 174],
                [276, 219],
              ],
              blue,
            );
          rider(x, y, (angle * 180) / Math.PI, blue, { scale: 0.96 });
          if (t > 0.25) {
            const sx = x + 80 * Math.cos(angle),
              sy = y + 80 * Math.sin(angle);
            const length = Math.min(1, (t - 0.25) / 0.55);
            arrow(
              [
                [sx, sy],
                [sx + (513 - sx) * length, sy + (307 - sy) * length],
              ],
              blue,
              [12, 11],
            );
          }
        } else {
          rider(225, at([65, 152, 249]), 90, blue, {
            scale: at([0.88, 0.96, 0.96]),
          });
        }
        ballAt(548, 318, 15);
        return;
      }

      if (id === 'simultaneous-minors') {
        field({ center: -120 });
        const x = at([218, 287, 351]);
        const gap = at([111, 84, 49]);
        const heading = at([18, 18, 0]);
        const a = 220 - gap,
          b = 220 + gap;
        const arm = at([0, 1, 1]);
        rider(x, a, heading, blue, {
          arm: q.onePush ? 0 : arm,
          mallet: false,
          scale: 1.35,
        });
        rider(x + 20, b, -heading, coral, {
          arm,
          flip: true,
          mallet: false,
          scale: 1.35,
        });
        const tail = at([80, 80, 0]);
        arrow(
          [
            [x - 105 - tail, a - 34 - tail * 0.33],
            [x - 105, a - 34],
          ],
          blue,
        );
        arrow(
          [
            [x - 85 - tail, b + 34 + tail * 0.33],
            [x - 85, b + 34],
          ],
          coral,
        );
        if (i === 2) {
          ring(377, 220, 50);
          if (t > 0.3) {
            if (!q.onePush)
              arrow(
                [
                  [x - 114, 171],
                  [x - 114, 171 + 98 * t],
                ],
                blue,
              );
            arrow(
              [
                [x + 134, 271],
                [x + 134, 271 - 98 * t],
              ],
              coral,
            );
          }
        }
        return;
      }

      if (id === 'extra-minor') {
        if (i === 0) {
          field({ center: 450 });
          rider(313, 213, 0, coral, { scale: 1.6 });
          ballAt(470, 289, 16);
        } else {
          kickDetail(p, i, coral);
        }
        return;
      }

      const major = id === 'major-goal' || id === 'delayed-major-goal';
      const inProgress = id === 'major-goal' || id === 'minor-goal';
      if (i === 0) {
        if (id === 'minor-goal' || id === 'delayed-repeat') {
          kickDetail(p, 1, coral);
        } else {
          contact(major);
        }
        return;
      }
      field({ center: 101, goal: true });
      if (inProgress) {
        // Keep a single countdown through the shot instead of switching clock modes.
        const elapsed =
          i === 1 ? 0 : Math.floor((across ? 1 : t) * (major ? 20 : 10));
        penaltyClock(major, elapsed);
        if (i === 1) attack();
        else scored();
        return;
      }

      penaltyClock(major);
      if (i === 1) {
        attack();
      } else if (id === 'delayed-regain') {
        const x = mix(attackX + 100, 397);
        rider(mix(attackX, 187), attackY, 0, blue, { scale: 1.25 });
        if (x > 328)
          arrow([
            [291, attackY + 60],
            [x - 30, attackY + 60],
          ]);
        rider(mix(508, 494), 321, 180, coral, { scale: 1.2 });
        pickup(x, attackY + 60, coral, 14, t);
      } else if (id === 'delayed-repeat') {
        const x = mix(92, 175);
        rider(x, 267, 0, blue, { mallet: false, scale: 0.9 });
        if (t > 0.25)
          arrow(
            [
              [x + 68, 267],
              [278, 267],
            ],
            blue,
          );
        rider(313, mix(345, 270), -90, coral, { mallet: false, scale: 0.83 });
        rider(mix(attackX, 425), mix(attackY, 189), 0, blue, {
          scale: mix(1.25, 1),
        });
        ballAt(mix(attackX + 100, 507), mix(attackY + 60, 237), 15);
      } else {
        scored();
      }
    },
  };
}

// These comparisons need the state just BEFORE the kick. A close-up of
// the shoe alone cannot show who had possession or who was on the court.
function beforeKick({ opponent = false, lineup = false, full = false } = {}) {
  return {
    legend: [
      ['blue', 'Команда А'],
      ['coral', 'Команда Б'],
      ['ball', 'Мяч'],
    ],
    draw({ field, rider, ring, ballAt, blue, coral, arrow }) {
      field();
      if (lineup) {
        rider(135, 105, 0, blue, { scale: 1.08 });
        rider(228, 218, 0, blue, { scale: 1.08 });
        rider(135, 335, 0, blue, { scale: 1.08 });
        rider(574, 112, 180, coral, { scale: 1.08 });
        rider(454, 256, 180, coral, { scale: 1.08 });
        if (full) rider(574, 363, 180, coral, { scale: 1.08 });
        ballAt(364, 204, 14);
        ring(454, 256, 85, coral);
      } else {
        const x = opponent ? 392 : 328;
        rider(210, 149, 0, blue, { scale: 1.48 });
        rider(510, 291, 180, coral, { scale: 1.48 });
        ballAt(x, 220, 16);
        ring(x + (opponent ? 15 : -15), 220, 44);
        if (opponent)
          arrow(
            [
              [392, 290],
              [261, 290],
            ],
            coral,
          );
        else
          arrow(
            [
              [328, 150],
              [459, 150],
            ],
            blue,
          );
      }
    },
  };
}

// A timeline distinguishes a call that is still delayed from a running penalty.
function procedureStudy(id) {
  if (
    ['delayed-goal', 'delayed-major-goal', 'minor-goal', 'major-goal'].includes(
      id,
    )
  ) {
    const before = ['Нарушение Б', 'А продолжает', 'Гол А'];
    return {
      title: 'Как гол влияет на штраф?',
      axes: [
        { title: 'Какой штраф у Б?', labels: ['Малый', 'Большой'] },
        {
          title: 'Когда забила команда А?',
          labels: ['До свистка', 'В большинстве'],
        },
      ],
      choices: [
        {
          id: 'delayed-goal',
          label: 'Малый отложен',
          frame: 2,
          events: before,
          fact: 'А забила, пока судья давал доиграть атаку. Игрок Б ещё на площадке.',
          result: 'Малый штраф отменяется',
          effect: 'А сохраняет мяч после гола. Игра возобновляется 3 на 3.',
          rule: '8.3.4.1',
        },
        {
          id: 'minor-goal',
          label: 'Малый идёт',
          frame: 2,
          events: ['Начало штрафа', '10 с игры', 'Гол А'],
          fact: 'А уже играет 3 на 2. В момент гола на таймере ещё 20 секунд.',
          result: 'Малый штраф заканчивается',
          effect:
            'Игрок Б возвращается по сигналу ассистента. Снова играют 3 на 3.',
          rule: '7.2.6.1',
        },
        {
          id: 'delayed-major-goal',
          label: 'Большой отложен',
          frame: 2,
          events: before,
          fact: 'А забила до остановки за опасный наезд. Отсчёт штрафа ещё не начался.',
          result: 'Впереди минута большинства',
          effect:
            'А сохраняет мяч и начинает 3 на 2. Большой штраф за опасный наезд действует всю минуту.',
          rule: '8.3.4.2',
        },
        {
          id: 'major-goal',
          label: 'Большой идёт',
          frame: 2,
          events: ['Начало штрафа', '20 с игры', 'Гол А'],
          fact: 'За опасный наезд игрок Б уже отбыл 20 секунд из минуты.',
          result: 'Остаётся 40 секунд',
          effect:
            'Гол не сокращает этот большой штраф. После возобновления А продолжит играть 3 на 2.',
          rule: '7.3.3.1',
        },
      ],
    };
  }
  if (id === 'stop-in-possession') {
    return {
      title: 'Кто владел мячом до удара ногой?',
      choices: [
        {
          id,
          label: 'Сам нарушитель',
          frame: 1,
          story: beforeKick(),
          events: ['А ведёт', 'Удар ногой А', 'Свисток'],
          fact: 'Игрок А пнул мяч, который вёл сам. Нарушила команда с мячом.',
          result: 'Сразу остановить игру',
          effect:
            'За удар ногой А получает малый штраф. Б начинает с мячом 3 на 2 на 30 секунд или до своего гола.',
          rule: '8.2.1',
        },
        {
          id: 'stop-opponent',
          label: 'Соперник',
          frame: 1,
          story: beforeKick({ opponent: true }),
          events: ['Б ведёт', 'Удар ногой А', 'Б с мячом'],
          fact: 'Игрок А пнул мяч соперника. Б сохранила мяч, судья дал закончить атаку.',
          result: 'Отложить малый штраф',
          effect:
            'Пока Б продолжает атаку, составы равны. Штрафные 30 секунд ещё не идут.',
          rule: '8.3.1',
        },
      ],
    };
  }
  if (id === 'loose-foul') {
    return {
      title: 'Кто первым подобрал свободный мяч?',
      choices: [
        {
          id,
          label: 'Команда А',
          frame: 2,
          events: ['Мяч свободен', 'Удар ногой Б', 'Подбор А'],
          fact: 'Пнул игрок Б, а мяч достался пострадавшей команде А.',
          result: 'Малый штраф отложен',
          effect:
            'А продолжает атаку. Если Б перехватит мяч, судья свистнет и назначит 30 секунд большинства для А.',
          rule: '8.2.2.1',
        },
        {
          id: 'loose-regain',
          label: 'Команда Б',
          frame: 2,
          story: procedureScene({ id, regain: true }),
          events: ['Мяч свободен', 'Удар ногой Б', 'Подбор Б'],
          fact: 'Б нарушила правило и первой взяла мяч под контроль.',
          result: 'Свисток при подборе',
          effect:
            'У Б малый штраф. А получает мяч и играет 3 на 2 до 30 секунд или до своего гола.',
          rule: '8.2.2',
        },
      ],
    };
  }
  if (id === 'delayed-regain') {
    return {
      title: 'Что произошло до свистка?',
      choices: [
        {
          id: 'delayed-attack',
          label: 'А ведёт мяч',
          frame: 1,
          story: procedureScene({ id }),
          fact: 'Судья отложил малый штраф Б за толчок. А продолжает атаку.',
          result: 'Игра продолжается',
          effect: 'Пока составы равны. Время штрафа ещё не отсчитывают.',
          rule: '8.3.1.1',
        },
        {
          id,
          label: 'Б перехватила',
          frame: 2,
          fact: 'Команда с отложенным штрафом завладела мячом.',
          result: 'Сразу свисток',
          effect:
            'А получает мяч. Теперь у неё большинство на 30 секунд или до своего гола.',
          rule: '8.3.1.2',
        },
        {
          id: 'delayed-goal',
          label: 'А забила',
          frame: 2,
          fact: 'А завершила атаку голом до остановки за толчок.',
          result: 'Малый штраф отменяется',
          effect: 'А сохраняет мяч после гола. Команды играют 3 на 3.',
          rule: '8.3.4.1',
        },
      ],
    };
  }
  if (id === 'delayed-repeat') {
    return {
      title: 'Сколько раз Б нарушила до свистка?',
      choices: [
        {
          id: 'delayed-single',
          label: 'Один раз',
          frame: 1,
          story: procedureScene({ id }),
          events: ['Удар ногой Б', 'А с мячом', 'Аут'],
          fact: 'После удара ногой А продолжила атаку. Затем мяч вышел за борт.',
          result: 'Один малый штраф',
          effect:
            'С мячом начинает А. Большинство длится до 30 секунд или до гола А.',
          rule: '7.2.6',
        },
        {
          id,
          label: 'Дважды',
          frame: 2,
          events: ['Удар ногой Б', 'Блокировка Б', 'А с мячом'],
          fact: 'Пока малый штраф Б был отложен, другой игрок Б помешал сопернику без мяча. А сохранила мяч.',
          result: 'Один большой штраф',
          effect:
            'А доигрывает атаку. После остановки на минуту уходит тот, кто совершил более тяжёлое нарушение.',
          rule: '8.3.5',
        },
      ],
    };
  }
  if (id === 'timer-stop') {
    const live = procedureScene({ id, live: true });
    live.legend = [
      ['blue', 'Атака'],
      ['ball', 'Мяч'],
    ];
    return {
      title: 'На что ушли 20 секунд?',
      choices: [
        {
          id,
          label: 'На паузу',
          frame: 2,
          fact: 'Оставалось 12 секунд. Мяч за бортом, игра остановлена.',
          result: 'Остаётся 12 секунд',
          effect:
            'Таймер штрафа стоит всю паузу. Отсчёт продолжится с возобновлением игры.',
          rule: '8.5.4',
        },
        {
          id: 'timer-live',
          label: 'На игру',
          frame: 2,
          story: live,
          fact: 'Оставалось 12 секунд. Игра шла ещё 20 секунд без остановок и голов.',
          result: 'Штраф уже закончился',
          effect:
            'Через 12 секунд игрового времени игрок мог вернуться по сигналу ассистента.',
          rule: '8.5.3',
        },
      ],
    };
  }
  if (id === 'penalty-return') {
    return {
      title: 'Когда нужно коснуться борта клюшкой?',
      choices: [
        {
          id,
          label: 'После штрафа',
          frame: 2,
          fact: 'Игрок дождался сигнала ассистента и въехал через дверь на своей половине.',
          result: 'Можно сразу играть',
          effect:
            'Игрок активен с пересечения линии входа. Касаться борта не нужно.',
          rule: '8.5.3.2',
        },
        {
          id: 'dab-tap-place',
          label: 'После даба',
          frame: 1,
          fact: 'Игрок касался ногой земли. Он стукнул клюшкой по борту рядом с воротами.',
          result: 'Игрок ещё вне игры',
          effect:
            'Нужно коснуться клюшкой борта в зоне tap-in у центра площадки. До этого вмешиваться в игру нельзя.',
          rule: '6.2.1.7',
        },
      ],
    };
  }
  if (id === 'simultaneous-minors') {
    return {
      title: 'Кто толкнул соперника?',
      choices: [
        {
          id: 'single-minor',
          label: 'Один игрок',
          frame: 2,
          story: procedureScene({ id, onePush: true }),
          fact: 'Толкал только игрок в оранжевом. Судья оценил толчок на малый штраф.',
          result: 'Большинство 3 на 2',
          effect:
            'Синие получают мяч и играют в большинстве до 30 секунд или до своего гола.',
          rule: '7.2.6',
        },
        {
          id,
          label: 'Оба одновременно',
          frame: 2,
          fact: 'Оба соперника толкнули друг друга в один момент. Каждый толчок тянет на малый штраф.',
          result: 'По малому штрафу, игра 2 на 2',
          effect:
            'Мяч разыгрывают в центре. Оба игрока отбывают все 30 секунд, даже если забит гол.',
          rule: '8.4.2.1',
        },
      ],
    };
  }
  if (id === 'extra-minor') {
    return {
      title: 'Сколько игроков Б было на площадке?',
      choices: [
        {
          id: 'full-minor',
          label: 'Трое',
          frame: 1,
          story: beforeKick({ lineup: true, full: true }),
          events: ['3 на 3', 'Удар ногой Б', '3 на 2'],
          fact: 'Обе команды играли втроём. Игрок Б пнул мяч ногой.',
          result: 'Начать отсчёт 30 секунд',
          effect:
            'А получает мяч и играет в большинстве. Если А забьёт раньше, штраф закончится.',
          rule: '7.2.6',
        },
        {
          id,
          label: 'Двое',
          frame: 1,
          story: beforeKick({ lineup: true }),
          events: ['3 на 2', 'Удар ногой Б', 'Снова 3 на 2'],
          fact: 'Один игрок Б уже отбывает штраф. Его партнёр пнул мяч ногой.',
          result: 'Добавить 30 секунд к остатку',
          effect:
            'У Б остаются двое на площадке. Если оставалось 12 секунд, теперь будет 42 секунды игры 3 на 2.',
          rule: '8.5.5',
        },
      ],
    };
  }
}
