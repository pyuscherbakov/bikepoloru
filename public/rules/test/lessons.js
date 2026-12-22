// The same four seconds inside the crease can lead to different rulings.
// The team's history is in the controls. Only the chance changes the drawing.
function twoDefendersStudy() {
  const minor = {
    result: 'Малый штраф',
    effect:
      'Атака получает мяч и играет 3 на 2 до 30 секунд. Если забьёт раньше, штраф закончится.',
  };
  return {
    title: 'Два защитника в зоне уже 4 секунды',
    axes: [
      { title: 'Такой случай у команды', labels: ['Впервые', 'Повторно'] },
      { title: 'Явный шанс забить', labels: ['Нет', 'Есть'] },
    ],
    choices: [
      {
        id: 'crease-first',
        frame: 2,
        label: 'Впервые без шанса',
        fact: 'Мяч далеко от ворот. У команды это первый такой эпизод.',
        result: 'Потеря владения',
        effect:
          'При возобновлении мяч у атаки. Обе команды остаются в полном составе.',
        rule: '6.1.4.5',
      },
      {
        id: 'crease-chance',
        frame: 2,
        label: 'Впервые с шансом',
        fact: 'После паса можно забить. В такой ситуации малый штраф дают уже в первый раз.',
        ...minor,
        rule: '6.1.4.6',
      },
      {
        id: 'crease-repeat',
        frame: 2,
        label: 'Повтор без шанса',
        fact: 'Шанса забить нет. Но команда уже нарушала это правило, пусть даже с другим защитником.',
        ...minor,
        rule: '6.1.4.5.1',
      },
      {
        id: 'crease-repeat-chance',
        frame: 2,
        label: 'Повтор с шансом',
        story: creaseScene({ id: 'crease-chance' }),
        fact: 'У атаки явный шанс забить. За повтор команда получит тот же малый штраф.',
        ...minor,
        rule: '6.1.4.5.1',
      },
    ],
  };
}

// Called only for a graded practice question or a finished exam.
function studyFor(question) {
  const { id, diagram } = question;
  if (['crease-first', 'crease-chance', 'crease-repeat'].includes(id))
    return twoDefendersStudy();
  switch (diagram) {
    case 'crease':
      return creaseStudy(id);
    case 'goals':
      return goalStudy(id);
    case 'mallet':
      return malletStudy(id);
    case 'procedure':
      return procedureStudy(id);
    case 'sanction':
      return sanctionStudy(id);
    case 'contact':
      return contactStudy(id);
  }
}

function createStudyViewer(player) {
  const viewer = document.getElementById('study-viewer');
  const open = document.getElementById('compare');
  const canvas = viewer.querySelector('#study-scene');
  const legend = viewer.querySelector('#study-legend');
  const options = viewer.querySelector('#study-options');
  const restore = viewer.querySelector('#study-restore');
  const origin = viewer.querySelector('#study-origin');
  const details = viewer.querySelector('#study-details');
  let lesson, initial, selected, story, stories;

  function paint() {
    if (viewer.open && story)
      drawDiagram(canvas, story, lesson.choices[selected].frame);
  }

  // Keep the frame and buttons fixed even if the explanation takes another line.
  function explanation(choice) {
    const panel = document.createElement('section');
    const fact = document.createElement('p');
    fact.textContent = choice.fact;
    const result = document.createElement('h3');
    result.textContent = choice.result;
    const effect = document.createElement('p');
    effect.textContent = choice.effect;
    const links = document.createElement('div');
    links.className = 'rule-links';
    links.append(ruleLink(choice.rule));
    if (choice.events) {
      const timeline = document.createElement('ol');
      timeline.className = 'timeline';
      for (const step of choice.events) {
        const item = document.createElement('li');
        item.textContent = step;
        timeline.append(item);
      }
      panel.append(timeline);
    }
    panel.append(fact, result, effect, links);
    return panel;
  }

  // Two independent binary switches use row-major order. Simple comparisons
  // have just one group, one button per choice.
  function select(index) {
    selected = index;
    const choice = lesson.choices[index];
    const original = index === initial;
    origin.textContent = original ? 'Эпизод из вопроса' : 'Другой вариант';
    restore.style.visibility = original ? 'hidden' : 'visible';
    for (const [i, group] of [...options.children].entries()) {
      const active = lesson.axes
        ? i === 0
          ? Math.floor(index / 2)
          : index % 2
        : index;
      group.querySelectorAll('button').forEach((button, j) => {
        button.setAttribute('aria-pressed', String(j === active));
      });
    }
    [...details.children].forEach((panel, i) =>
      panel.setAttribute('aria-hidden', String(i !== index)),
    );
    story = stories[index];
    canvas.setAttribute('aria-label', choice.fact);
    fillSceneLegend(legend, story);
    paint();
  }

  function buildOptions({ title, labels }, axis) {
    const group = document.createElement('div');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title);
    if (lesson.axes) {
      const label = document.createElement('p');
      label.textContent = title;
      group.append(label);
    }
    const row = document.createElement('div');
    row.className = 'study-buttons';
    labels.forEach((text, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.addEventListener('click', () => {
        if (!lesson.axes) select(i);
        else if (axis === 0) select(i * 2 + (selected % 2));
        else select(selected - (selected % 2) + i);
      });
      row.append(button);
    });
    group.append(row);
    return group;
  }

  open.addEventListener('click', () => {
    if (!lesson) return;
    player.suspendForStudy(true);
    viewer.querySelector('#study-title').textContent = lesson.title;
    const groups = lesson.axes ?? [
      { title: lesson.title, labels: lesson.choices.map((c) => c.label) },
    ];
    // Reserve the largest legend at any screen width. The diagram and the
    // touch targets stay put even when another option introduces a new symbol.
    stories = lesson.choices.map(
      (c) => c.story ?? storyboard(questionById.get(c.id)),
    );
    legend.parentNode.replaceChildren(
      legend,
      ...stories.map((scene) => {
        const measure = document.createElement('ul');
        measure.className = 'legend';
        measure.setAttribute('aria-hidden', 'true');
        fillSceneLegend(measure, scene);
        return measure;
      }),
    );
    options.replaceChildren(...groups.map(buildOptions));
    details.replaceChildren(...lesson.choices.map(explanation));
    select(initial);
    viewer.showModal();
    viewer.scrollTop = 0;
    paint();
  });
  restore.addEventListener('click', () => {
    select(initial);
    options
      .querySelector('[aria-pressed="true"]')
      .focus({ preventScroll: true });
  });
  viewer
    .querySelector('#close-study')
    .addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      viewer.close();
  });
  viewer.addEventListener('close', () => {
    player.suspendForStudy(false);
    if (!open.hidden) open.focus({ preventScroll: true });
  });
  new ResizeObserver(paint).observe(canvas);
  document.fonts.ready.then(paint);
  return {
    prepare(data, id) {
      lesson = data;
      initial = lesson?.choices.findIndex((choice) => choice.id === id) ?? -1;
      open.hidden = initial < 0;
      story = stories = null;
      viewer.querySelector('#study-title').textContent = '';
      canvas.removeAttribute('aria-label');
      legend.parentNode.replaceChildren(legend);
      legend.replaceChildren();
      options.replaceChildren();
      details.replaceChildren();
      return initial < 0 ? null : lesson.choices[initial].frame;
    },
  };
}
