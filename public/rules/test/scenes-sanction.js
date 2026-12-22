// One continuous side-on shot. The drawing shows speech and distance. It is
// the referee's stated assessment in the question that determines the call.
function refereeConversation(p, i, disrespect) {
  const { ctx, ink, blue, line, dim, stroke, circle, at } = p;
  const edge = '#0a192a',
    kit = '#348dd0',
    skin = '#f3bb91',
    shadow = '#c17d61';
  const lift = at([0, 0.45, disrespect ? 0.58 : 1]);
  const emphasis = at([0, 0.14, disrespect ? 0.18 : 1]);
  function shape(path, fill, width = 4, color = edge) {
    const outline = new Path2D(path);
    ctx.fillStyle = fill;
    ctx.fill(outline);
    if (width) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke(outline);
    }
  }
  function head(player) {
    const tone = player ? skin : '#cf9270';
    // Both eyes stay at about the same height as the player leans in.
    shape(
      'M-43 14 L-51 93 Q-23 120 12 88 L6 49 Z',
      player ? shadow : '#ae7051',
    );
    shape(
      'M-53 -9 Q-52 -70 6 -64 Q56 -61 54 -8 L69 15 Q71 21 55 21 L54 49 Q52 72 33 70 L-10 56 L-34 25Z',
      tone,
    );
    shape(
      'M-50 24 Q-68 5 -61 -37 Q-47 -78 32 -60 L42 -33 L-13 -21 L-20 21Z',
      '#273849',
    );
    circle(-17, 7, 14, tone, edge, 3);
    stroke(
      [
        [-21, 3],
        [-15, 2],
        [-13, 9],
      ],
      player ? shadow : '#88543e',
      4,
    );
    if (player) {
      stroke(
        [
          [-48, -22],
          [-19, 34],
          [9, 62],
          [37, 70],
        ],
        edge,
        9,
      );
      stroke(
        [
          [-3, -28],
          [-9, 29],
          [-14, 38],
        ],
        edge,
        6,
      );
      stroke(
        [
          [0, 52],
          [9, 60],
        ],
        line,
        5,
      );
      shape(
        'M-70 -4 Q-83 -67 -28 -84 Q26 -100 69 -57 L69 -31 L-1 -22 Q-28 -23 -38 3 L-64 4Z',
        blue,
        6,
      );
      shape(
        'M-68 -15 Q-59 -47 -20 -53 L65 -47 L68 -33 L-3 -23 Q-36 -21 -39 1 L-64 2Z',
        kit,
        0,
      );
      stroke(
        [
          [-61, -28],
          [-25, -42],
          [51, -48],
        ],
        '#b4e4ff',
        5,
      );
      for (const x of [-36, -8, 20])
        stroke(
          [
            [x, -62],
            [x + 10, -68],
          ],
          edge,
          8,
        );
    } else {
      shape(
        'M-64 -19 Q-67 -73 -27 -80 Q45 -90 58 -42 L109 -28 Q120 -16 53 -23 L-56 -13Z',
        ink,
        5,
      );
      stroke(
        [
          [-56, -22],
          [49, -32],
          [95, -26],
        ],
        line,
        4,
      );
      stroke(
        [
          [-19, -77],
          [-7, -57],
          [-5, -38],
        ],
        dim,
        3,
      );
    }
    const slant = player ? 12 * emphasis : -1;
    stroke(
      [
        [20, -21 - slant * 0.4],
        [45, -21 + slant * 0.65],
      ],
      edge,
      6,
    );
    circle(37, -5, 5.2, edge);
    if (player) {
      const open = lift * 9 + emphasis * 11;
      shape(
        'M53 30 L29 31 Q33 ' + (34 + open) + ' 53 ' + (34 + open) + 'Z',
        edge,
        3,
      );
      if (open > 9)
        stroke(
          [
            [40, 29 + open],
            [49, 30 + open],
          ],
          '#ef907f',
          4,
        );
    } else {
      stroke(
        [
          [31, 37],
          [51, 37],
        ],
        edge,
        4,
      );
    }
  }
  // Arena boards behind the participants.
  stroke(
    [
      [0, 314],
      [720, 314],
    ],
    '#617a96',
    10,
  );
  stroke(
    [
      [0, 380],
      [720, 380],
    ],
    '#7b9fbb24',
    122,
  );
  stroke(
    [
      [461, 322],
      [461, 440],
    ],
    '#7899b364',
    3,
  );
  ctx.save();
  ctx.translate(565, 141);
  ctx.scale(-1, 1);
  shape(
    'M-205 327 L-179 166 Q-178 133 -138 114 L-62 78 Q-34 92 14 80 Q104 102 105 170 L110 325Z',
    edge,
    6,
  );
  for (const x of [-140, -93, -46, 1, 48]) {
    const start = x === -140 ? 135 : x === -93 || x === 48 ? 114 : 97;
    stroke(
      [
        [x, start],
        [x - 8, 312],
      ],
      line,
      22,
    );
  }
  head(false);
  shape('M-64 76 Q-22 104 15 79 L40 95 Q-12 140 -86 87Z', edge, 3);
  stroke(
    [
      [-50, 100],
      [20, 215],
      [31, 103],
    ],
    '#8eaac2',
    5,
  );
  circle(21, 224, 13, ink, dim, 4);
  stroke(
    [
      [31, 222],
      [48, 236],
    ],
    dim,
    11,
  );
  ctx.restore();

  ctx.save();
  const x = at([130, 161, disrespect ? 164 : 193]),
    y = 151 - lift * 6;
  ctx.translate(x, y);
  shape(
    'M-244 336 L-192 156 Q-163 111 -52 72 Q-24 110 9 80 Q64 117 62 195 L57 324Z',
    kit,
    6,
  );
  shape(
    'M-212 219 Q-154 97 -55 83 L15 116 Q-128 124 -141 301 L-205 320Z',
    blue,
    0,
  );
  stroke(
    [
      [-106, 107],
      [-68, 89],
      [-23, 102],
      [5, 95],
    ],
    line,
    6,
  );
  ctx.save();
  ctx.rotate(0.075 * emphasis);
  head(true);
  ctx.restore();

  // The elbow and forearm follow separate arcs to form a pointing gesture.
  const a = 1.07 - lift * 0.67,
    b = 0.13 - lift * 0.82;
  const shoulder = [-60, 143];
  const elbow = [
    shoulder[0] + 136 * Math.cos(a),
    shoulder[1] + 136 * Math.sin(a),
  ];
  const wrist = [elbow[0] + 121 * Math.cos(b), elbow[1] + 121 * Math.sin(b)];
  stroke([shoulder, elbow, wrist], edge, 64);
  stroke([shoulder, elbow, wrist], blue, 52);
  stroke(
    [
      shoulder,
      [shoulder[0] + 74 * Math.cos(a), shoulder[1] + 74 * Math.sin(a)],
    ],
    kit,
    60,
  );
  ctx.save();
  ctx.translate(shoulder[0], shoulder[1]);
  ctx.rotate(a);
  stroke(
    [
      [53, -26],
      [53, 26],
    ],
    line,
    8,
  );
  stroke(
    [
      [68, -24],
      [68, 24],
    ],
    line,
    4,
  );
  ctx.restore();
  ctx.save();
  ctx.translate(...wrist);
  ctx.rotate(b + 0.18);
  shape(
    'M-21 -23 L1 -23 L20 -32 L38 -28 L49 -10 L50 11 L37 24 L16 26 L1 19 L-21 20Z',
    edge,
    3,
  );
  const reach = 39 + 46 * emphasis;
  stroke(
    [
      [17, -17],
      [reach, -18],
    ],
    edge,
    19,
  );
  stroke(
    [
      [18, -18],
      [reach, -19],
    ],
    blue,
    11,
  );
  for (let k = 0; k < 3; k++)
    stroke(
      [
        [29, k * 8 - 5],
        [43 - k * 3, k * 8 - 5],
      ],
      blue,
      5,
    );
  stroke(
    [
      [-16, -24],
      [-16, 22],
    ],
    line,
    6,
  );
  ctx.restore();

  // Directional speech marks, no fabricated quote or written exclamation.
  if (lift > 0) {
    for (const a of [-0.47, 0, 0.47]) {
      const len = 56 * lift;
      const ray = (r) => [56 + Math.cos(a) * r, 36 + Math.sin(a) * r];
      stroke([ray(40), ray(40 + len)], line, 2 + lift * 6);
    }
  }
  ctx.restore();
}

// The question carries each player's match history. Keep the same view
// for identical actions regardless of the previous calls.
function sanctionScene(q) {
  const id = q.id;
  const delays = id === 'delay-first' || id === 'delay-repeat';
  const kicks = id === 'kick-ball' || id === 'same-minor';
  const frames = kicks
    ? [
        ['До удара', 'Мяч у велосипеда. Нога игрока на педали.'],
        ['Касание', 'Игрок снимает ногу с педали и бьёт носком по мячу.'],
        ['После удара', 'Мяч отлетает вперёд.'],
      ]
    : delays
      ? [
          ['Остановка', 'Судья спрашивает у команды без мяча, готова ли она.'],
          ['Ожидание', 'Судья ждёт ответа команды без мяча.'],
          q.ready
            ? ['9 секунд', 'Команда подтверждает готовность.']
            : ['10 секунд', 'За десять секунд команда так и не ответила.'],
        ]
      : {
          'second-major': [
            ['В движении', 'Соперник едет вправо. Синий приближается сбоку.'],
            ['Сближение', 'Синий едет наперерез сопернику.'],
            [
              'Наезд',
              'Синий передним колесом врезается в заднее колесо соперника.',
            ],
          ],
          'ref-aggression': [
            ['Остановка', 'После остановки игрок подъехал к судье.'],
            ['Обращение', 'Игрок обращается к судье и поднимает руку.'],
            ['Выкрик', 'Игрок указывает на судью и выкрикивает угрозы.'],
          ],
          'third-foul': [
            ['К центру', 'Соперник без мяча едет к центру площадки.'],
            ['Поворот', 'Синий поворачивает поперёк пути соперника.'],
            ['Блокировка', 'Синий перекрыл путь. Велосипеды не соприкасаются.'],
          ],
          'fourth-3': [
            ['Удар ногой', 'Синий бьёт по мячу ногой.'],
            ['Атака', 'Соперник подбирает мяч перед воротами.'],
            ['Гол', 'Соперник забивает гол в большинстве.'],
          ],
          'fifth-quads': [
            ['Сближение', 'Мяч катится к велосипеду.'],
            ['До удара', 'Мяч подкатился к велосипеду. Нога пока на педали.'],
            ['Удар ногой', 'Игрок снимает ногу с педали и пинает мяч.'],
          ],
          'third-squad': [
            [
              'Без мяча',
              'Игроки едут навстречу друг другу. Мяч далеко справа.',
            ],
            [
              'Сближение',
              'Клюшки сближаются. Ни один игрок не дотянется до мяча.',
            ],
            ['Зацеп', 'Синий зацепил клюшку соперника вдали от мяча.'],
          ],
        }[id];

  let legend = [
    ['blue', 'Игрок'],
    ['coral', 'Соперник'],
  ];
  if (delays)
    legend = [
      ['blue', 'Команда с мячом'],
      ['coral', 'Без мяча'],
      ['ball', 'Мяч'],
    ];
  else if (id === 'ref-aggression')
    legend = [
      ['blue', 'Игрок'],
      ['referee', 'Судья в полосатой форме'],
    ];
  else if (kicks || id === 'fifth-quads')
    legend = [
      ['blue', 'Игрок'],
      ['ball', 'Мяч'],
    ];
  else if (id === 'third-squad' || id === 'fourth-3')
    legend.push(['ball', 'Мяч']);
  return {
    frames,
    legend,
    possiblePath: id === 'second-major',
    draw(p, i) {
      const {
        ctx,
        blue,
        coral,
        ink,
        line,
        dim,
        stroke,
        rider,
        field,
        label,
        circle,
        arrow,
        ring,
        ballAt,
        at,
      } = p;

      if (kicks) {
        kickDetail(p, i, blue);
        return;
      }

      if (id === 'second-major') {
        field({ center: 196 });
        const x = at([225, 343, 417]);
        const y = at([123, 156, 204]);
        rider(x, 300, 0, coral, { scale: 1.55, mallet: false });
        rider(348, y, 90, blue, { scale: 1.3, mallet: false });
        if (y < 171)
          arrow(
            [
              [348, y + 97],
              [348, 280],
            ],
            blue,
            [12, 11],
          );
        if (y > 158)
          arrow(
            [
              [348, 44],
              [348, y - 96],
            ],
            blue,
          );
        arrow(
          [
            [72, 300],
            [x - 116, 300],
          ],
          coral,
        );
        if (i === 2) ring(348, 289, 36);
        return;
      }

      if (delays) {
        field({ center: 360 });
        rider(128, 222, 0, blue, { scale: 1.1 });
        ballAt(218, 275, 14);
        rider(590, 222, 180, coral, { scale: 1.14, mallet: false });
        const t = at([0, 5, q.ready ? 9 : 10]);
        circle(360, 222, 90, ink, '#546e88', 6);
        for (let tick = 0; tick < 10; tick++) {
          const angle = (tick * Math.PI) / 5;
          const at = (r) => [
            360 + r * Math.sin(angle),
            222 - r * Math.cos(angle),
          ];
          stroke([at(73), at(80)], dim, 3);
        }
        if (t) {
          ctx.beginPath();
          ctx.arc(360, 222, 90, -Math.PI / 2, (Math.PI * t) / 5 - Math.PI / 2);
          ctx.lineWidth = 7;
          ctx.strokeStyle = t === 10 ? coral : blue;
          ctx.stroke();
        }
        label(
          360,
          222,
          '00:' + String(Math.floor(t)).padStart(2, '0'),
          line,
          42,
          'center',
          700,
        );
        return;
      }

      if (id === 'ref-aggression') {
        refereeConversation(p, i, q.disrespect);
        return;
      }

      if (id === 'fourth-3') {
        // The two views stay fixed. Only the shot in the right view advances.
        const approach = at([0, 1, 1]),
          shot = at([0, 0, 1]);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 332, 440);
        ctx.clip();
        if (q.reason === 'danger') {
          rider(210, 264, 0, coral, { scale: 1.45, mallet: false });
          rider(146, 173, 90, blue, { scale: 1.32, mallet: false });
          arrow(
            [
              [31, 264],
              [103, 264],
            ],
            coral,
          );
          ring(146, 253, 34, p.ball, 1);
        } else {
          ctx.translate(-162, 0);
          kickDetail(p, 1, blue, 423, 1);
        }
        ctx.restore();
        stroke(
          [
            [332, 0],
            [332, 440],
          ],
          dim,
          3,
        );
        ctx.save();
        ctx.translate(39, 0);
        p.goal();
        ctx.restore();
        rider(
          408 + 49 * approach + 14 * shot,
          215 - 8 * approach - 3 * shot,
          -9,
          coral,
          { scale: 1.07 },
        );
        const x = 550 + 105 * shot,
          y = 248 - 28 * shot;
        if (shot > 0.37)
          arrow([
            [563, 245],
            [x - 23, y + 6],
          ]);
        ballAt(x, y, 15);
        return;
      }

      if (id === 'fifth-quads') {
        kickDetail(p, Number(i === 2), blue, at([654, 423, 423]));
        return;
      }

      field({ center: 355 });
      if (id === 'third-foul') {
        // Follow a circular turn. Both remaining gaps are still visible when
        // the blocking rider gets across the route, before any bike contact.
        ctx.save();
        ctx.translate(0, -22);
        const turn = at([0, 0.54, 1]);
        const angle = (turn * Math.PI) / 2;
        const x = 482 - 112 * Math.sin(angle),
          y = 159 + 112 * (1 - Math.cos(angle));
        const approach = at([0, 0.42, 1]);
        const ox = 94 + 141 * approach;
        arrow(
          [
            [ox + 90, 271],
            [323, 271],
          ],
          coral,
        );
        if (turn < 0.32)
          arrow(
            [
              [371, 176],
              [327, 234],
            ],
            blue,
          );
        if (turn > 0.35) {
          const trail = [
            [580, 159],
            [482, 159],
          ];
          const end = angle - 0.9;
          if (end > 0) {
            for (let n = 1; n <= 8; n++) {
              const a = (end * n) / 8;
              trail.push([
                482 - 112 * Math.sin(a),
                159 + 112 * (1 - Math.cos(a)),
              ]);
            }
          } else trail[1][0] -= 112 * end;
          arrow(trail, blue);
        }
        if (ox > 138)
          arrow(
            [
              [32, 271],
              [ox - 91, 271],
            ],
            coral,
          );
        rider(x, y, 180 - 90 * turn, blue, { mallet: false, scale: 1.28 });
        rider(ox, 271, 0, coral, { mallet: false, scale: 1.18 });
        if (i === 2) ring(330, 271, 33);
        ctx.restore();
      } else {
        // The hook forms while the ball stays outside both players' reach.
        ctx.save();
        ctx.translate(0, -34);
        const gap = at([60, 43, 0]),
          opponent = at([129, 38, 0]);
        rider(150 - gap, 191, 0, blue, { mallet: false, scale: 1.23 });
        rider(406 + opponent, 321, 180, coral, { mallet: false, scale: 1.23 });
        const shaft = (start, end, head, color) => {
          stroke([start, end], ink, 12);
          stroke([start, end], '#fff4d8', 6);
          stroke(head, ink, 21);
          stroke(head, color, 14);
        };
        shaft(
          [374 + opponent, 299],
          [288 + opponent, 245],
          [
            [274 + opponent, 254],
            [302 + opponent, 236],
          ],
          coral,
        );
        shaft(
          [182 - gap, 213],
          [286 - gap, 259],
          [
            [276 - gap, 245],
            [296 - gap, 273],
          ],
          blue,
        );
        if (i === 2) ring(287, 251, 37);
        ctx.restore();
        ballAt(635, 214, 16);
      }
    },
  };
}

// These are static comparisons after an answer. Keep the camera and point of
// contact fixed while changing a single detail such as the player's record.
function sanctionStudy(id) {
  const minor =
    'Соперник получает мяч и играет 3 на 2 до 30 секунд. Гол команды в большинстве заканчивает штраф.';
  const major =
    'Соперник получает мяч и играет 3 на 2 целую минуту. Гол не сокращает штраф.';
  const misconduct =
    'Игрок выбывает до конца матча. Соперник получает мяч и доигрывает матч 3 на 2.';
  const turnover =
    'Мяч переходит сопернику. Обе команды остаются в полном составе.';

  switch (id) {
    case 'kick-ball':
    case 'same-minor':
      return {
        title: 'Игрок уже получал малый штраф за удар ногой?',
        choices: [
          {
            label: 'Первый удар',
            id: 'kick-ball',
            frame: 1,
            fact: 'Игрок впервые пнул мяч ногой. Других нарушений у него нет.',
            result: 'Малый штраф',
            effect: minor,
            rule: '6.3.4.1',
          },
          {
            label: 'Повторный удар',
            id: 'same-minor',
            frame: 1,
            fact: 'Игрок уже отбыл малый штраф за удар ногой по мячу и снова пнул мяч в том же матче.',
            result: 'Большой штраф',
            effect: major,
            rule: '7.3.1',
          },
        ],
      };

    case 'delay-first':
    case 'delay-repeat':
      return {
        title: 'Команда без мяча успела подтвердить готовность?',
        choices: [
          {
            label: 'Успели',
            id: 'delay-ready',
            frame: 2,
            story: sanctionScene({ id: 'delay-first', ready: true }),
            fact: 'Команда без мяча подтвердила готовность через 9 секунд после остановки.',
            result: 'Нет нарушения',
            rule: '5.4.1.2',
            effect:
              'Судья даёт сигнал. Теперь у команды с мячом есть 10 секунд, чтобы начать игру.',
          },
          {
            label: 'Опоздали',
            id: 'delay-first',
            frame: 2,
            fact: 'Прошло 10 секунд. Команда впервые не подтвердила готовность. У капитана ещё нет фолов.',
            result: 'Персональный фол капитану',
            rule: '6.1.1.1.1',
            effect:
              'Капитан остаётся на площадке. Судья записывает ему первое личное нарушение в матче.',
          },
          {
            label: 'Опоздали снова',
            id: 'delay-repeat',
            frame: 2,
            fact: 'Та же команда второй раз за матч не подтвердила готовность за 10 секунд.',
            result: 'Малый штраф капитану',
            effect: minor,
            rule: '6.1.1.1.2',
          },
        ],
      };

    case 'second-major':
      return {
        title: 'У игрока уже был большой штраф в этом матче?',
        choices: [
          {
            label: 'Ещё не было',
            id: 'first-major-collision',
            frame: 2,
            story: sanctionScene({ id }),
            fact: 'В матче 3 на 3 игрок опасно въехал в велосипед соперника. Это его первое нарушение.',
            result: 'Большой штраф',
            effect: major,
            rule: '7.3.1',
          },
          {
            label: 'Уже был',
            id: 'second-major',
            frame: 2,
            fact: 'Игрок уже получал большой штраф. Новый наезд сам по себе тянет на большой штраф из-за опасности.',
            result: 'Дисциплинарный штраф',
            effect: misconduct,
            rule: '7.4.4',
          },
        ],
      };

    case 'ref-aggression':
      return {
        title: 'Как игрок обратился к судье в матче 3 на 3?',
        choices: [
          {
            label: 'Неуважительно',
            id: 'ref-disrespect',
            frame: 2,
            story: sanctionScene({ id: 'ref-aggression', disrespect: true }),
            fact: 'Судья счёл реплику игрока неуважительной, но не увидел в ней агрессии.',
            result: 'Возможен малый штраф',
            rule: '7.2.5',
            effect:
              'Если судья даст малый штраф, соперник получит мяч и сыграет 3 на 2 до 30 секунд или до своего гола.',
          },
          {
            label: 'Агрессивно',
            id: 'ref-aggression',
            frame: 2,
            fact: 'Судья зафиксировал словесную агрессию в свой адрес. Физического контакта не было.',
            result: 'Дисциплинарный штраф',
            effect: misconduct,
            rule: '6.1.2.2.1',
          },
        ],
      };

    case 'third-foul':
      return {
        title: 'Какой это по счёту фол игрока в матче 3 на 3?',
        choices: [
          {
            label: 'Второй',
            id: 'second-block-3',
            frame: 2,
            story: sanctionScene({ id }),
            fact: 'Блокировка соперника без мяча в центре площадки стала вторым фолом игрока. Голевого момента не было.',
            result: 'Потеря владения',
            effect: turnover,
            rule: '7.1.1',
          },
          {
            label: 'Третий',
            id: 'third-foul',
            frame: 2,
            fact: 'Блокировка соперника без мяча стала третьим фолом игрока. Судья повышает наказание на одну ступень.',
            result: 'Малый штраф',
            effect: minor,
            rule: '8.6.1.1',
          },
          {
            label: 'Четвёртый',
            id: 'fourth-block-3',
            frame: 2,
            story: sanctionScene({ id }),
            fact: 'Это четвёртый фол игрока. За саму помеху сопернику без мяча полагалась только потеря владения.',
            result: 'Большой штраф',
            rule: '8.6.1.2',
            effect:
              'Соперник получает мяч и играет 3 на 2 до минуты. Здесь его гол в большинстве закончит штраф.',
          },
        ],
      };

    case 'fourth-3':
      return {
        title: 'За что дали большой штраф при четвёртом фоле?',
        choices: [
          {
            label: 'За число фолов',
            id: 'fourth-3',
            frame: 2,
            story: sanctionScene({ id }),
            fact: 'В матче 3 на 3 за удар ногой полагался малый штраф. Его повысили только из-за четвёртого фола.',
            result: 'Гол завершает штраф',
            rule: '8.6.1.2.1',
            effect:
              'После гола соперника в большинстве игрок может вернуться по сигналу ассистента. Снова играют 3 на 3.',
          },
          {
            label: 'За опасный наезд',
            id: 'fourth-danger-3',
            frame: 2,
            story: sanctionScene({ id: 'fourth-3', reason: 'danger' }),
            fact: 'В матче 3 на 3 судья счёл четвёртый фол опасным. За такой наезд большой штраф дают и в первый раз.',
            result: 'Штраф продолжается',
            rule: '7.3.3.1',
            effect:
              'Соперник забил в большинстве. Команда нарушителя доигрывает оставшееся время минутного штрафа вдвоём.',
          },
        ],
      };

    case 'fifth-quads':
      return {
        title: 'Какой это по счёту фол игрока в Quads?',
        choices: [
          {
            label: 'Четвёртый',
            id: 'fourth-quads',
            frame: 2,
            story: sanctionScene({ id }),
            fact: 'В Quads игрок пнул мяч ногой. До этого судья записал ему три личных нарушения.',
            result: 'Большой штраф',
            effect: major,
            rule: '8.6.2.2',
          },
          {
            label: 'Пятый',
            id: 'fifth-quads',
            frame: 2,
            fact: 'В Quads игрок пнул мяч ногой. До этого судья записал ему четыре личных нарушения.',
            result: 'Дисциплинарный штраф',
            rule: '8.6.2.3',
            effect:
              'Игрок выбывает до конца матча. Команде дают большой штраф. Соперник получает мяч и минуту играет 3 на 2.',
          },
        ],
      };

    case 'third-squad':
      return {
        title: 'Какой это по счёту фол игрока в Squad?',
        choices: [
          {
            label: 'Второй',
            id: 'second-hook-squad',
            frame: 2,
            story: sanctionScene({ id }),
            fact: 'Зацеп клюшки вдали от мяча стал вторым фолом игрока. Явного преимущества у соперника не было.',
            result: 'Потеря владения',
            effect: turnover,
            rule: '7.1.1',
          },
          {
            label: 'Третий',
            id: 'third-squad',
            frame: 2,
            fact: 'Зацеп клюшки вдали от мяча стал третьим фолом игрока. За сам зацеп полагается только потеря владения.',
            result: 'Потеря владения и замена',
            rule: '8.6.3.1',
            effect:
              'Мяч у соперника. Вместо игрока выходит запасной как минимум до следующей остановки. Играют 3 на 3.',
          },
          {
            label: 'Четвёртый',
            id: 'fourth-hook-squad',
            frame: 2,
            story: sanctionScene({ id }),
            fact: 'Зацеп клюшки вдали от мяча стал четвёртым фолом игрока. Судья повышает наказание на одну ступень.',
            result: 'Малый штраф',
            effect: minor,
            rule: '8.6.3.2',
          },
        ],
      };
  }
}
