function storyboard(question) {
  const scenes = {
    crease: creaseScene,
    contact: contactScene,
    mallet: malletScene,
    sanction: sanctionScene,
    procedure: procedureScene,
    goals: goalScene,
  };
  return scenes[question.diagram]({
    id: question.sceneId ?? question.id,
    legend: question.legend,
  });
}

function fillSceneLegend(legend, story) {
  // These symbols describe the whole episode. Never toggle them between shots.
  const symbols = [...(story.legend || [])];
  if (story.possiblePath) symbols.push(['possible', 'Возможный путь']);
  legend.hidden = symbols.length === 0;
  legend.replaceChildren(
    ...symbols.map(([symbol, text]) => {
      const item = document.createElement('li');
      item.dataset.symbol = symbol;
      item.textContent = text;
      return item;
    }),
  );
}

// The player has its own clock and never changes the quiz or the selected answer.
function createScenePlayer() {
  const figure = document.getElementById('episode');
  const board = figure.querySelector('.diagram');
  const canvas = figure.querySelector('canvas');
  const play = figure.querySelector('#play-scene');
  const keyButton = figure.querySelector('#key-frame');
  const caption = figure.querySelector('#caption');
  const legend = figure.querySelector('#legend');
  const buttons = [...figure.querySelectorAll('[data-frame]')];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionDuration = 1650;
  let moment = null,
    studying = false;
  let story,
    current,
    frame = 0,
    elapsed = 0,
    duration = 0,
    progress = 1;
  let playing = false,
    inView = false;
  let animationId = null,
    lastTick = null;
  let described = -1;

  function syncCaption(t) {
    // Keep the preceding caption until the new incident is visible.
    const changeAt = story.captionAt?.[frame] ?? 1;
    const next = frame > 0 && t < changeAt ? frame - 1 : frame;
    if (described !== next) {
      described = next;
      const [title, text] = story.frames[next];
      canvas.setAttribute('aria-label', title + '. ' + text);
      caption.textContent = text;
    }
  }

  function paint() {
    if (!story) return;
    const t = progress * progress * (3 - 2 * progress);
    syncCaption(t);
    if (canvas.clientWidth) drawDiagram(canvas, story, frame, t);
  }

  function show(index, animate = false) {
    frame = index;
    progress = animate && frame !== 0 ? 0 : 1;
    elapsed = 0;
    buttons.forEach((button, i) =>
      button.setAttribute('aria-pressed', String(i === frame)),
    );
    const [, text] = story.frames[frame];
    duration = Math.max(
      [1700, 3400, 3950][frame],
      Math.min(4900, text.length * 46 + (frame ? 700 : 0)),
    );
    buttons[frame].style.setProperty('--elapsed', '0');
    updatePlayLabel();
    paint();
  }

  function tick(now) {
    if (lastTick === null) lastTick = now;
    if (now - lastTick >= 1000 / 65) {
      elapsed += now - lastTick;
      lastTick = now;
      if (elapsed >= duration) {
        const next = (frame + 1) % story.frames.length;
        show(next, true);
      } else {
        if (progress < 1) {
          progress = Math.min(1, elapsed / motionDuration);
          paint();
        }
        buttons[frame].style.setProperty(
          '--elapsed',
          String(elapsed / duration),
        );
      }
    }
    animationId = requestAnimationFrame(tick);
  }

  // Scroll and tab changes suspend the clock without overriding a user's pause.
  function syncClock() {
    const running = playing && !studying && story && !document.hidden && inView;
    if (running && animationId === null) {
      lastTick = null;
      animationId = requestAnimationFrame(tick);
    } else if (!running && animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  function atKeyFrame() {
    return moment === frame && progress === 1 && elapsed === 0;
  }
  function updatePlayLabel() {
    const action = playing
      ? 'Пауза'
      : atKeyFrame()
        ? 'Повторить'
        : 'Продолжить';
    play.querySelector('span').textContent = action;
    play.title = action;
    play.setAttribute('aria-label', action);
    keyButton.setAttribute('aria-pressed', String(!playing && atKeyFrame()));
  }

  function setPlaying(on) {
    playing = on;
    play.dataset.playing = String(on);
    updatePlayLabel();
    caption.setAttribute('aria-live', on ? 'off' : 'polite');
    syncClock();
  }

  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        syncClock();
      },
      { threshold: 0.25 },
    );
    visibility.observe(board);
  } else inView = true;
  document.addEventListener('visibilitychange', syncClock);
  reducedMotion.addEventListener('change', () => {
    if (story && reducedMotion.matches) setPlaying(false);
    else if (story && moment == null) setPlaying(true);
  });

  keyButton.addEventListener('click', () => select(moment));
  play.addEventListener('click', () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (atKeyFrame() || (frame === 2 && progress === 1 && elapsed === 0))
      show(0);
    else if (elapsed === 0 && progress === 1) show(frame + 1, true);
    setPlaying(true);
  });

  function select(index) {
    setPlaying(false);
    show(index);
  }
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => select(i)),
  );
  function keyboard(event) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const next = Math.max(
      0,
      Math.min(2, frame + (event.key === 'ArrowRight' ? 1 : -1)),
    );
    select(next);
    buttons[next].focus({ preventScroll: true });
  }
  figure.addEventListener('keydown', keyboard);

  document.fonts.ready.then(paint);
  return {
    suspendForStudy(on) {
      studying = on;
      syncClock();
    },
    load(question, testId, reviewFrame = null) {
      const key = testId + '/' + question.id + '/' + reviewFrame;
      if (current === key) return;
      setPlaying(false);
      current = key;
      moment = reviewFrame;
      story = storyboard(question);
      described = -1;
      fillSceneLegend(legend, story);
      keyButton.hidden = moment == null;
      keyButton.textContent =
        moment == null ? '' : 'Ключевой кадр · ' + (moment + 1);
      // Size this row for all captions so playing the episode cannot move the answers.
      caption.parentNode.replaceChildren(
        caption,
        ...story.frames.map(([, text]) => {
          const measure = document.createElement('p');
          measure.setAttribute('aria-hidden', 'true');
          measure.textContent = text;
          return measure;
        }),
      );
      buttons.forEach((button, i) => {
        const title = story.frames[i][0];
        button.querySelector('span').textContent = title;
        button.toggleAttribute('data-key', moment === i);
        button.setAttribute(
          'aria-label',
          (moment === i ? 'Ключевой кадр ' : 'Кадр ') + (i + 1) + '. ' + title,
        );
      });
      setPlaying(moment == null && !reducedMotion.matches);
      show(moment ?? (playing ? 0 : 2));
    },
    reset() {
      setPlaying(false);
      story = null;
      current = null;
    },
  };
}
