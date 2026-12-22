const questions = tickets.flatMap((ticket) => ticket.questions);
const questionById = new Map(
  questions.map((question) => [question.id, question]),
);
const topicByQuestion = new Map();
const practice = tickets.map(({ id, title, questions }, index) => {
  const ids = questions.map((question) => question.id);
  for (const questionId of ids) topicByQuestion.set(questionId, id);
  return { id, title, label: `${index + 1}. ${title}`, ids };
});

// Two rounds through the six topics. Each question belongs to exactly one exam ticket.
const mixed = practice.map((_, index) => ({
  id: `mixed-${index + 1}`,
  label: `Билет ${index + 1}`,
  ids: [
    ...practice.map((topic) => topic.ids[index]),
    ...practice.map((topic) => topic.ids[index + practice.length]),
  ],
}));
const formats = {
  practice,
  mixed,
  all: [
    {
      id: 'all',
      label: 'Все вопросы',
      ids: questions.map((question) => question.id),
      random: true,
    },
  ],
};
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const formatButtons = [...document.querySelectorAll('#exam-format button')];
const letters = ['А', 'Б', 'В', 'Г'];
const storageKey = 'bike-polo-rules-quiz-v3';
const elements = Object.fromEntries(
  [...document.querySelectorAll('[id]')].map((node) => [node.id, node]),
);
const {
  progress,
  topic,
  prompt,
  feedback,
  previous,
  check,
  next,
  score,
  restart,
} = elements;

function shuffled(values, previousOrder) {
  const order = [...values];
  for (let index = order.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  if (
    order.length > 1 &&
    previousOrder?.every((value, index) => order[index] === value)
  ) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

function isAnswer(value, question) {
  return (
    Number.isInteger(value) && value >= 0 && value < question.options.length
  );
}

function newSession(test, previousSession, missed) {
  const ids = missed ?? test.ids;
  const optionOrders = {};
  for (const id of ids) {
    const options = questionById.get(id).options;
    optionOrders[id] = shuffled(
      options.keys(),
      previousSession?.optionOrders[id],
    );
  }
  return {
    ids: test.random ? shuffled(ids, previousSession?.ids) : ids,
    optionOrders,
    index: 0,
    answers: {},
    draft: null,
    finished: false,
    reviewing: false,
    retry: Boolean(missed),
  };
}

function restoreSession(value, test) {
  if (
    !Array.isArray(value?.ids) ||
    !value.ids.length ||
    !value.ids.every((id) => test.ids.includes(id)) ||
    new Set(value.ids).size !== value.ids.length
  )
    return newSession(test);

  const session = newSession(test);
  session.retry = value.retry === true;
  if (session.retry || (test.random && value.ids.length === test.ids.length))
    session.ids = value.ids;

  const oldId = Number.isInteger(value.index)
    ? value.ids[value.index]
    : undefined;
  session.index = Math.max(0, session.ids.indexOf(oldId));
  for (const id of session.ids) {
    const question = questionById.get(id);
    const order = value.optionOrders?.[id];
    if (
      Array.isArray(order) &&
      order.length === question.options.length &&
      new Set(order).size === order.length &&
      order.every((option) => isAnswer(option, question))
    ) {
      session.optionOrders[id] = order;
    }
    const answer = value.answers?.[id];
    if (isAnswer(answer, question)) session.answers[id] = answer;
  }
  if (oldId && isAnswer(value.draft, questionById.get(oldId)))
    session.draft = value.draft;
  session.finished =
    value.finished === true && session.ids.every((id) => id in session.answers);
  session.reviewing = session.finished && value.reviewing === true;
  return session;
}

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function load() {
  const saved = readStorage(storageKey);
  const old = saved ? null : readStorage('bike-polo-rules-quiz-v2');
  const legacy = saved || old ? null : readStorage('bike-polo-rules-quiz-v1');
  const oldPractice = legacy?.practice;
  const oldId = oldPractice?.ids?.[oldPractice.index];
  const practiceId = old?.ticketId ?? topicByQuestion.get(oldId);
  const selected = {};
  const sessions = {};

  for (const [format, tests] of Object.entries(formats)) {
    const selection = saved?.selected?.[format] ?? practiceId;
    selected[format] =
      tests.find((test) => test.id === selection)?.id ?? tests[0].id;
    for (const test of tests) {
      let value = saved?.sessions?.[test.id];
      if (format === 'practice' && !saved) {
        value = old?.tickets?.[test.id]?.practice;
        if (oldPractice) {
          value = {
            ids: test.ids,
            index: test.ids.indexOf(oldId),
            draft: test.ids.includes(oldId) ? oldPractice.draft : null,
            answers: oldPractice.answers,
          };
        }
      }
      sessions[test.id] = restoreSession(value, test);
    }
  }

  return {
    mode: (saved ?? old ?? legacy)?.mode === 'exam' ? 'exam' : 'practice',
    examFormat: saved?.examFormat === 'all' ? 'all' : 'mixed',
    selected,
    sessions,
  };
}

const state = load();
const scenePlayer = createScenePlayer();
const studyViewer = createStudyViewer(scenePlayer);

function currentFormat() {
  return state.mode === 'practice' ? 'practice' : state.examFormat;
}

function currentTest() {
  const format = currentFormat();
  return formats[format].find((test) => test.id === state.selected[format]);
}

function currentSession() {
  return state.sessions[currentTest().id];
}

function switchTicket(id, moveFocus = false) {
  const format = currentFormat();
  if (
    id === state.selected[format] ||
    !formats[format].some((test) => test.id === id)
  )
    return;
  state.selected[format] = id;
  save();
  render(moveFocus);
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Keep progress in memory when the browser restricts storage.
  }
}

function buttonText(button, label, icon) {
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = icon;
  button.replaceChildren(document.createTextNode(label), arrow);
}

function numberLabel(value) {
  return String(value).padStart(2, '0');
}

function jump(index) {
  const session = currentSession();
  if (index !== session.index) session.draft = null;
  session.index = index;
  session.reviewing = session.finished;
  save();
  render(true);
}

function renderControls() {
  const format = currentFormat();
  const tests = formats[format];
  const isExam = state.mode === 'exam';
  for (const button of modeButtons)
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.mode === state.mode),
    );
  for (const button of formatButtons)
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.format === format),
    );
  elements['exam-format'].hidden = !isExam;
  elements['ticket-picker'].hidden = format === 'all';
  elements['ticket-label'].textContent = isExam
    ? 'Выберите билет'
    : 'Выберите тему';
  if (elements.ticket.dataset.format !== format) {
    elements.ticket.dataset.format = format;
    elements.ticket.replaceChildren(
      ...tests.map((test) => new Option(test.label, test.id)),
    );
    elements['ticket-guide'].open = false;
  }
  elements.ticket.value = state.selected[format];
  elements['next-ticket'].hidden = state.selected[format] === tests.at(-1).id;
  elements['next-ticket'].textContent = isExam
    ? 'Следующий билет →'
    : 'Следующая тема →';
  elements['mode-note'].hidden = !isExam;
  const descriptions = {
    practice: '',
    mixed: 'В билете 12 вопросов — по два на каждую тему.',
    all: `Все ${questions.length} вопроса в случайном порядке, без повторов.`,
  };
  elements['intro-copy'].hidden = !isExam && !currentSession().retry;
  elements['intro-copy'].textContent = currentSession().retry
    ? 'Повторите вопросы, в которых ошиблись в прошлый раз.'
    : descriptions[format];
}

const groupSize = 12;

function showQuestionNumbers(expanded) {
  const session = currentSession();
  const group = Math.floor(session.index / groupSize);
  const toggle = elements['all-navigation'];
  toggle.hidden = session.ids.length <= groupSize;
  toggle.setAttribute('aria-expanded', String(expanded));
  elements['navigation-label'].textContent = expanded
    ? 'Свернуть'
    : 'Все номера';
  for (const [index, button] of [
    ...elements['question-nav'].children,
  ].entries()) {
    button.hidden = !expanded && Math.floor(index / groupSize) !== group;
  }
}

elements['all-navigation'].addEventListener('click', () => {
  showQuestionNumbers(
    elements['all-navigation'].getAttribute('aria-expanded') !== 'true',
  );
});

function renderProgress(session) {
  const count = Object.keys(session.answers).length;
  const total = session.ids.length;
  const review = session.finished && session.reviewing;
  const prefix = review ? 'Разбор' : 'Вопрос';
  elements['question-count'].textContent =
    session.finished && !review
      ? 'Результат'
      : `${prefix} ${session.index + 1} из ${total}`;
  const countLabel = session.retry ? 'Работа над ошибками' : 'Отвечено';
  elements['answered-count'].textContent =
    `${countLabel} · ${count} из ${total}`;

  elements['question-nav'].replaceChildren(
    ...session.ids.map((id, index) => {
      const button = document.createElement('button');
      const answered = id in session.answers;
      const reveal = session.finished || state.mode === 'practice';
      const status =
        answered && reveal ? answerStatus(id, session.answers[id]) : '';
      button.type = 'button';
      button.textContent = numberLabel(index + 1);
      button.dataset.status = status || (answered ? 'saved' : '');
      const spokenStatus =
        { correct: ', верно', wrong: ', есть ошибка' }[status] ||
        (answered ? ', ответ сохранён' : '');
      button.setAttribute('aria-label', `Вопрос ${index + 1}${spokenStatus}`);
      if (index === session.index && (!session.finished || review))
        button.setAttribute('aria-current', 'step');
      button.addEventListener('click', () => jump(index));
      return button;
    }),
  );
  showQuestionNumbers(false);
}

function answerStatus(id, value) {
  return questionById.get(id).correct === value ? 'correct' : 'wrong';
}

function renderAnswers(question, optionOrder, selection, revealed) {
  elements['answer-list'].replaceChildren(
    ...optionOrder.map((index, position) => {
      const label = document.createElement('label');
      label.className = 'answer';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'answer';
      radio.value = String(index);
      radio.disabled = revealed;
      radio.checked = selection === index;
      const letter = document.createElement('span');
      letter.className = 'answer-letter';
      letter.textContent = letters[position];
      letter.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.textContent = question.options[index];
      label.append(radio, letter, text);

      if (revealed && (index === selection || index === question.correct)) {
        const isCorrect = index === question.correct;
        const marker = document.createElement('span');
        marker.className = 'answer-status';
        marker.textContent = isCorrect ? '✓' : '×';
        marker.setAttribute(
          'aria-label',
          isCorrect ? 'Верный ответ' : 'Выбранный неверный ответ',
        );
        label.dataset.status = isCorrect ? 'correct' : 'wrong';
        label.append(marker);
      }
      return label;
    }),
  );
}

function renderFeedback(question, selection) {
  const status = answerStatus(question.id, selection);
  const ruling =
    typeof question.ruling === 'string'
      ? penaltyRulings[question.ruling]
      : question.ruling;
  feedback.dataset.status = status;
  elements['feedback-title'].textContent =
    status === 'correct' ? 'Верно' : 'Ошибка в решении';
  elements['feedback-text'].textContent = question.explanation;
  elements['ruling-title'].textContent = ruling.title;
  elements['ruling-effect'].textContent = ruling.effect;
  elements['rule-links'].replaceChildren(...question.rules.map(ruleLink));
}

function ruleLink(rule) {
  const link = document.createElement('a');
  const section = rulesSections[rule.split('.')[0]];
  const anchor = rule.replaceAll('.', '-');
  link.href = `https://bike-polo.ru/rules/${section}/#rule-${anchor}`;
  const arrow = document.createElement('span');
  arrow.className = 'external-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  link.append(`§ ${rule} `, arrow);
  link.setAttribute(
    'aria-label',
    `Правила EHBA, пункт ${rule}, откроется в новой вкладке`,
  );
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function updateExamButton(session, id) {
  const everyAnswerSaved = session.ids.every(
    (questionId) => questionId in session.answers,
  );
  const updated =
    session.draft !== null && session.draft !== session.answers[id];
  const finish = everyAnswerSaved && !updated;
  buttonText(check, finish ? 'Завершить экзамен' : 'Сохранить ответ', '→');
}

function renderQuestion(session) {
  const id = session.ids[session.index];
  const question = questionById.get(id);
  const answer = session.answers[id];
  const revealed =
    session.finished || (state.mode === 'practice' && answer !== undefined);
  elements['question-title'].textContent = question.title;
  const topicId = topicByQuestion.get(id);
  topic.textContent =
    state.mode === 'exam'
      ? practice.find((item) => item.id === topicId).title
      : '';
  elements['ticket-guide'].hidden =
    !['procedure', 'edge'].includes(topicId) ||
    (state.mode === 'exam' && !revealed);
  prompt.textContent = question.prompt;
  const lesson = revealed ? studyFor(question) : null;
  const moment = studyViewer.prepare(lesson, question.id);
  scenePlayer.load(question, currentTest().id, moment);
  renderAnswers(
    question,
    session.optionOrders[id],
    session.draft ?? answer,
    revealed,
  );

  feedback.hidden = !revealed;
  if (revealed) renderFeedback(question, answer);

  previous.disabled = !session.reviewing && session.index === 0;
  previous.textContent = session.reviewing ? '← К результатам' : '← Назад';
  previous.setAttribute(
    'aria-label',
    session.reviewing ? 'К результатам' : 'Предыдущий вопрос',
  );
  check.hidden = revealed;
  next.hidden = !revealed;
  if (state.mode === 'exam' && !revealed) updateExamButton(session, id);
  else buttonText(check, 'Проверить ответ', '→');

  if (revealed) {
    const complete = session.ids.every(
      (questionId) => questionId in session.answers,
    );
    let nextLabel = 'Следующий вопрос';
    if (session.reviewing)
      nextLabel =
        session.index === session.ids.length - 1
          ? 'К результатам'
          : 'Следующий разбор';
    else if (complete) nextLabel = 'К результатам';
    else if (session.index === session.ids.length - 1)
      nextLabel = 'К пропущенному';
    buttonText(next, nextLabel, '→');
  }
  elements['form-message'].textContent = '';
}

function mistakes(session) {
  return session.ids.filter(
    (id) => answerStatus(id, session.answers[id]) === 'wrong',
  );
}

function renderResults(session) {
  const missed = mistakes(session);
  const total = session.ids.length;
  const correct = total - missed.length;
  score.textContent = `${correct} / ${total}`;
  score.setAttribute('aria-label', `Верных ответов — ${correct} из ${total}`);
  elements['result-detail'].textContent = missed.length
    ? `Ошибок — ${missed.length}. Их можно разобрать и попробовать ещё раз.`
    : 'Все ответы верны.';
  elements['retry-mistakes'].hidden = !missed.length;
  elements['result-list'].replaceChildren(
    ...session.ids.map((id, index) => {
      const question = questionById.get(id);
      const item = document.createElement('li');
      const button = document.createElement('button');
      const ordinal = document.createElement('span');
      const status = document.createElement('span');
      const isCorrect = answerStatus(id, session.answers[id]) === 'correct';
      ordinal.className = 'result-number';
      ordinal.textContent = numberLabel(index + 1);
      status.className = 'result-status';
      status.dataset.status = isCorrect ? 'correct' : 'wrong';
      status.textContent = isCorrect ? '✓' : '×';
      status.setAttribute('aria-label', isCorrect ? 'Верно' : 'Ошибка');
      button.type = 'button';
      button.append(ordinal, document.createTextNode(question.title), status);
      button.addEventListener('click', () => jump(index));
      item.append(button);
      return item;
    }),
  );
}

function render(moveFocus = false) {
  const session = currentSession();
  renderControls();
  const showResults = session.finished && !session.reviewing;
  if (showResults) elements['ticket-guide'].hidden = true;
  progress.hidden = false;
  elements['question-view'].hidden = showResults;
  elements['result-view'].hidden = !showResults;
  renderProgress(session);
  if (showResults) {
    studyViewer.prepare(null);
    scenePlayer.reset();
    renderResults(session);
  } else renderQuestion(session);

  if (moveFocus) {
    const heading = elements[showResults ? 'result-title' : 'question-title'];
    heading.focus({ preventScroll: true });
    const headerHeight = document.querySelector('.site-header').offsetHeight;
    if (progress.getBoundingClientRect().top < headerHeight) {
      progress.scrollIntoView({ block: 'start' });
    }
  }
}

function showResults() {
  const session = currentSession();
  session.finished = true;
  session.reviewing = false;
  save();
  render(true);
}

function nextUnanswered(session) {
  const after = session.ids.findIndex(
    (id, index) => index > session.index && !(id in session.answers),
  );
  return after !== -1
    ? after
    : session.ids.findIndex((id) => !(id in session.answers));
}

elements['answer-list'].addEventListener('change', (event) => {
  const session = currentSession();
  session.draft = Number(event.target.value);
  elements['form-message'].textContent = '';
  if (state.mode === 'exam')
    updateExamButton(session, session.ids[session.index]);
  save();
});

elements['answer-form'].addEventListener('submit', (event) => {
  event.preventDefault();
  const session = currentSession();
  const id = session.ids[session.index];
  if (session.finished || (state.mode === 'practice' && id in session.answers))
    return;
  if (
    state.mode === 'exam' &&
    session.ids.every((questionId) => questionId in session.answers) &&
    (session.draft === null || session.draft === session.answers[id])
  ) {
    showResults();
    return;
  }

  const selected = session.draft ?? session.answers[id];
  if (selected === undefined) {
    elements['form-message'].textContent = 'Выберите один вариант ответа.';
    elements['answer-list'].querySelector('input').focus();
    return;
  }
  session.answers[id] = selected;
  session.draft = null;
  save();

  if (state.mode === 'practice') {
    render();
    feedback.focus({ preventScroll: true });
    const overflow =
      next.getBoundingClientRect().bottom + 16 - window.innerHeight;
    if (overflow > 0) {
      const top =
        feedback.getBoundingClientRect().top -
        document.querySelector('.site-header').offsetHeight -
        12;
      window.scrollBy(0, Math.min(overflow, top));
    }
  } else {
    const index = nextUnanswered(session);
    if (index !== -1) jump(index);
    else {
      render();
      check.focus();
    }
  }
});

previous.addEventListener('click', () => {
  const session = currentSession();
  if (session.reviewing) showResults();
  else if (session.index > 0) jump(session.index - 1);
});

next.addEventListener('click', () => {
  const session = currentSession();
  if (session.reviewing) {
    if (session.index === session.ids.length - 1) showResults();
    else jump(session.index + 1);
    return;
  }
  if (session.ids.every((id) => id in session.answers)) showResults();
  else if (session.index < session.ids.length - 1) jump(session.index + 1);
  else jump(nextUnanswered(session));
});

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    if (state.mode === button.dataset.mode) return;
    state.mode = button.dataset.mode;
    save();
    render();
  });
}

for (const button of formatButtons) {
  button.addEventListener('click', () => {
    if (state.examFormat === button.dataset.format) return;
    state.examFormat = button.dataset.format;
    save();
    render();
  });
}

elements['retry-mistakes'].addEventListener('click', () => {
  const session = currentSession();
  const ids = mistakes(session);
  if (!ids.length) return;
  const test = currentTest();
  state.sessions[test.id] = newSession(test, session, ids);
  save();
  render(true);
});
restart.addEventListener('click', () => {
  const test = currentTest();
  state.sessions[test.id] = newSession(test, currentSession());
  save();
  render(true);
});

elements.ticket.addEventListener('change', () =>
  switchTicket(elements.ticket.value),
);
elements['next-ticket'].addEventListener('click', () => {
  const tests = formats[currentFormat()];
  const index = tests.indexOf(currentTest());
  if (tests[index + 1]) switchTicket(tests[index + 1].id, true);
});
save();
render();
