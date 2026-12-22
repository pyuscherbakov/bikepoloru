function contactScene(q, variant = '') {
  const self = q.id === 'screen-self';
  const withBall = [
    'incidental-bike',
    'screen',
    'screen-self',
    'body-away',
    'body-loose',
    'charge',
    'joust-danger',
  ].includes(q.id);
  const twoPlayers = [
    ['blue', 'Игрок'],
    ['coral', 'Соперник'],
  ];
  const legends = {
    'incidental-bike': [
      ['blue', 'Команда А'],
      ['coral', 'Команда Б'],
    ],
    screen: [
      ['blue', 'Партнёры'],
      ['coral', 'Соперник'],
    ],
    'screen-self':
      variant === 'both-teams'
        ? [
            ['blue', 'Партнёры'],
            ['coral', 'Соперник'],
          ]
        : twoPlayers,
    'passive-space': [
      ['blue', 'Стоит'],
      ['coral', 'Объезжает'],
    ],
    charge: [
      ['blue', 'Сзади'],
      ['coral', 'С мячом'],
    ],
  };
  const legend =
    variant && variant !== 'both-teams'
      ? twoPlayers
      : legends[q.id] || twoPlayers;
  if ((withBall && variant !== 'shoulders') || variant === 'wheels')
    legend.push(['ball', 'Мяч']);

  const frames = {
    'incidental-bike': [
      ['За мячом', 'Оба игрока едут за свободным мячом. Один немного впереди.'],
      [
        'Сближение',
        'Переднее колесо синего велосипеда оказывается рядом с задним колесом соперника.',
      ],
      [
        'Касание',
        'Колёса слегка задевают друг друга. Оба продолжают ехать за мячом.',
      ],
    ],
    screen: [
      [
        'Свободный мяч',
        'Один из синих ближе к мячу, чем оба остальных игрока.',
      ],
      ['Между ними', 'Ближайший к мячу игрок встаёт на пути соперника.'],
      ['К мячу', 'Первый синий перекрывает путь, а за мячом едет его партнёр.'],
    ],
    'screen-self': [
      ['Свободный мяч', 'Синий ближе к свободному мячу, чем его соперник.'],
      [
        'Между ними',
        'В двух метрах от мяча синий прикрывает его от соперника.',
      ],
      ['К мячу', 'Тот же игрок сразу подбирает мяч сам.'],
    ],
    'passive-space': [
      ['На месте', 'Синий уже стоит на площадке. Мяча нет ни у одного игрока.'],
      ['Поворот', 'Подъехав к занятому месту, соперник меняет направление.'],
      ['Объезд', 'Соперник объезжает синего. Тот всё время остаётся на месте.'],
    ],
    'body-away': [
      ['Позиции', 'Оба игрока без мяча. Мяч далеко от них.'],
      ['Сближение', 'Синий подъезжает к сопернику сбоку.'],
      [
        'Плечо',
        'Синий касается плечом бока соперника. Мяч по-прежнему далеко.',
      ],
    ],
    'body-loose': [
      ['Позиции', 'Оба игрока едут за свободным мячом.'],
      ['Сближение', 'Синий приближается сбоку и держит руку у тела.'],
      [
        'Плечо',
        'Касание плечом приходится в верх корпуса сбоку. До мяча два метра.',
      ],
    ],
    extension: [
      ['Сближение', 'Синий подъезжает к сопернику сбоку.'],
      ['Плечо', 'Сначала синий касается соперника плечом.'],
      [
        'Предплечье',
        'Затем синий выпрямляет руку и отдельно толкает соперника предплечьем.',
      ],
    ],
    topple: [
      ['Контакт', 'Игроки соприкасаются. Обе ноги у каждого ещё на педалях.'],
      ['Первая нога', 'Из-за контакта соперник ставит ногу на покрытие.'],
      [
        'Второе касание',
        'В том же контакте синий тоже ставит ногу на покрытие. Теперь у каждого одна нога на земле.',
      ],
    ],
    'bike-init': [
      ['Траектории', 'Соперник едет прямо. Синий движется поперёк его пути.'],
      [
        'Сближение',
        'Синий направляет переднее колесо в бок велосипеда соперника.',
      ],
      [
        'Наезд',
        'Переднее колесо синего велосипеда ударяет сбоку по велосипеду соперника.',
      ],
    ],
    hold: [
      [
        'Сближение',
        'Соперник оказывается рядом с синим игроком. Крупно показаны их руки.',
      ],
      ['У корпуса', 'Синий прижимает руку соперника к своему туловищу.'],
      [
        'Движение руки',
        'Соперник пытается отвести руку, но она по-прежнему зажата у корпуса синего.',
      ],
    ],
    steering: [
      [
        'Рука на руле',
        'Соперник держит руль. От локтя до кисти проходит предплечье.',
      ],
      ['Толчок', 'Синий толкает соперника в предплечье между локтем и кистью.'],
      [
        'Точка касания',
        'Толчок пришёлся по руке, которой соперник держит руль. Сам руль синий не задел.',
      ],
    ],
    charge: [
      [
        'Друг за другом',
        'Соперник ведёт мяч. Синий едет за ним в том же направлении.',
      ],
      ['Сближение', 'Синий догоняет игрока с мячом со спины.'],
      [
        'Поясница',
        'Синий толкает соперника плечом сзади. Место контакта — поясница игрока с мячом.',
      ],
    ],
    reckless: [
      ['Траектории', 'Синий едет наперерез сопернику.'],
      ['Сближение', 'Синий резко приближается к велосипеду соперника.'],
      [
        'Наезд',
        'Синий въезжает в велосипед соперника. Это первое нарушение синего в матче.',
      ],
    ],
    'joust-danger': [
      ['Старт', 'На розыгрыше двое едут навстречу друг другу. Мяч в центре.'],
      ['Манёвр', 'Синий меняет направление до касания мяча.'],
      [
        'Пересечение',
        'Синий оказывается на пути соперника. Пунктир показывает, куда ехал соперник.',
      ],
    ],
  };

  // Dimension lines refer to the instant of the block / shoulder contact.
  // Hide the entire bracket once either endpoint moves away.
  function distance(p, from, to, y, dir, opacity, text = '2 м') {
    if (opacity <= 0) return;
    p.ctx.save();
    p.ctx.globalAlpha *= Math.min(opacity, 1);
    p.stroke(
      [
        [from, y + dir * 16],
        [from, y],
        [to, y],
        [to, y + dir * 16],
      ],
      p.line,
      3,
    );
    p.tag((from + to) / 2, y, text);
    p.ctx.restore();
  }

  function incidental(p, i) {
    const { blue, coral, ball, field, rider, ring, arrow, ballAt, at } = p;
    field({ center: -1 });
    // The paths become parallel at the point where the two tyres brush.
    // Use their tangents for the headings so each bike steers into the turn.
    const scale = 1.56,
      u = at([0, 0.48, 1]);
    const x = 170 + 145 * u,
      y = 221 + 7.5 * scale + 78 * (1 - u) ** 1.65;
    const lead = x + 106 * scale;
    const angle = Math.atan((78 * 1.65 * (1 - u) ** 0.65) / 145);
    const dx = 75 * scale * Math.cos(angle),
      dy = 75 * scale * Math.sin(angle);
    const a = (angle * 180) / Math.PI;
    arrow(
      [
        [41, 395],
        [x - dx, y + dy],
      ],
      blue,
    );
    // Keep the leader's trail clear of the second player's front wheel.
    arrow(
      [
        [186, 46],
        [lead - dx, 442 - y - dy - 55 * u ** 3],
      ],
      coral,
    );
    rider(x, y, -a, blue, { mallet: false, scale });
    rider(lead, 442 - y, a, coral, { mallet: false, scale });
    ballAt(635, 221, 16);
    if (i === 2) ring(x + 53 * scale, 221, 37, ball);
  }

  function wheelComparison(p) {
    // Both wheels meet at the same spot. The angle of approach is the cue.
    const { blue, coral, rider, ring, field, arrow, ballAt } = p;
    field({ center: -1 });
    const across = q.id === 'bike-init';
    const opts = { mallet: false, scale: 1.56 };
    arrow(
      [
        [118, 148],
        [304, 232],
      ],
      coral,
    );
    rider(443, 278, 0, coral, opts);
    if (across) {
      arrow(
        [
          [360, 41],
          [360, 58],
        ],
        blue,
      );
      rider(360, 165, 90, blue, opts);
    } else {
      arrow(
        [
          [41, 379],
          [158, 312],
        ],
        blue,
      );
      rider(278, 301, 0, blue, opts);
    }
    ballAt(616, 290, 16);
    ring(360, across ? 266 : 290, 37);
  }

  function screen(p, i) {
    const { field, rider, ballAt, arrow, blue, coral, at, t } = p;
    field({ center: 340 });
    const take = self && i === 2;
    const turn = take ? (t * Math.PI) / 2 : 0;
    // Keep the rear tyre clear as the blocker turns around the ball.
    const bx = 340 + 54 * (1 - Math.cos(turn));
    const by = take
      ? 222 - 89 * Math.sin(turn)
      : at([self ? 300 : 270, 222, 222]);
    const angle =
      (Math.atan2(-89 * Math.cos(turn), 54 * Math.sin(turn)) * 180) / Math.PI;
    const x = at([155, 242, 242]);
    arrow(
      [
        [40, 220],
        [x - 81, 220],
      ],
      coral,
    );
    rider(x, 220, 0, coral, { mallet: false, scale: 1.06 });
    if (by < 289)
      arrow(
        [
          [340, 380],
          [340, by + 84],
        ],
        blue,
      );
    rider(bx, by, angle, blue, {
      scale: 1.11,
      mallet: self || variant === 'both-teams',
    });
    if (!self || variant === 'both-teams') {
      // The blocker is closest to the ball until the teammate comes around.
      const px = at([626, 594, self ? 594 : 505]),
        py = at([355, 332, self ? 332 : 286]);
      const a = at([-154, -154, self ? -154 : -135]);
      if (px < 579)
        arrow(
          [
            [656, 383],
            [px + 68, py + 48],
          ],
          blue,
        );
      rider(px, py, a, blue, { scale: 1.11 });
    } else {
      const opacity = i === 2 ? 1 - t * 5 : i === 1 ? (t - 0.76) * 5 : 0;
      distance(p, 340, 481, 80, 1, opacity);
    }
    ballAt(481, 186);
    if (i === 2) p.ring(481, 186, 31, p.ball);
  }

  function bypass(p, i) {
    const { field, arrow, blue, coral, rider } = p;
    field({ center: -1 });
    // Tangent heading and the trailing arrow use the same curved route.
    const turns = [
      [
        [165, 260],
        [228, 260],
        [219, 160],
        [290, 123],
      ],
      [
        [290, 123],
        [447, 41],
        [467, 241],
        [590, 260],
      ],
    ];
    function along(t) {
      const [a, b, c, d] = turns[t > 1 ? 1 : 0];
      const u = t > 1 ? t - 1 : t,
        v = 1 - u;
      return a.map(
        (k, j) =>
          v ** 3 * k + 3 * u * v * (v * b[j] + u * c[j]) + u ** 3 * d[j],
      );
    }
    const block = variant === 'block';
    const time = block ? 1 : i ? i - 1 + p.t : 0;
    const [x, y] = along(time);
    const [aheadX, aheadY] = along(time + 0.001);
    const a = (Math.atan2(aheadY - y, aheadX - x) * 180) / Math.PI;
    const trail = [[40, 260]];
    for (let t = 0; t < time; t += 0.008) {
      const point = along(t);
      if (Math.hypot(x - point[0], y - point[1]) < 96) break;
      trail.push(point);
    }
    if (trail.length === 1)
      trail.push([x - Math.sqrt(96 ** 2 - (260 - y) ** 2), 260]);
    // Reserve room on the final segment for a readable arrowhead.
    const tip = trail.pop();
    while (
      trail.length > 1 &&
      Math.hypot(trail.at(-1)[0] - tip[0], trail.at(-1)[1] - tip[1]) < 32
    ) {
      trail.pop();
    }
    arrow([...trail, tip], coral);
    rider(x, y, a, coral, { mallet: false, scale: 1.2 });
    if (block) {
      arrow(
        [
          [385, 337],
          [385, 236],
        ],
        blue,
      );
      rider(385, 143, -90, blue, { mallet: false, scale: 1.2 });
      p.ring(369, 86, 34);
    } else {
      rider(365, 260, -90, blue, { mallet: false, scale: 1.2 });
    }
  }

  // Seen head-on, a tucked elbow stays within the shoulder line. The pressure
  // on the other rider comes from the forearm, well clear of the bar and face.
  // The same view, pulled back, shows exactly when a shoe reaches the ground.
  function frontContact(p, i) {
    const {
      ctx,
      rounded,
      line,
      ink,
      blue,
      coral,
      stroke,
      ring,
      arrow,
      circle,
      t,
      at,
    } = p;
    const feet = q.id === 'topple';
    const extending = q.id === 'extension' && i === 2;
    const reach = extending ? t : 0;
    const holding = q.id === 'hold';
    const size = feet ? 1 : holding ? 1.49 : 1.34;
    const separation = feet ? 0 : at([65, 0, 0]);
    const cx = 360 + size * 24 * reach;
    const offset = size * (73 + separation + 29 * reach);
    const y = feet ? -5 : holding ? -34 : -19;
    const metal = '#90adcb',
      rubber = '#091627';
    const blueFoot = feet ? at([0, 0, 1]) : 0;
    const coralFoot = feet ? at([0, 1, 1]) : 0;

    // Fixed perspective. Court markings never advance while a shoe is planted.
    stroke(
      [
        [0, 401],
        [720, 401],
      ],
      '#8ca2b45c',
      2,
    );
    stroke(
      [
        [0, 263],
        [720, 263],
      ],
      '#acd7f624',
      2,
    );
    if (feet) {
      stroke(
        [
          [94, 263],
          [-44, 436],
        ],
        '#bad6ec38',
        5,
      );
      stroke(
        [
          [626, 263],
          [764, 436],
        ],
        '#bad6ec38',
        5,
      );
    }

    function tube(points, colour, w) {
      stroke(points, rubber, w + 6);
      stroke(points, colour, w);
    }
    function mitt(mx, my, angle, tint, cuff = false) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(angle);
      if (cuff) rounded(-12, 7, 24, 13, 4, tint, rubber, 3);
      rounded(-15, -12, 30, 25, 8, '#2a4057', rubber, 3);
      stroke(
        [
          [-10, -5],
          [10, -5],
        ],
        tint,
        4,
      );
      for (const finger of [-8, 0, 8])
        stroke(
          [
            [finger, 1],
            [finger, 6],
          ],
          metal,
          3,
        );
      ctx.restore();
    }

    function cyclist(x, dir, tint, dark, dab, extended) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir * size, size);
      const shirt = dir === 1 ? '#daefff' : '#fee1d4';
      if (feet) {
        // Pedals stay on the bike. Only the outside shoe leaves its pedal.
        rounded(-62, 407, 124, 9, 4, '#0816246b');
        for (const s of [-1, 1]) {
          const down = s < 0 ? dab : 0;
          const px = s * 35,
            py = s < 0 ? 348 : 366;
          const kx = s * (46 + down * 20),
            ky = 286 + 26 * down;
          const fx = px - 71 * down,
            fy = py + 52 * down - 13 * Math.sin(Math.PI * down);
          tube(
            [
              [s * 24, 230],
              [kx, ky],
              [fx, fy - 3],
            ],
            '#91aec5',
            21,
          );
          tube(
            [
              [s * 24, 230],
              [kx, ky],
            ],
            '#294362',
            31,
          );
          tube(
            [
              [0, 339],
              [px, py + 13],
            ],
            metal,
            6,
          );
          rounded(px - 15, py + 9, 30, 8, 3, rubber, metal, 2);
          rounded(fx - 19, fy - 10, 38, 21, 8, shirt, rubber, 4);
          stroke(
            [
              [fx - 11, fy + 5],
              [fx + 11, fy + 5],
            ],
            dark,
            4,
          );
          if (down > 0.85) {
            ctx.save();
            ctx.globalAlpha *= (down - 0.85) / 0.15;
            stroke(
              [
                [fx - 23, 414],
                [fx + 23, 414],
              ],
              tint,
              5,
            );
            ctx.restore();
          }
        }
      }

      // Fork, front tyre and bar.
      tube(
        [
          [-14, 352],
          [-10, 273],
          [0, 258],
          [10, 273],
          [14, 352],
        ],
        tint,
        9,
      );
      rounded(-9, 286, 18, 126, 9, '#1c2a3e', rubber, 5);
      stroke(
        [
          [0, 296],
          [0, 401],
        ],
        '#58738b',
        3,
        [8, 7],
      );
      circle(0, 350, 8, rubber, metal, 2);
      rounded(-50, 152, 100, 102, 24, dark, rubber, 5);
      rounded(-48, 150, 96, 83, 21, tint);
      for (const s of [-1, 1]) {
        stroke(
          [
            [s * 27, 194],
            [s * 37, 207],
            [s * 37, 235],
          ],
          dark,
          7,
        );
      }
      if (dir === 1)
        stroke(
          [
            [-16, 209],
            [16, 209],
          ],
          dark,
          9,
        );
      else
        stroke(
          [
            [-13, 202],
            [0, 214],
            [13, 202],
          ],
          dark,
          8,
        );

      // Hands stay on the outside grips. The two inside sleeves touch first.
      tube(
        [
          [-63, 251],
          [0, 259],
          [63, 251],
        ],
        metal,
        8,
      );
      for (const s of [-1, 1]) {
        tube(
          [
            [s * 33, 255],
            [s * 64, 251],
          ],
          '#30465d',
          10,
        );
        stroke(
          [
            [s * 31, 256],
            [s * 39, 267],
            [s * 56, 268],
          ],
          line,
          3,
        );
      }
      circle(0, 258, 8, rubber, metal, 3);
      stroke(
        [
          [-31, 255],
          [-26, 277],
          [11, 307],
          [13, 347],
        ],
        ink,
        3,
      );
      const elbow = [55 + 60 * extended, 220 - 36 * extended];
      const fist = [29 + 90 * extended, 179 - 46 * extended];
      for (const [s, joint, hand] of [
        [-1, [-76, 222], [-53, 252]],
        [1, elbow, fist],
      ]) {
        if (holding && s === 1) continue; // Draw the two intertwined arms last.
        const shoulder = [s * 55, 169];
        tube([[s * 31, 166], shoulder, joint], tint, 36);
        stroke(
          [
            [s * 54, 166],
            [
              s * 54 + (joint[0] - s * 54) * 0.54,
              166 + (joint[1] - 166) * 0.54,
            ],
          ],
          dark,
          28,
        );
        stroke(
          [
            [s * 35, 162],
            [s * 53, 162],
          ],
          shirt,
          5,
        );
        tube([joint, hand], shirt, 22);
        mitt(...hand, s < 0 ? 0.12 : -0.57 + extended * 0.56, tint);
      }

      // Helmet vents, face cage and chin guard keep the riders facing forward.
      rounded(-39, 67, 78, 89, 33, '#182c40', rubber, 5);
      rounded(-43, 48, 86, 59, 27, tint, rubber, 5);
      for (const d of [-1, 0, 1]) {
        stroke(
          [
            [14 * d, 62],
            [18 * d, 80],
          ],
          dark,
          8,
        );
      }
      stroke(
        [
          [-34, 96],
          [34, 96],
        ],
        shirt,
        6,
      );
      for (const row of [114, 125, 136])
        stroke(
          [
            [-30, row - 4],
            [0, row],
            [30, row - 4],
          ],
          metal,
          3,
        );
      for (const s of [-1, 1])
        stroke(
          [
            [s * 18, 108],
            [s * 13, 145],
          ],
          metal,
          3,
        );
      stroke(
        [
          [-28, 141],
          [-17, 151],
          [17, 151],
          [28, 141],
        ],
        tint,
        6,
      );
      ctx.restore();
    }

    if (holding) {
      // The blue rider pins the other rider's wrist to their own jersey.
      // In the comparison the wrist is free to follow the withdrawing elbow.
      const free = variant === 'free';
      const approach = at([0, 1, 1]);
      const clamp = free ? 1 : Math.max(0, 2 * approach - 1);
      const pull = i === 2 ? t : 0;
      const left = 360 - size * (121 - 38 * approach);
      const gap = 242 - 76 * approach + 8 * pull;
      const right = left + gap * size;
      cyclist(left, 1, blue, '#216fa9', 0, 0);
      cyclist(right, -1, coral, '#b74236', 0, 0);
      ctx.save();
      ctx.translate(left, y);
      ctx.scale(size, size);
      const shoulder = [gap - 55, 169];
      const wrist = free
        ? [101 - 20 * approach + 13 * pull, 213 - 11 * approach + 5 * pull]
        : [101 - 112 * approach, 213 - 11 * approach];
      // Fixed segment lengths let the elbow straighten while the glove stays put.
      const dx = shoulder[0] - wrist[0],
        dy = wrist[1] - shoulder[1];
      const bend = Math.sqrt(
        Math.max(0, (68 * 68) / (dx * dx + dy * dy) - 0.25),
      );
      const joint = [
        shoulder[0] - dx / 2 + dy * bend,
        169 + dy / 2 + dx * bend,
      ];
      tube([[gap - 31, 166], shoulder, joint], coral, 36);
      stroke(
        [
          shoulder,
          [shoulder[0] + (joint[0] - shoulder[0]) * 0.5, (169 + joint[1]) / 2],
        ],
        '#b74236',
        28,
      );
      stroke(
        [
          [gap - 35, 162],
          [gap - 53, 162],
        ],
        '#fee1d4',
        5,
      );
      tube([joint, wrist], '#fee1d4', 22);
      mitt(
        ...wrist,
        Math.atan2(joint[1] - wrist[1], joint[0] - wrist[0]) - Math.PI / 2,
        coral,
        true,
      );

      const angle = 0.05 + clamp * 1.83;
      const elbow = [55 + 53 * Math.cos(angle), 169 + 53 * Math.sin(angle)];
      const hand = [elbow[0] - 12 + 23 * clamp, elbow[1] - 48];
      tube([[31, 166], [55, 169], elbow], blue, 36);
      stroke(
        [
          [54, 166],
          [(54 + elbow[0]) / 2, (166 + elbow[1]) / 2],
        ],
        '#216fa9',
        28,
      );
      stroke(
        [
          [35, 162],
          [53, 162],
        ],
        '#daefff',
        5,
      );
      tube([elbow, hand], '#daefff', 22);
      mitt(
        ...hand,
        Math.atan2(hand[0] - elbow[0], elbow[1] - hand[1]),
        blue,
        true,
      );
      ctx.restore();
      const mark = free ? wrist : [20, 198];
      if (i)
        ring(
          left + mark[0] * size,
          y + mark[1] * size,
          free ? 42 : 77,
          p.ball,
          i === 2 ? 1 : undefined,
        );
      if (pull > 0.1)
        arrow(
          [
            [326, 132],
            [326 + 91 * pull, 132],
          ],
          coral,
          free ? [] : [12, 11],
        );
      return;
    }

    cyclist(cx + offset, -1, coral, '#b74236', coralFoot, 0);
    cyclist(cx - offset, 1, blue, '#216fa9', blueFoot, reach);
    if (feet) {
      ring(
        360,
        y + 168,
        36,
        p.ball,
        !i ? 1 : i === 1 ? Math.max(0, 1 - t * 3) : 0,
      );
      if (i) ring(540, 392, 34, coral, i === 2 ? 1 : undefined);
      if (i === 2) ring(180, 392, 34, blue);
    } else {
      if (i)
        ring(
          cx + 30 * reach * size,
          y + (169 + 4 * reach) * size,
          48,
          p.ball,
          i === 2 ? 1 : undefined,
        );
      if (reach > 0)
        arrow(
          [
            [340, 117],
            [340 + 104 * reach, 117],
          ],
          blue,
        );
    }
  }

  function side(p, i) {
    const { field, rider, arrow, ring, ballAt, blue, coral, at, t } = p;
    const near = q.id === 'body-loose',
      measure = variant === 'distance';
    // A constant scale in the two comparison panels makes the distance visible.
    const scale = measure ? 1.18 : near ? 1.5 : 1.14;
    const cx = measure ? 234 : near ? 314 : 228;
    const x = cx - at([74, 34, 0]);
    const y = 221 - (at([143, 84, 37]) * scale) / 2,
      y2 = 442 - y;
    field({ center: -1 });
    arrow(
      [
        [31, y - 32],
        [x - 75 * scale, y],
      ],
      blue,
    );
    arrow(
      [
        [31, y2],
        [cx - 75 * scale, y2],
      ],
      coral,
    );
    const lean = 4 * t * (1 - t);
    rider(cx, y2, -5 * lean, coral, { mallet: false, scale });
    rider(x, y, 10 * lean, blue, { mallet: false, scale });
    if (i === 2) ring(cx, 221, 32);
    if (measure) {
      const ballX = cx + (near ? 206 : 412);
      ballAt(ballX, 221, 15);
      distance(p, cx, ballX, 340, -1, 1, near ? '2 м' : '4 м');
    } else if (near) {
      ballAt(580, 221, 16);
      if (i === 2) distance(p, cx, 580, 348, -1, (t - 0.67) * 4);
    } else {
      ballAt(632, 311, 13);
    }
  }

  function wheel(p, i) {
    const { ctx, field, rider, arrow, ring, blue, coral } = p;
    field({ center: -1 });
    const scale = 1.6,
      x = p.at([197, 326, 461]),
      y = p.at([139, 173, 206]);
    const pathEnd = 310;
    arrow(
      [
        [41, 322],
        [x - 76 * scale, 322],
      ],
      coral,
    );
    rider(x, 322, 0, coral, { mallet: false, scale });
    rider(390, y, 90, blue, { mallet: false, scale });
    // The predicted path shortens and fades as the wheel fills the gap.
    const start = y + 71 * scale;
    if (start < pathEnd) {
      ctx.save();
      ctx.globalAlpha *= Math.min(1, (pathEnd - start) / 30);
      arrow(
        [
          [390, start],
          [390, pathEnd],
        ],
        blue,
        [12, 11],
      );
      ctx.restore();
    }
    if (y - 71 * scale > 46)
      arrow(
        [
          [390, 46],
          [390, y - 71 * scale],
        ],
        blue,
      );
    if (i === 2) ring(390, pathEnd, 37);
  }

  function charge(p, i) {
    const { blue, coral, ballAt, rider, ring, field, arrow } = p;
    field({ center: -1 });
    const bx = p.at([364, 389, 415]),
      by = 245;
    const scale = 1.8;
    const side = variant === 'level';
    const ax = side ? bx : p.at([202, 278, 367]),
      ay = side ? by - scale * 37 : p.at([128, 154, 174]);
    arrow(
      [
        [37, 118],
        [ax - 131, ay - 8],
      ],
      blue,
    );
    arrow(
      [
        [148, by],
        [bx - 131, by],
      ],
      coral,
    );
    rider(bx, by, 0, coral, { scale });
    rider(ax, ay, 0, blue, { scale, mallet: false });
    ballAt(bx + 137, by + 86, 16);
    if (i === 2) ring(side ? bx : 385, 211, 37);
  }

  function joust(p, i) {
    const { field, blue, coral, ballAt, rider, arrow, ring } = p;
    field();
    const x = p.at([119, 191, 296]);
    const straight = variant === 'straight';
    const y = straight
      ? 153
      : i === 1
        ? 153 + 31 * p.t ** 2
        : p.at([153, 184, 269]);
    const a = straight ? 0 : p.at([0, 39, 42]);
    const rx = p.at([601, 526, 451]);
    if (rx < 575)
      arrow(
        [
          [670, 280],
          [rx + 74, 280],
        ],
        coral,
      );
    arrow(
      [
        [rx - 75, 280],
        [228, 280],
      ],
      coral,
      [12, 11],
    );
    // Let the original projected path recede as the rider changes heading.
    const projection = p.at([1, 0, 0]);
    if (projection > 0.54) {
      p.ctx.save();
      p.ctx.globalAlpha *= (projection - 0.54) / 0.46;
      arrow(
        [
          [x + 78, 153],
          [326, 153],
        ],
        blue,
        [12, 11],
      );
      p.ctx.restore();
    }
    const tx = p.at([32, 122, 236]);
    if (straight || tx < 171)
      arrow(
        [
          [32, 153],
          [tx, 153],
        ],
        blue,
      );
    else {
      const tip = [tx, 153 + (tx - 158) * 0.81];
      arrow([[32, 153], [158, 153], tip], blue);
    }
    rider(rx, 280, 180, coral);
    rider(x, y, a, blue);
    ballAt(360, 220, 13);
    if (i === 2 && !straight) ring(308, 280, 39);
  }

  // Close-ups keep the hand, forearm and equipment visually separate.
  function limb(p, points, width, colour) {
    const { stroke, ink } = p;
    stroke(points, ink, width + 9);
    stroke(points, colour, width);
    stroke(
      points.map(([x, y]) => [x - 3, y - 6]),
      '#ffffff2b',
      width * 0.54,
    );
  }

  function glove(p, x, y, angle, colour) {
    const { ctx, rounded, line, ink, stroke } = p;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    rounded(-34, -26, 62, 53, 14, '#273f59', ink, 5);
    rounded(-23, -35, 44, 21, 10, '#385775', ink, 4);
    for (let j = -21; j <= 20; j += 13) {
      rounded(6, j, 31, 12, 6, '#385775', ink, 3);
      stroke(
        [
          [24, j + 4],
          [24, j + 9],
        ],
        colour,
        3,
      );
    }
    rounded(-43, -30, 18, 60, 6, colour, ink, 4);
    stroke(
      [
        [-16, 5],
        [-8, -9],
      ],
      line,
      4,
    );
    ctx.restore();
  }

  function steering(p, i) {
    const {
      stroke,
      rounded,
      circle,
      ring,
      arrow,
      blue,
      coral,
      ink,
      dim,
      line,
    } = p;
    const targetBar = variant === 'bar';
    const approach = p.at([0, 1, 1]);
    const push = i === 2 ? p.t + 0.14 * Math.sin(Math.PI * p.t) : 0;
    // Rotate the grip and its glove together. The wrist follows this same
    // pivot, so the fingers stay wrapped around the bar throughout the push.
    const turn = (targetBar ? 0.12 : 0.045) * push;
    p.ctx.save();
    p.ctx.translate(535, 440);
    p.ctx.rotate(turn);
    p.ctx.translate(-535, -440);
    // Bar, rubber grip, lever and brake cable behind the rider's hand.
    stroke(
      [
        [535, 440],
        [535, 362],
        [563, 295],
        [563, 158],
      ],
      ink,
      32,
    );
    stroke(
      [
        [535, 440],
        [535, 362],
        [563, 295],
        [563, 158],
      ],
      dim,
      23,
    );
    stroke(
      [
        [528, 440],
        [528, 360],
        [556, 289],
      ],
      line,
      4,
    );
    rounded(539, 138, 48, 158, 10, '#273f59', ink, 5);
    for (let y = 149; y < 289; y += 12)
      stroke(
        [
          [546, y],
          [580, y],
        ],
        '#53708e',
        4,
      );
    stroke(
      [
        [558, 317],
        [621, 280],
        [625, 190],
      ],
      ink,
      18,
    );
    stroke(
      [
        [558, 317],
        [621, 280],
        [625, 190],
      ],
      dim,
      9,
    );
    circle(558, 317, 12, ink, dim, 4);
    p.ctx.restore();
    const transform = (x, y) => [
      535 + (x - 535) * Math.cos(turn) - (y - 440) * Math.sin(turn),
      440 + (x - 535) * Math.sin(turn) + (y - 440) * Math.cos(turn),
    ];
    const yieldY = (targetBar ? -8 : 54) * push;
    limb(
      p,
      [[-26, 176], [168 + 0.35 * yieldY, 320 + yieldY], transform(505, 243)],
      62,
      coral,
    );
    glove(p, ...transform(543, 237), -0.08 + turn, coral);

    // Keep the approaching hand in view. A bent elbow opens as the hand
    // reaches the middle of the forearm, well away from the handlebar.
    const [x, y] = targetBar
      ? transform(555, 108)
      : [272 + 80 * approach + 8 * push, 102 + 107 * approach + 0.51 * yieldY];
    const angle = 0.76 + 0.45 * approach + 0.09 * push;
    const joint = [x - 158 * Math.cos(angle), y - 158 * Math.sin(angle)];
    limb(
      p,
      [
        [joint[0] - 151, joint[1] - 120],
        joint,
        [x - 29 * Math.cos(angle), y - 29 * Math.sin(angle)],
      ],
      62,
      blue,
    );
    glove(p, x, y, angle, blue);
    if (i) ring(x + 8, y + 35, 44, p.ball, i === 2 ? 1 : undefined);
    arrow(
      [
        [x - 145 + 22 * approach, y - 66],
        [x - 112 + 21 * approach, y + 12],
      ],
      blue,
    );
  }

  const draw =
    variant === 'wheels'
      ? wheelComparison
      : {
          'incidental-bike': incidental,
          screen,
          'screen-self': screen,
          'passive-space': bypass,
          'body-away': side,
          'body-loose': variant === 'shoulders' ? frontContact : side,
          extension: frontContact,
          topple: frontContact,
          'bike-init': wheel,
          reckless: wheel,
          hold: frontContact,
          steering,
          charge,
          'joust-danger': joust,
        }[q.id];
  const possiblePath =
    (q.id === 'hold' && variant !== 'free') ||
    draw === joust ||
    (draw === wheel && !variant);
  return { legend, frames: frames[q.id], possiblePath, draw };
}

// Still frames for the review. A variant reuses the question's drawing and
// changes just the action under discussion, keeping the camera and colours.
function contactStudy(id) {
  const turnover =
    'Потеря владения. Соперник начинает с мячом, обе команды в полном составе.';
  const minor =
    'Малый штраф. Соперник получает мяч и играет в большинстве 30 секунд или до своего первого гола.';
  const major =
    'Большой штраф. Соперник получает мяч и играет в большинстве всю минуту, даже если забьёт.';
  const play = 'Игра продолжается';
  const still = (scene, variant) => contactScene({ id: scene }, variant);

  switch (id) {
    case 'screen':
    case 'screen-self':
      return {
        title: 'Для кого синий прикрыл свободный мяч?',
        choices: [
          {
            label: 'Для себя',
            id: 'screen-self',
            frame: 2,
            story: still('screen-self', 'both-teams'),
            fact: 'До мяча два метра. Ближайший к нему синий прикрывает мяч и тут же забирает его сам.',
            result: play,
            rule: '6.1.3.1.3.1',
            effect:
              'Примерно в пределах трёх метров ближайший игрок может прикрыть мяч для себя. Штрафа нет.',
          },
          {
            label: 'Для партнёра',
            id: 'screen',
            frame: 2,
            story: still('screen', 'both-teams'),
            fact: 'Синий встал на пути соперника, чтобы мяч забрал партнёр. Опасности и заметного преимущества нет.',
            result: 'Помеха велосипедом',
            rule: '6.1.3.1.3.2',
            effect: turnover,
          },
        ],
      };
    case 'passive-space':
      return {
        title: 'Что сделал синий, когда его стали объезжать?',
        choices: [
          {
            label: 'Остался на месте',
            id,
            frame: 1,
            story: still(id, 'stationary'),
            fact: 'Соперник без мяча огибает синего. Тот остаётся там, где стоял до начала объезда.',
            result: play,
            rule: '6.1.3.1.2.1',
            effect:
              'Синий вправе занимать это место. За то, что сопернику пришлось свернуть, штрафа нет.',
          },
          {
            label: 'Перекрыл путь',
            id: 'active-block',
            frame: 1,
            story: still(id, 'block'),
            fact: 'Синий нарочно выехал наперерез сопернику без мяча. Опасности и потери явного преимущества нет.',
            result: 'Помеха велосипедом',
            rule: '6.1.3.1.1.1',
            effect: turnover,
          },
        ],
      };
    case 'body-away':
      return {
        title: 'Как далеко свободный мяч в момент контакта?',
        choices: [
          {
            label: 'Два метра',
            id: 'body-loose',
            frame: 2,
            story: still('body-loose', 'distance'),
            fact: 'Оба борются за свободный мяч. Синий мягко касается плечом верхней части корпуса соперника сбоку.',
            result: play,
            rule: '6.1.3.2.1.1',
            effect:
              'В пределах трёх метров от свободного мяча за такой контакт в борьбе за него штрафа нет.',
          },
          {
            label: 'Четыре метра',
            id,
            frame: 2,
            story: still(id, 'distance'),
            fact: 'Синий мягко коснулся плечом соперника без мяча. До мяча четыре метра, потери явного преимущества нет.',
            result: 'Помеха телом',
            rule: '6.1.3.2.1',
            effect: turnover,
          },
        ],
      };
    case 'body-loose':
    case 'extension':
      return {
        title: 'Как сыграл синий после контакта плечом?',
        choices: [
          {
            label: 'Прижал руку',
            id: 'body-loose',
            frame: 2,
            story: still('body-loose', 'shoulders'),
            fact: 'До свободного мяча два метра. Синий мягко входит плечом сбоку и держит руку у тела.',
            result: play,
            rule: '6.3.1.1.2',
            effect:
              'Прижимать руку к корпусу в борьбе за мяч разрешено. Штрафа нет, оба могут играть дальше.',
          },
          {
            label: 'Толкнул рукой',
            id: 'extension',
            frame: 2,
            story: still('extension', 'shoulders'),
            fact: 'После контакта плечом синий выпрямил руку и толкнул соперника. Опасности и потери преимущества нет.',
            result: 'Вынос руки',
            rule: '6.3.1.1',
            effect: turnover,
          },
        ],
      };
    case 'topple':
      return {
        title: 'Кто в этом контакте опёрся ногой на покрытие?',
        choices: [
          {
            label: 'Только соперник',
            id: 'single-dab',
            frame: 1,
            story: still(id),
            fact: 'После разрешённого контакта соперник опёрся ногой на землю. Синий сохранил равновесие сам.',
            result: 'Даб у соперника',
            rule: '6.2.1.7',
            effect:
              'Штрафа нет. Чтобы вернуться в игру, соперник касается клюшкой борта у центра в зоне tap-in.',
          },
          {
            label: 'Оба игрока',
            id,
            frame: 2,
            fact: 'Синий вызвал даб соперника и сам поставил ногу. Судья счёл этот контакт непреднамеренно опасным.',
            result: 'Опрокидывание',
            rule: '6.2.2.1',
            effect: minor,
          },
        ],
      };
    case 'incidental-bike':
    case 'bike-init':
      return {
        title: 'Как соприкоснулись велосипеды?',
        choices: [
          {
            label: 'Касание на ходу',
            id: 'incidental-bike',
            frame: 2,
            story: still('incidental-bike', 'wheels'),
            fact: 'В борьбе за мяч колёса случайно задели друг друга. Касание было безопасным и не повлияло на игру.',
            result: play,
            rule: '6.2.3.2',
            effect:
              'За такое касание штрафа нет, оба продолжают борьбу за мяч.',
          },
          {
            label: 'Наезд сбоку',
            id: 'bike-init',
            frame: 2,
            story: still('bike-init', 'wheels'),
            fact: 'Синий направил колесо в бок велосипеда соперника. Судья счёл манёвр безрассудным.',
            result: 'Контакт велосипедом',
            rule: '6.2.3.1.1',
            effect: major,
          },
        ],
      };
    case 'reckless':
      // The drawing is deliberately identical. The referee's assessment is an
      // explicit condition, never inferred from the speed of the animation.
      return {
        title: 'Как судья оценил опасность наезда?',
        choices: [
          {
            label: 'Неосторожность',
            id: 'wheel-minor',
            frame: 2,
            story: still(id, 'impact'),
            fact: 'Это первый наезд игрока. Судья считает, что тот создал опасность по неосторожности.',
            result: 'Малый штраф',
            rule: '7.2.2',
            effect:
              'Соперник получает мяч и играет в большинстве 30 секунд или до своего первого гола.',
          },
          {
            label: 'Безрассудство',
            id,
            frame: 2,
            story: still(id, 'impact'),
            fact: 'Судья счёл наезд безрассудным. Для большого штрафа достаточно одного такого манёвра.',
            result: 'Большой штраф',
            rule: '7.3.1',
            effect:
              'Соперник получает мяч и играет в большинстве всю минуту, даже если забьёт.',
          },
        ],
      };
    case 'hold':
      return {
        title: 'Мог ли соперник свободно убрать руку?',
        choices: [
          {
            label: 'Рука свободна',
            id: 'hand-free',
            frame: 2,
            story: still(id, 'free'),
            fact: 'Руки оказались рядом, но синий не помешал сопернику отвести руку и сыграть мяч.',
            result: play,
            rule: '6.3.3.1',
            effect:
              'Соперник может свободно двигаться. Задержки нет, за сближение штраф не назначают.',
          },
          {
            label: 'Рука зажата',
            id,
            frame: 2,
            fact: 'Синий прижал руку соперника к себе и лишил его явного шанса забить по защищаемым воротам.',
            result: 'Задержка соперника',
            rule: '6.3.3.1',
            effect: minor,
          },
        ],
      };
    case 'steering':
      return {
        title: 'Куда пришёлся непреднамеренно опасный толчок?',
        choices: [
          {
            label: 'В предплечье',
            id,
            frame: 2,
            fact: 'Синий толкнул предплечье руки, которой соперник держит руль. Самого руля синий не коснулся.',
            result: 'Контакт с рулевой рукой',
            rule: '6.3.7.1',
            effect: minor,
          },
          {
            label: 'В руль',
            id: 'bar-push',
            frame: 2,
            story: still(id, 'bar'),
            fact: 'Синий толкнул сам руль рядом с кистью соперника. Руку он не задел.',
            result: 'Контакт с рулём',
            rule: '6.3.6.1',
            effect: minor,
          },
        ],
      };
    case 'charge':
      return {
        title: 'Где плечо синего коснулось игрока с мячом?',
        choices: [
          {
            label: 'Сбоку вверху',
            id: 'level-shoulder',
            frame: 2,
            story: still(id, 'level'),
            fact: 'Синий поравнялся с игроком с мячом и мягко коснулся плечом верхней части корпуса сбоку.',
            result: play,
            rule: '6.3.2.1',
            effect:
              'Контакт пришёлся в разрешённую часть корпуса. Штрафа нет, игрок с мячом продолжает атаку.',
          },
          {
            label: 'Сзади в поясницу',
            id,
            frame: 2,
            story: still(id, 'behind'),
            fact: 'Синий догнал соперника и толкнул плечом в поясницу. Судья счёл толчок безрассудным.',
            result: 'Атака в спину',
            rule: '6.3.2.1.1',
            effect: major,
          },
        ],
      };
    case 'joust-danger':
      return {
        title: 'Куда поехал синий до первого касания мяча?',
        choices: [
          {
            label: 'Прямо к мячу',
            id: 'joust-straight',
            frame: 2,
            story: still(id, 'straight'),
            fact: 'Оба едут прямо к свободному мячу. У каждого остаётся место, чтобы проехать мимо соперника.',
            result: play,
            rule: '6.1.3.1.3',
            effect:
              'Игроки сохранили прямые траектории и не помешали друг другу. Розыгрыш продолжается без штрафа.',
          },
          {
            label: 'Наперерез',
            id,
            frame: 2,
            fact: 'Синий свернул и пересёк путь соперника на стартовом розыгрыше. Судья признал манёвр опасным.',
            result: 'Опасный манёвр',
            rule: '7.3.1',
            effect: major,
          },
        ],
      };
  }
}
