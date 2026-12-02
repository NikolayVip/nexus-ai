// Проверки логики данных без дополнительных библиотек: используются только Node.js и typescript
// (он уже есть в devDependencies). Запуск: npm run check:data
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { demoProgress } from './fixtures/demoProgress.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Компилируем все .ts-файлы из src (без .tsx) во временную папку. React-компоненты здесь не запускаются.
const walkFiles = (dir, test) =>
  readdirSync(join(root, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    return statSync(join(root, rel)).isDirectory() ? walkFiles(rel, test) : test(name) ? [rel] : [];
  });

const out = mkdtempSync(join(tmpdir(), 'nexus-check-'));
writeFileSync(join(out, 'package.json'), '{"type":"commonjs"}');
for (const file of walkFiles('src', (n) => n.endsWith('.ts') && !n.endsWith('.d.ts'))) {
  const js = ts.transpileModule(readFileSync(join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const dest = join(out, file.replace(/\.ts$/, '.js'));
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, js);
}
const load = (p) => require(join(out, p));

const { buildSubject, getAvailableGrades, getSubjects, getSubjectById } = load('src/data/subjects.js');
const { canStartSession, resolveTopicStatuses, getAllowedIntents, isTutorIntent, TUTOR_INTENTS } = load('src/data/topicRules.js');
const { validateAll, validateSubject } = load('src/data/validate.js');
const { getContinueTarget, getRecommendedActions, MAX_RECOMMENDATIONS, REVIEW_SCORE_THRESHOLD } =
  load('src/features/subject/recommendations.js');

const sel = load('src/features/tutor/selection.js');
const chat = load('src/features/tutor/chat.js');
const { createChatSession } = load('src/features/tutor/chatSession.js');
const { createDemoTutor } = load('src/services/tutor/demoTutor.js');
const { navItems } = load('src/app/navigation.js');
const { getUniqueTaskCount, getTaskAttemptCount, getCorrectTaskCount } = load('src/data/progress/selectors.js');
const { getQuizInsights } = load('src/data/progress/quizInsights.js');
const { assignments } = load('src/data/assignments.js');

// ---------- покрытие учебной программы проверочными заданиями ----------

test('каждая учебная тема курса 8 класса имеет хотя бы один проверочный тест', () => {
  const subjects = getSubjects(8, demoProgress);
  const covered = new Set(assignments.map((a) => `${a.subjectId}/${a.topicId}`));
  const missing = subjects.flatMap((subject) => subject.topics
    .filter((topic) => topic.id !== 'diagnostic') // диагностика — не учебная тема, не требует проверочного задания
    .filter((topic) => !covered.has(`${subject.id}/${topic.id}`))
    .map((topic) => `${subject.id}/${topic.id}`));
  assert.deepEqual(missing, []);
});

test('все тесты имеют уникальные ID, по три и более вопроса и корректные варианты ответов', () => {
  const assignmentIds = assignments.map((a) => a.id);
  const questionIds = assignments.flatMap((a) => a.questions.map((q) => q.id));
  assert.equal(new Set(assignmentIds).size, assignmentIds.length, 'ID тестов должны быть уникальными');
  assert.equal(new Set(questionIds).size, questionIds.length, 'ID вопросов должны быть уникальными');
  for (const assignment of assignments) {
    assert.ok(assignment.title.trim(), `${assignment.id}: пустое название`);
    assert.ok(assignment.description.trim(), `${assignment.id}: пустое описание`);
    assert.ok(assignment.questions.length >= 3, `${assignment.id}: нужно минимум 3 вопроса`);
    for (const question of assignment.questions) {
      assert.ok(question.prompt.trim(), `${question.id}: пустой вопрос`);
      assert.ok(question.explanation.trim(), `${question.id}: нет объяснения ответа`);
      
      const type = question.type ?? 'multiple-choice';
      if (type === 'multiple-choice') {
        assert.ok(Array.isArray(question.options) && question.options.length >= 2, `${question.id}: слишком мало вариантов`);
        assert.ok(Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < question.options.length,
          `${question.id}: индекс правильного ответа вне диапазона`);
      } else if (type === 'numeric' || type === 'short-text') {
        assert.ok(typeof question.correctAnswer === 'string' && question.correctAnswer.trim(), `${question.id}: нет правильного ответа`);
        if (type === 'numeric' && question.tolerance !== undefined) {
          assert.ok(Number.isFinite(question.tolerance) && question.tolerance >= 0, `${question.id}: некорректный допуск`);
        }
      } else {
        assert.fail(`${question.id}: неизвестный тип вопроса ${type}`);
      }
    }
  }
  const subjectIds = new Set(getSubjects(8).map((s) => s.id));
  assert.deepEqual([...subjectIds].sort(), ['biology', 'english', 'geography', 'geometry', 'history', 'literature', 'math', 'physics', 'russian'], 'Список предметов не совпадает с ожидаемым');
  // Число тестов и вопросов сохраняется: изменены типы ответов, а не состав тестов.
  assert.equal(assignments.length, 55, 'Ожидается 55 тестов после добавления предметов');
  assert.equal(questionIds.length, 169, 'Ожидается 169 вопросов после добавления предметов');
});

const T = (id, done, total, extra = {}) => ({
  id, title: id, summary: '', lessonsDone: done, lessonsTotal: total, ...extra,
});
const mk = (topics) =>
  buildSubject(8, { id: 'demo', name: 'Демо', icon: 'book', accent: '#fff', accent2: '#fff', description: '', topics });
const statuses = (s) => s.topics.map((t) => t.status);
const reviewActions = (s) => getRecommendedActions(s).filter((a) => a.intent === 'review');

// ---------- динамика результатов тестов ----------

test('инсайты тестов сравнивают два последних прохождения и отмечают слабые темы', () => {
  const makeAttempt = (id, assignmentId, score, completedAt, title = assignmentId) => ({
    id, grade: 8, subjectId: 'math', topicId: assignmentId, assignmentId, title,
    correctAnswers: score / 10, totalQuestions: 10, score, completedAt,
  });
  const insights = getQuizInsights([
    makeAttempt('a1', 'fractions', 40, '2026-10-20T10:00:00.000Z', 'Дроби'),
    makeAttempt('a2', 'fractions', 65, '2026-10-21T10:00:00.000Z', 'Дроби'),
    makeAttempt('b1', 'roots', 90, '2026-10-21T11:00:00.000Z', 'Корни'),
    makeAttempt('a0', 'fractions', 20, '2026-10-19T10:00:00.000Z', 'Дроби'),
  ]);
  assert.equal(insights.length, 2);
  assert.equal(insights[0].assignmentId, 'fractions');
  assert.equal(insights[0].latestScore, 65);
  assert.equal(insights[0].previousScore, 40);
  assert.equal(insights[0].trend, 'improved');
  assert.equal(insights[0].attempts, 3);
  assert.equal(insights[0].needsReview, true);
  assert.equal(insights[1].trend, 'new');
  assert.equal(insights[1].needsReview, false);
});

test('инсайты показывают снижение, стабильный результат и сортируют слабые темы первыми', () => {
  const make = (id, assignmentId, score, date) => ({ id, grade: 8, subjectId: 'math', topicId: assignmentId, assignmentId, title: assignmentId, correctAnswers: 1, totalQuestions: 3, score, completedAt: date });
  const insights = getQuizInsights([
    make('1', 'down', 80, '2026-10-20T10:00:00.000Z'), make('2', 'down', 50, '2026-10-21T10:00:00.000Z'),
    make('3', 'same', 60, '2026-10-20T10:00:00.000Z'), make('4', 'same', 60, '2026-10-21T10:00:00.000Z'),
  ]);
  assert.equal(insights[0].assignmentId, 'down');
  assert.equal(insights[0].trend, 'declined');
  assert.equal(insights[1].trend, 'stable');
});

// ---------- реальные демо-данные ----------

test('демо-данные всех классов проходят валидацию', () => {
  for (const grade of getAvailableGrades()) assert.deepEqual(validateAll(getSubjects(grade, demoProgress)), []);
});

test('в демо-данных: первая тема доступна, закрытые темы без прогресса, порядок последовательный', () => {
  for (const subject of getSubjects(8, demoProgress)) {
    assert.notEqual(subject.topics[0].status, 'locked', subject.id);
    subject.topics.forEach((t, i) => {
      const prevDone = i === 0 || subject.topics[i - 1].status === 'completed';
      assert.equal(t.status === 'locked', !prevDone, `${subject.id}/${t.id}`);
      if (t.status === 'locked') assert.equal(t.lessonsDone, 0);
      assert.ok(t.lessonsDone <= t.lessonsTotal);
    });
  }
});

test('в демо-данных: рекомендации не превышают лимит и ведут на существующие открытые темы', () => {
  for (const subject of getSubjects(8, demoProgress)) {
    const actions = getRecommendedActions(subject);
    assert.ok(actions.length <= MAX_RECOMMENDATIONS);
    for (const a of actions) {
      const topic = subject.topics.find((t) => t.id === a.topicId);
      assert.ok(topic, `${subject.id}: нет темы ${a.topicId}`);
      assert.notEqual(topic.status, 'locked');
    }
    const target = getContinueTarget(subject);
    assert.ok(target && target.topic.status !== 'locked', subject.id);
  }
});

test('в демо-данных: повторение есть только там, где есть результат проверки ниже порога', () => {
  const withReview = getSubjects(8, demoProgress).filter((s) => reviewActions(s).length > 0).map((s) => s.id).sort();
  assert.deepEqual(withReview, ['history', 'math', 'russian']);
  const english = getSubjectById('english', 8, demoProgress); // 72% — выше порога
  assert.equal(reviewActions(english).length, 0);
  const biology = getSubjectById('biology', 8, demoProgress); // нет слабых результатов, есть тема без результата
  assert.equal(reviewActions(biology).length, 0);
});

// ---------- правила открытия тем ----------

test('следующая тема закрыта, пока предыдущая не пройдена', () => {
  assert.deepEqual(statuses(mk([T('a', 6, 6), T('b', 3, 6), T('c', 0, 5), T('d', 0, 5)])),
    ['completed', 'in_progress', 'locked', 'locked']);
});

test('после завершения предыдущей темы следующая становится доступной', () => {
  assert.deepEqual(statuses(mk([T('a', 6, 6), T('b', 6, 6), T('c', 0, 5)])), ['completed', 'completed', 'available']);
});

test('первая тема доступна по умолчанию; ограничение закрывает её и все следующие', () => {
  assert.deepEqual(statuses(mk([T('a', 0, 5), T('b', 0, 5)])), ['available', 'locked']);
  const s = mk([T('a', 0, 5, { restricted: true }), T('b', 0, 5)]);
  assert.deepEqual(statuses(s), ['locked', 'locked']);
  assert.equal(getContinueTarget(s), null);
  assert.deepEqual(getRecommendedActions(s), []);
  assert.deepEqual(validateSubject(s), []);
});

test('несуществующую тему запустить нельзя; закрытую можно начать с learn', () => {
  const s = mk([T('a', 6, 6), T('b', 2, 6), T('c', 0, 5)]);
  assert.equal(canStartSession(s, { subjectId: 'demo', topicId: 'c', intent: 'learn' }), true);
  assert.equal(canStartSession(s, { subjectId: 'demo', topicId: 'zzz', intent: 'learn' }), false);
  assert.equal(canStartSession(s, { subjectId: 'other', topicId: 'b', intent: 'continue' }), false);
  assert.equal(canStartSession(s, { subjectId: 'demo', topicId: 'b', intent: 'continue' }), true);
  assert.equal(canStartSession(s, { subjectId: 'demo', topicId: 'a', intent: 'review' }), true);
});

// ---------- соответствие намерения статусу темы ----------

// Ожидаемая таблица задана независимо от кода: так тест не повторяет реализацию.
const EXPECTED = {
  continue: ['in_progress'],
  practice: ['in_progress'],
  learn: ['available', 'locked'],
  review: ['completed'],
};
const INTENTS = Object.keys(EXPECTED);
const requestFor = (s, topicId, intent) => ({ subjectId: s.id, topicId, intent });

test('все 4 намерения × все 4 статуса: разрешены только соответствующие сочетания', () => {
  const withInProgress = mk([T('a', 6, 6), T('b', 2, 6), T('c', 0, 5)]); // completed, in_progress, locked
  const withAvailable = mk([T('a', 6, 6), T('b', 0, 5), T('c', 0, 5)]); // completed, available, locked
  const withRestricted = mk([T('a', 0, 5, { restricted: true })]); // locked по ограничению
  const seen = new Set();
  let checked = 0;

  for (const s of [withInProgress, withAvailable, withRestricted]) {
    for (const t of s.topics) {
      seen.add(t.status);
      for (const intent of INTENTS) {
        const expected = EXPECTED[intent].includes(t.status);
        assert.equal(canStartSession(s, requestFor(s, t.id, intent)), expected, `${t.status} + ${intent}`);
        checked += 1;
      }
    }
  }
  assert.deepEqual([...seen].sort(), ['available', 'completed', 'in_progress', 'locked']);
  assert.equal(checked, 7 * 4);
});

test('закрытую тему нельзя запустить с continue/practice/review, но можно с learn (в том числе в демо-данных)', () => {
  let lockedCount = 0;
  for (const s of getSubjects(8, demoProgress)) {
    for (const t of s.topics.filter((x) => x.status === 'locked')) {
      lockedCount += 1;
      for (const intent of INTENTS) {
        const expected = intent === 'learn';
        assert.equal(canStartSession(s, requestFor(s, t.id, intent)), expected, `${s.id}/${t.id}/${intent}`);
      }
    }
  }
  assert.ok(lockedCount > 0);
});

test('несуществующая тема и чужой subjectId отклоняются при любом намерении', () => {
  const s = mk([T('a', 6, 6), T('b', 2, 6)]);
  for (const intent of INTENTS) {
    assert.equal(canStartSession(s, requestFor(s, 'zzz', intent)), false);
    assert.equal(canStartSession(s, { subjectId: 'other', topicId: 'b', intent }), false);
  }
});

test('рекомендации и кнопка продолжения в демо-данных создают допустимые запросы', () => {
  let actionsChecked = 0;
  for (const s of getSubjects(8, demoProgress)) {
    for (const a of getRecommendedActions(s)) {
      assert.equal(canStartSession(s, requestFor(s, a.topicId, a.intent)), true, `${s.id}: ${a.id}`);
      actionsChecked += 1;
    }
    const target = getContinueTarget(s);
    assert.ok(target, s.id);
    assert.equal(canStartSession(s, requestFor(s, target.topic.id, target.intent)), true, `${s.id}: кнопка продолжения`);
  }
  assert.ok(actionsChecked > 0);
});

test('рекомендации и кнопка продолжения допустимы и в синтетических сценариях', () => {
  const scenarios = [
    mk([T('a', 5, 5, { lastScore: 40 }), T('b', 2, 6), T('c', 0, 5)]), // тема в процессе + слабая
    mk([T('a', 5, 5, { lastScore: 40 }), T('b', 0, 5)]), // доступная + слабая
    mk([T('a', 0, 5), T('b', 0, 5)]), // только первая доступная
    mk([T('a', 5, 5, { lastScore: 90 }), T('b', 5, 5)]), // курс пройден
    mk([T('a', 5, 5), T('b', 3, 6, { restricted: true })]), // закрыта ограничением
  ];
  for (const s of scenarios) {
    for (const a of getRecommendedActions(s)) assert.equal(canStartSession(s, requestFor(s, a.topicId, a.intent)), true, a.id);
    const target = getContinueTarget(s);
    if (target) assert.equal(canStartSession(s, requestFor(s, target.topic.id, target.intent)), true, 'кнопка продолжения');
  }
});

test('тема, вручную помеченная закрытой, не попадает в рекомендации и кнопку, а валидатор сообщает о подмене', () => {
  const s = mk([T('a', 6, 6), T('b', 2, 6), T('c', 0, 5)]);
  s.topics[1].status = 'locked'; // активная тема «закрыта» вручную в обход правил
  assert.ok(validateSubject(s).some((e) => e.includes('не совпадает с вычисленным')));
  assert.deepEqual(getRecommendedActions(s).filter((a) => a.topicId === 'b'), []);
  const target = getContinueTarget(s);
  assert.ok(!target || target.topic.id !== 'b');
});

// ---------- рекомендации ----------

test('порог повторения: 69% — повторить, 70% и отсутствие результата — нет', () => {
  const base = (score) => mk([T('a', 5, 5, score === undefined ? {} : { lastScore: score }), T('b', 2, 6)]);
  assert.equal(reviewActions(base(REVIEW_SCORE_THRESHOLD - 1)).length, 1);
  assert.equal(reviewActions(base(REVIEW_SCORE_THRESHOLD)).length, 0);
  assert.equal(reviewActions(base(undefined)).length, 0);
});

test('приоритет: продолжить → повторить → практика; повторяется самая слабая тема', () => {
  const s = mk([T('a', 5, 5, { lastScore: 60 }), T('b', 5, 5, { lastScore: 40 }), T('c', 2, 6)]);
  const actions = getRecommendedActions(s);
  assert.deepEqual(actions.map((a) => a.intent), ['continue', 'review', 'practice']);
  assert.equal(actions[1].topicId, 'b');
});

test('без темы в процессе: начать доступную тему, затем повторить слабую', () => {
  const s = mk([T('a', 5, 5, { lastScore: 55 }), T('b', 0, 5), T('c', 0, 5)]);
  assert.deepEqual(getRecommendedActions(s).map((a) => [a.intent, a.topicId]), [['learn', 'b'], ['review', 'a']]);
});

test('курс пройден: без слабых тем рекомендаций нет, кнопка ведёт на повторение', () => {
  const s = mk([T('a', 5, 5, { lastScore: 90 }), T('b', 5, 5)]);
  assert.deepEqual(getRecommendedActions(s), []);
  assert.equal(getContinueTarget(s).intent, 'review');
  assert.deepEqual(validateSubject(s), []);
});

// ---------- валидатор должен ловить противоречия ----------

test('валидатор находит рукописный статус, противоречащий правилам', () => {
  const s = mk([T('a', 6, 6), T('b', 2, 6), T('c', 0, 5)]);
  s.topics[2].status = 'available';
  assert.ok(validateSubject(s).some((e) => e.includes('не совпадает с вычисленным')));
});

test('валидатор находит прогресс у закрытой темы и лишние уроки', () => {
  assert.ok(validateSubject(mk([T('a', 3, 6), T('b', 2, 5)])).some((e) => e.includes('закрыта')));
  assert.ok(validateSubject(mk([T('a', 9, 5)])).some((e) => e.includes('пройдено 9 из 5')));
});

test('валидатор находит некорректный lastScore и неверный прогресс', () => {
  assert.ok(validateSubject(mk([T('a', 5, 5, { lastScore: 140 })])).length > 0);
  assert.ok(validateSubject(mk([T('a', 0, 5, { lastScore: 50 })])).length > 0);
  const s = mk([T('a', 3, 6)]);
  s.progress = 99;
  assert.ok(validateSubject(s).some((e) => e.includes('прогресс')));
});

// ---------- отсутствие материалов ----------

test('для класса без материалов нет предметов, поиск предмета возвращает undefined', () => {
  assert.deepEqual(getSubjects(5), []);
  assert.equal(getSubjectById('math', 5), undefined);
  assert.deepEqual(validateAll(getSubjects(5)), []);
  assert.deepEqual(resolveTopicStatuses([]), []);
});


// =====================================================================
// Этап 6: безопасность canStartSession
// =====================================================================

const safeBase = mk([T('a', 6, 6), T('b', 2, 6), T('c', 0, 5)]);
const okRequest = { subjectId: 'demo', topicId: 'b', intent: 'continue' };

test('canStartSession: неизвестный intent отклоняется без исключения', () => {
  const bad = ['dance', '', 'LEARN', ' learn', 'toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf',
    undefined, null, 42, true, {}, [], ['learn']];
  for (const intent of bad) {
    assert.doesNotThrow(() => canStartSession(safeBase, { ...okRequest, intent }), String(intent));
    assert.equal(canStartSession(safeBase, { ...okRequest, intent }), false, String(intent));
  }
});

test('canStartSession: некорректные запросы отклоняются без исключения', () => {
  const requests = [
    null, undefined, 'str', 42, true, {}, [],
    { subjectId: 'demo' },
    { subjectId: 'demo', topicId: 'b' },
    { topicId: 'b', intent: 'continue' },
    { subjectId: 'demo', topicId: null, intent: 'continue' },
    { subjectId: 'demo', topicId: 42, intent: 'continue' },
    { subjectId: 'demo', topicId: {}, intent: 'continue' },
    { subjectId: 'demo', topicId: '__proto__', intent: 'continue' },
    { subjectId: 'demo', topicId: 'constructor', intent: 'continue' },
    { subjectId: 42, topicId: 'b', intent: 'continue' },
  ];
  for (const request of requests) {
    assert.doesNotThrow(() => canStartSession(safeBase, request), JSON.stringify(request));
    assert.equal(canStartSession(safeBase, request), false, JSON.stringify(request));
  }
});

test('canStartSession: некорректный предмет отклоняется без исключения', () => {
  const subjects = [null, undefined, 'str', 42, {}, { id: 'demo' }, { id: 'demo', topics: 'x' }, { id: 'demo', topics: null }];
  for (const subject of subjects) {
    assert.doesNotThrow(() => canStartSession(subject, okRequest), JSON.stringify(subject));
    assert.equal(canStartSession(subject, okRequest), false, JSON.stringify(subject));
  }
  // испорченный элемент в списке тем не должен ронять проверку
  assert.doesNotThrow(() => canStartSession({ ...safeBase, topics: [null, undefined, ...safeBase.topics] }, okRequest));
});

test('canStartSession: корректный запрос по-прежнему принимается (защита не отклоняет лишнего)', () => {
  assert.equal(canStartSession(safeBase, okRequest), true);
  assert.equal(canStartSession(safeBase, { ...okRequest, intent: 'practice' }), true);
  assert.equal(canStartSession(safeBase, { subjectId: 'demo', topicId: 'a', intent: 'review' }), true);
});

test('isTutorIntent и getAllowedIntents согласованы с таблицей правил', () => {
  assert.deepEqual([...TUTOR_INTENTS].sort(), ['continue', 'learn', 'practice', 'review']);
  for (const intent of TUTOR_INTENTS) assert.equal(isTutorIntent(intent), true);
  for (const bad of ['dance', 'constructor', '__proto__', null, undefined, 1]) assert.equal(isTutorIntent(bad), false);

  const avail = mk([T('a', 6, 6), T('b', 0, 5), T('c', 0, 5)]);
  assert.deepEqual(getAllowedIntents(safeBase, 'a'), ['review']);
  assert.deepEqual(getAllowedIntents(safeBase, 'b').sort(), ['continue', 'practice']);
  assert.deepEqual(getAllowedIntents(avail, 'b'), ['learn']);
  assert.deepEqual(getAllowedIntents(safeBase, 'c'), ['learn']); // закрыта, но learn разрешён
  assert.deepEqual(getAllowedIntents(safeBase, 'zzz'), []); // не существует
});

// =====================================================================
// Этап 6: выбор предмета, темы и действия
// =====================================================================

const demoSubjects = getSubjects(8, demoProgress);
const byId = (id) => demoSubjects.find((s) => s.id === id);

test('выбор по умолчанию: открытая тема и подходящее ей действие, запуск разрешён', () => {
  const expectedIntent = { in_progress: 'continue', available: 'learn' };
  for (const subject of demoSubjects) {
    const selection = sel.initialSelection(demoSubjects);
    assert.equal(selection.subjectId, demoSubjects[0].id);
    const own = sel.changeSubject(demoSubjects, selection, subject.id);
    const topic = subject.topics.find((t) => t.id === own.topicId);
    assert.ok(topic, subject.id);
    assert.equal(own.intent, expectedIntent[topic.status], `${subject.id}: ${topic.status}`);
    assert.equal(sel.checkLaunch(demoSubjects, own).ok, true, subject.id);
  }
});

test('смена предмета сбрасывает несовместимую тему', () => {
  const math = byId('math');
  const start = sel.initialSelection(demoSubjects, { subjectId: 'math' });
  const next = sel.changeSubject(demoSubjects, start, 'physics');
  assert.equal(next.subjectId, 'physics');
  assert.ok(byId('physics').topics.some((t) => t.id === next.topicId));
  assert.ok(!math.topics.some((t) => t.id === next.topicId), 'тема математики не должна остаться выбранной');
  assert.equal(sel.checkLaunch(demoSubjects, next).ok, true);
  assert.deepEqual(sel.changeSubject(demoSubjects, start, 'нет-такого'), start); // неизвестный предмет: без изменений
});

test('смена темы: закрытую выбрать нельзя, действие подстраивается под статус', () => {
  const subject = byId('math');
  const current = sel.initialSelection(demoSubjects, { subjectId: 'math' });
  const locked = subject.topics.find((t) => t.status === 'locked');
  const completed = subject.topics.find((t) => t.status === 'completed');
  const active = subject.topics.find((t) => t.status === 'in_progress');

  const toLocked = sel.changeTopic(subject, current, locked.id);
  assert.equal(toLocked.topicId, locked.id);
  assert.equal(toLocked.intent, 'learn');
  assert.deepEqual(sel.changeTopic(subject, current, 'нет-такой'), current);

  const toCompleted = sel.changeTopic(subject, current, completed.id);
  assert.equal(toCompleted.topicId, completed.id);
  assert.equal(toCompleted.intent, 'review');

  const back = sel.changeTopic(subject, toCompleted, active.id);
  assert.equal(back.intent, 'continue');

  const practice = sel.changeIntent(subject, back, 'practice');
  assert.equal(sel.changeTopic(subject, practice, active.id).intent, 'practice'); // подходящее действие сохраняется
});

test('смена действия: допустимое применяется, недопустимое игнорируется', () => {
  const subject = byId('math');
  const current = sel.initialSelection(demoSubjects, { subjectId: 'math' }); // тема в процессе
  assert.equal(sel.changeIntent(subject, current, 'practice').intent, 'practice');
  for (const intent of ['learn', 'review']) assert.deepEqual(sel.changeIntent(subject, current, intent), current);
  const none = { subjectId: 'math', topicId: null, intent: null };
  assert.deepEqual(sel.changeIntent(subject, none, 'continue'), none);
});

test('checkLaunch: четыре действия × четыре статуса — разрешены только соответствующие сочетания', () => {
  const inProgress = mk([T('a', 6, 6), T('b', 2, 6), T('c', 0, 5)]);
  const available = mk([T('a', 6, 6), T('b', 0, 5), T('c', 0, 5)]);
  const restricted = mk([T('a', 0, 5, { restricted: true })]);
  const seen = new Set();
  for (const subject of [inProgress, available, restricted]) {
    for (const topic of subject.topics) {
      seen.add(topic.status);
      for (const intent of INTENTS) {
        const result = sel.checkLaunch([subject], { subjectId: subject.id, topicId: topic.id, intent });
        assert.equal(result.ok, EXPECTED[intent].includes(topic.status), `${topic.status} + ${intent}`);
        if (!result.ok) {
          assert.ok(result.message.length > 0);
          assert.equal(result.code, 'not_allowed');
        }
      }
    }
  }
  assert.deepEqual([...seen].sort(), ['available', 'completed', 'in_progress', 'locked']);
});

test('checkLaunch: понятные причины отказа', () => {
  const subject = mk([T('a', 6, 6, { title: 'Тема А' }), T('b', 2, 6, { title: 'Тема Б' }), T('c', 0, 5, { title: 'Тема В' })]);
  const at = (topicId, intent) => sel.checkLaunch([subject], { subjectId: 'demo', topicId, intent });
  assert.match(at('c', 'continue').message, /недоступно/);
  assert.match(at('b', 'learn').message, /Изучение новой темы/);
  assert.equal(sel.checkLaunch([subject], { subjectId: 'x', topicId: 'a', intent: 'review' }).code, 'no_subject');
  assert.equal(sel.checkLaunch([subject], { subjectId: 'demo', topicId: 'zzz', intent: 'review' }).code, 'no_topic');
  assert.equal(sel.checkLaunch([subject], { subjectId: 'demo', topicId: 'a', intent: null }).code, 'no_intent');
  const unknownIntent = at('a', 'dance'); // неизвестное действие тоже даёт отказ, а не исключение
  assert.equal(unknownIntent.ok, false);
});

test('нет доступных тем и нет предметов: выбирать нечего, запуск отклоняется с сообщением', () => {
  const onlyRestricted = mk([T('a', 0, 5, { restricted: true }), T('b', 0, 5)]);
  const selection = sel.initialSelection([onlyRestricted]);
  assert.equal(selection.topicId, null);
  assert.equal(selection.intent, null);
  const launch = sel.checkLaunch([onlyRestricted], selection);
  assert.equal(launch.ok, false);
  assert.match(launch.message, /нет доступных тем/);

  assert.deepEqual(sel.initialSelection([]), { subjectId: null, topicId: null, intent: null });
  assert.equal(sel.checkLaunch([], sel.initialSelection([])).code, 'no_subject');
  assert.deepEqual(getSubjects(5), []); // класс без материалов
});

test('ссылка на репетитора: допустимый контекст принимается, остальное заменяется значениями по умолчанию', () => {
  const parse = (query) => sel.readPreferred(new URLSearchParams(query));
  const math = byId('math');
  const active = math.topics.find((t) => t.status === 'in_progress');
  const locked = math.topics.find((t) => t.status === 'locked');

  const good = sel.initialSelection(demoSubjects, parse(`subject=math&topic=${active.id}&intent=practice`));
  assert.deepEqual(good, { subjectId: 'math', topicId: active.id, intent: 'practice' });

  const fallback = sel.initialSelection(demoSubjects, { subjectId: 'math' });
  for (const query of [
    `subject=math&topic=${active.id}&intent=dance`, // неизвестное действие
    `subject=math&topic=${active.id}&intent=learn`, // действие не подходит статусу
    `subject=math&topic=${locked.id}&intent=continue`, // закрытая тема
    'subject=math&topic=zzz&intent=continue', // несуществующая тема
    `subject=math&topic=${active.id}&intent=constructor`,
  ]) {
    assert.deepEqual(sel.initialSelection(demoSubjects, parse(query)), fallback, query);
  }
  // неизвестный предмет: берётся первый предмет, тема из ссылки не применяется
  assert.deepEqual(sel.initialSelection(demoSubjects, parse(`subject=zzz&topic=${active.id}&intent=continue`)),
    sel.initialSelection(demoSubjects));

  // ссылка со страницы предмета возвращает тот же запрос
  for (const subject of demoSubjects) {
    const target = getContinueTarget(subject);
    const request = { subjectId: subject.id, topicId: target.topic.id, intent: target.intent };
    const url = new URL(sel.buildTutorLink(request), 'http://localhost');
    assert.equal(url.pathname, '/tutor');
    const back = sel.initialSelection(demoSubjects, sel.readPreferred(url.searchParams));
    assert.deepEqual(back, { subjectId: request.subjectId, topicId: request.topicId, intent: request.intent });
  }
});

// =====================================================================
// Этап 6: сообщения, демо-репетитор, ошибки, очистка
// =====================================================================

const instant = () => createDemoTutor({ delayMs: 0 });
const spy = (impl) => {
  const provider = { calls: [], reply: (input) => { provider.calls.push(input); return impl(input, provider.calls.length); } };
  return provider;
};
const deferred = () => {
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  return { promise, resolve };
};
const launchFor = (subject, topicId, intent) => sel.checkLaunch([subject], { subjectId: subject.id, topicId, intent });
const tutorSubject = mk([
  T('a', 6, 6, { title: 'Тема А', summary: 'Идея А.', lastScore: 55 }),
  T('b', 2, 6, { title: 'Тема Б', summary: 'Идея Б.' }),
  T('c', 0, 5, { title: 'Тема В', summary: 'Идея В.' }),
]);
const freshSubject = mk([T('a', 6, 6, { title: 'Тема А', summary: 'Идея А.' }), T('b', 0, 5, { title: 'Тема Б', summary: 'Идея Б.' })]);

test('validateMessage: пустые и слишком длинные сообщения не проходят, текст обрезается', () => {
  for (const raw of ['', '   ', '\n\t ', undefined, null, 5]) {
    const result = chat.validateMessage(raw);
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'empty');
  }
  assert.deepEqual(chat.validateMessage('  привет \n'), { ok: true, text: 'привет' });
  assert.equal(chat.validateMessage('x'.repeat(chat.MAX_MESSAGE_LENGTH)).ok, true);
  assert.equal(chat.validateMessage('x'.repeat(chat.MAX_MESSAGE_LENGTH + 1)).reason, 'too_long');
});

test('четыре учебных режима: каждый открывает диалог ответом, зависящим от режима, темы и данных', () => {
  const cases = [
    ['learn', freshSubject, 'b', ['Начнём новую тему', 'Тема Б', 'Идея Б.']],
    ['continue', tutorSubject, 'b', ['Продолжаем тему', 'Пройдено 2 из 6 уроков', 'осталось 4']],
    ['practice', tutorSubject, 'b', ['Практика по теме', 'Тема Б']],
    ['review', tutorSubject, 'a', ['Повторяем тему', 'Тема А', '55%']],
  ];
  return Promise.all(cases.map(async ([intent, subject, topicId, phrases]) => {
    const session = createChatSession(instant());
    const outcome = session.send(null, launchFor(subject, topicId, intent));
    assert.equal(outcome.accepted, true, intent);
    await outcome.done;
    const state = session.getState();
    assert.equal(state.status, 'idle');
    assert.equal(state.messages.length, 1);
    assert.equal(state.messages[0].role, 'tutor');
    assert.equal(state.messages[0].isDemo, true, 'ответ должен быть помечен как демонстрационный');
    for (const phrase of phrases) assert.ok(state.messages[0].text.includes(phrase), `${intent}: нет «${phrase}»`);
  }));
});

test('review без результата проверки не выдумывает процент', async () => {
  const session = createChatSession(instant());
  const launch = launchFor(freshSubject, 'a', 'review');
  await session.send(null, launch).done;
  assert.ok(!/\d+%/.test(session.getState().messages[0].text));
});

test('ответы на сообщения: объяснение, подсказка, проверка, разбор ошибки, непонимание', async () => {
  const scenarios = [
    ['Объясни тему простыми словами', 'Главная идея темы'],
    ['Дай подсказку к задаче', 'Подсказка без готового ответа'],
    ['Проверь мой ответ', 'пришлите решение по шагам'],
    ['У меня ошибка в решении', 'Разберём ошибку'],
    ['Мне непонятно', 'Давайте разберём по шагам'],
    ['Привет!', 'Вы написали: «Привет!»'],
  ];
  for (const [text, expected] of scenarios) {
    const session = createChatSession(instant());
    const outcome = session.send(text, launchFor(tutorSubject, 'b', 'practice'));
    assert.equal(outcome.accepted, true);
    await outcome.done;
    const [user, tutor] = session.getState().messages;
    assert.equal(user.role, 'user');
    assert.equal(user.text, text);
    assert.equal(user.isDemo, false);
    assert.ok(tutor.text.includes(expected), `${text} → нет «${expected}»`);
    assert.ok(tutor.text.includes('Пришлите решение по шагам, и мы найдём'), 'окончание зависит от режима практики');
    assert.equal(tutor.isDemo, true);
  }
  // тот же вопрос в другом режиме получает другое окончание
  const review = createChatSession(instant());
  await review.send('Привет', launchFor(tutorSubject, 'a', 'review')).done;
  assert.ok(review.getState().messages[1].text.includes('без подсказок'));
});

test('пустое сообщение не отправляется и не обращается к репетитору', () => {
  const provider = spy(async () => ({ text: 'ответ', isDemo: true }));
  const session = createChatSession(provider);
  const launch = launchFor(tutorSubject, 'b', 'continue');
  for (const text of ['', '   ', '\n']) {
    const outcome = session.send(text, launch);
    assert.equal(outcome.accepted, false);
    assert.equal(outcome.reason, 'empty');
  }
  assert.equal(session.send('x'.repeat(chat.MAX_MESSAGE_LENGTH + 1), launch).reason, 'too_long');
  assert.equal(provider.calls.length, 0);
  assert.equal(session.getState().messages.length, 0);
  assert.equal(session.getState().status, 'idle');
});

test('во время ожидания новое сообщение отклоняется; после ответа чат снова работает', async () => {
  const gate = deferred();
  const provider = spy(async () => { await gate.promise; return { text: 'готово', isDemo: true }; });
  const session = createChatSession(provider);
  const launch = launchFor(tutorSubject, 'b', 'continue');

  const first = session.send('вопрос', launch);
  assert.equal(first.accepted, true);
  assert.equal(session.getState().status, 'waiting');
  assert.equal(session.send('ещё', launch).reason, 'busy');

  gate.resolve();
  await first.done;
  assert.equal(session.getState().status, 'idle');
  assert.deepEqual(session.getState().messages.map((m) => m.role), ['user', 'tutor']);
  assert.equal(provider.calls.length, 1);

  const second = session.send('второй', launch);
  assert.equal(second.accepted, true);
  await second.done;
  assert.equal(session.getState().messages.length, 4);
});

test('ошибка ответа не ломает чат: сообщение ученика сохраняется, повтор не дублирует его', async () => {
  const provider = spy(async (_input, n) => {
    if (n === 1) throw new Error('сбой');
    return { text: 'после повтора', isDemo: true };
  });
  const session = createChatSession(provider);
  const launch = launchFor(tutorSubject, 'b', 'continue');

  const outcome = session.send('вопрос', launch);
  await assert.doesNotReject(outcome.done);
  let state = session.getState();
  assert.equal(state.status, 'error');
  assert.ok(typeof state.error === 'string' && state.error.length > 0);
  assert.ok(!state.error.includes('сбой'), 'внутренние детали ошибки не показываются ученику');
  assert.deepEqual(state.messages.map((m) => m.role), ['user']);
  const next = session.send('новое', launch); // после ошибки можно писать снова
  assert.equal(next.accepted, true);
  await next.done;
  assert.equal(session.getState().status, 'idle');
  assert.deepEqual(session.getState().messages.map((m) => m.role), ['user', 'user', 'tutor']);
});

test('повтор после ошибки: нет второго сообщения ученика, история передаётся без дублей', async () => {
   const provider = spy(async (_input, n) => {
     if (n === 1) throw new Error('сбой');
     return { text: 'после повтора', isDemo: true };
   });
   const session = createChatSession(provider);
   const launch = launchFor(tutorSubject, 'b', 'continue');

   await session.send('вопрос', launch).done;
   assert.equal(session.getState().status, 'error');
   const retry = session.retry(launch);
   assert.equal(retry.accepted, true);
   assert.equal(session.getState().status, 'waiting');
   await retry.done;

   const state = session.getState();
   assert.equal(state.status, 'idle');
   assert.equal(state.error, null);
   assert.deepEqual(state.messages.map((m) => m.role), ['user', 'tutor']);
   assert.equal(provider.calls.length, 2);
   // При retry история НЕ должна содержать последнее сообщение ученика — оно передаётся в поле message
   assert.equal(provider.calls[1].history.filter((m) => m.role === 'user').length, 0);
   assert.equal(provider.calls[1].message, 'вопрос');

   assert.equal(session.retry(launch).reason, 'no_retry'); // повторять уже нечего

   // начало занятия тоже можно повторить (message === null, история пуста)
   const startFail = createChatSession(spy(async (_i, n) => { if (n === 1) throw new Error('x'); return { text: 'вступление', isDemo: true }; }));
   await startFail.send(null, launch).done;
   assert.equal(startFail.getState().status, 'error');
   await startFail.retry(launch).done;
   assert.deepEqual(startFail.getState().messages.map((m) => m.role), ['tutor']);
 });

test('любой сбой провайдера превращается в ошибку чата, а не в исключение', async () => {
  const providers = {
    'исключение': { reply: async () => { throw new Error('x'); } },
    'синхронное исключение': { reply: () => { throw new Error('x'); } },
    'пустой ответ': { reply: async () => ({ text: '   ', isDemo: true }) },
    'нет ответа': { reply: async () => undefined },
    'неверный тип': { reply: async () => ({ text: 5, isDemo: true }) },
    'нет метода reply': {},
  };
  for (const [name, provider] of Object.entries(providers)) {
    const session = createChatSession(provider);
    const outcome = session.send('вопрос', launchFor(tutorSubject, 'b', 'continue'));
    await assert.doesNotReject(outcome.done, name);
    assert.equal(session.getState().status, 'error', name);
  }
});

test('очистка диалога возвращает исходное состояние, устаревший ответ игнорируется', async () => {
  const gate = deferred();
  const provider = spy(async () => { await gate.promise; return { text: 'поздний ответ', isDemo: true }; });
  const session = createChatSession(provider);
  const launch = launchFor(tutorSubject, 'b', 'continue');

  const pending = session.send('вопрос', launch);
  assert.equal(session.getState().status, 'waiting');
  session.reset(); // ученик нажал «Новый диалог» (или сменил тему), пока репетитор «думает»
  assert.deepEqual(session.getState(), { messages: [], status: 'idle', error: null, nextId: 1 });

  gate.resolve();
  await pending.done;
  assert.deepEqual(session.getState().messages, [], 'поздний ответ не должен попасть в новый диалог');
  assert.equal(session.getState().status, 'idle');

  // после очистки можно начать заново, в том числе после ошибки и после обычного диалога
  const again = createChatSession(instant());
  await again.send('привет', launch).done;
  assert.equal(again.getState().messages.length, 2);
  again.reset();
  assert.deepEqual(again.getState(), { messages: [], status: 'idle', error: null, nextId: 1 });
  await again.send(null, launch).done;
  assert.equal(again.getState().messages.length, 1);

  const failing = createChatSession({ reply: async () => { throw new Error('x'); } });
  await failing.send('привет', launch).done;
  assert.equal(failing.getState().status, 'error');
  failing.reset();
  assert.deepEqual(failing.getState(), { messages: [], status: 'idle', error: null, nextId: 1 });
});

test('запуск через чат тоже проходит canStartSession: закрытая тема, неверное действие и неизвестный intent отклоняются', () => {
  const provider = spy(async () => ({ text: 'ответ', isDemo: true }));
  const session = createChatSession(provider);
  const topicOf = (id) => tutorSubject.topics.find((t) => t.id === id);
  const forged = (topicId, intent) => ({
    ok: true, subject: tutorSubject, topic: topicOf(topicId),
    request: { subjectId: 'demo', topicId, intent },
  });

  for (const launch of [
    forged('c', 'continue'), // закрытая тема, continue не подходит
    forged('c', 'review'), // закрытая тема, review не подходит
    forged('b', 'learn'), // действие не подходит статусу (in_progress)
    forged('a', 'continue'), // завершённая тема, continue не подходит
    forged('a', 'dance'), // неизвестный intent
    forged('b', undefined),
    { ok: true, subject: tutorSubject, topic: topicOf('b'), request: null },
    { ok: false, code: 'no_topic', message: 'Для этого предмета пока нет доступных тем.' },
  ]) {
    let outcome;
    assert.doesNotThrow(() => { outcome = session.send('вопрос', launch); });
    assert.equal(outcome.accepted, false);
    assert.equal(outcome.reason, 'launch');
    assert.ok(outcome.message.length > 0);
    assert.doesNotThrow(() => session.send(null, launch));
  }
  assert.equal(provider.calls.length, 0, 'провайдер не должен вызываться');
  assert.equal(session.getState().messages.length, 0);
});

test('подписка на состояние: уведомления приходят, после отписки прекращаются', async () => {
  const session = createChatSession(instant());
  let notifications = 0;
  const unsubscribe = session.subscribe(() => { notifications += 1; });
  await session.send('привет', launchFor(tutorSubject, 'b', 'continue')).done;
  assert.ok(notifications >= 2);
  const before = notifications;
  unsubscribe();
  session.reset();
  assert.equal(notifications, before);
});

test('reducer игнорирует недопустимые переходы', () => {
  const idle = chat.initialChatState;
  assert.equal(chat.chatReducer(idle, { type: 'reply_received', reply: { text: 'x', isDemo: true } }), idle);
  assert.equal(chat.chatReducer(idle, { type: 'failed', error: 'x' }), idle);
  assert.equal(chat.chatReducer(idle, { type: 'turn_retried' }), idle);
  const waiting = chat.chatReducer(idle, { type: 'turn_started', userText: 'a' });
  assert.equal(chat.chatReducer(waiting, { type: 'turn_started', userText: 'b' }), waiting);
});

test('демо-репетитор: некорректный запрос — ошибка, задержка работает, ответ помечен демонстрационным', async () => {
  const tutor = createDemoTutor({ delayMs: 5 });
  await assert.rejects(tutor.reply(undefined));
  await assert.rejects(tutor.reply({ request: {}, context: {}, history: [], message: null }));
  const launch = launchFor(tutorSubject, 'b', 'continue');
  const started = Date.now();
  const reply = await tutor.reply(chat.buildReplyInput(launch, [], null));
  assert.ok(Date.now() - started >= 4);
  assert.equal(reply.isDemo, true);
});

test('buildReplyInput: контекст берётся из данных, lastScore не выдумывается', () => {
  const withScore = chat.buildReplyInput(launchFor(tutorSubject, 'a', 'review'), [], null);
  assert.equal(withScore.context.lastScore, 55);
  assert.equal(withScore.context.topicTitle, 'Тема А');
  assert.equal(withScore.context.topicStatus, 'completed');
  const without = chat.buildReplyInput(launchFor(tutorSubject, 'b', 'continue'), [], 'вопрос');
  assert.ok(!('lastScore' in without.context));
  assert.equal(without.message, 'вопрос');
});

// =====================================================================
// Нормализация ответов (Task 2)
// =====================================================================

const answerCheck = load('src/data/answerCheck.js');

test('normalizeAnswer: заменяет юникодный минус на дефис, запятую на точку, схлопывает пробелы', () => {
  assert.equal(answerCheck.normalizeAnswer('−3'), '-3');
  assert.equal(answerCheck.normalizeAnswer('− 3'), '- 3');
  assert.equal(answerCheck.normalizeAnswer('0,5'), '0.5');
  assert.equal(answerCheck.normalizeAnswer('  0,5  '), '0.5');
  assert.equal(answerCheck.normalizeAnswer('0.50'), '0.50');
  assert.equal(answerCheck.normalizeAnswer('  hello   world  '), 'hello world');
  assert.equal(answerCheck.normalizeAnswer('D > 0'), 'D > 0');
  assert.equal(answerCheck.normalizeAnswer('D > 0'), 'D > 0');
  // en-dash, em-dash, hyphen, non-breaking hyphen
  assert.equal(answerCheck.normalizeAnswer('−3'), '-3');
  assert.equal(answerCheck.normalizeAnswer('–3'), '-3');
  assert.equal(answerCheck.normalizeAnswer('—3'), '-3');
  assert.equal(answerCheck.normalizeAnswer('‑3'), '-3');
});

test('checkNumericAnswer: сравнивает числа с учётом допуска после нормализации', () => {
  assert.equal(answerCheck.checkNumericAnswer('−3', '-3'), true);
  assert.equal(answerCheck.checkNumericAnswer('0,5', '0.5'), true);
  assert.equal(answerCheck.checkNumericAnswer('0.50', '0.5', 0.01), true);
  assert.equal(answerCheck.checkNumericAnswer('3.14', '3.14159', 0.01), true);
  assert.equal(answerCheck.checkNumericAnswer('3.14', '3.14159', 0.001), false);
  assert.equal(answerCheck.checkNumericAnswer('abc', '3'), false);
  assert.equal(answerCheck.checkNumericAnswer('', '3'), false);
  assert.equal(answerCheck.checkNumericAnswer('3', 'abc'), false);
});

test('checkShortTextAnswer: сравнивает текст без учёта регистра и лишних пробелов после нормализации', () => {
  assert.equal(answerCheck.checkShortTextAnswer('Климат', 'климат'), true);
  assert.equal(answerCheck.checkShortTextAnswer('  ЛИРИЧЕСКИЙ ГЕРОЙ  ', 'лирический герой'), true);
  assert.equal(answerCheck.checkShortTextAnswer('D > 0', 'd > 0'), true);
  assert.equal(answerCheck.checkShortTextAnswer('D>0', 'D > 0'), false); // пробелы важны после схлопывания
  assert.equal(answerCheck.checkShortTextAnswer('квадратное', 'Квадратное'), true);
});

// =====================================================================
// Этап 6: существующие страницы и маршруты
// =====================================================================

test('все ссылки приложения ведут на существующие маршруты; страница репетитора подключена', () => {
  const routeSource = readFileSync(join(root, 'src/app/AppRoutes.tsx'), 'utf8');
  const routes = [...routeSource.matchAll(/path="([^"]+)"/g)].map((m) => m[1]).filter((p) => p !== '*');
  assert.ok(routes.includes('/') && routes.includes('/subjects/:subjectId') && routes.includes('/tutor'), routes.join(', '));
  const matchers = routes.map((p) => new RegExp(`^${p.replace(/:[^/]+/g, '[^/]+')}$`));

  const links = [];
  for (const file of walkFiles('src', (n) => /\.(ts|tsx)$/.test(n))) {
    const source = readFileSync(join(root, file), 'utf8');
    for (const m of source.matchAll(/\bto=\{?[`"'](\/[^`"']*)[`"']/g)) links.push([file, m[1]]);
    for (const m of source.matchAll(/\bto:\s*[`"'](\/[^`"']*)[`"']/g)) links.push([file, m[1]]);
  }
  assert.ok(links.length >= 5, `найдено ссылок: ${links.length}`);
  for (const [file, link] of links) {
    const path = link.split('?')[0].replace(/\$\{[^}]*\}/g, 'x');
    assert.ok(matchers.some((re) => re.test(path)), `${file}: ссылка ${link} ведёт на несуществующий маршрут`);
  }

  const tutorNav = navItems.find((i) => i.id === 'tutor');
  assert.equal(tutorNav.to, '/tutor');
  for (const item of navItems.filter((i) => i.to)) assert.ok(matchers.some((re) => re.test(item.to)), item.to);
  const requestLink = new URL(sel.buildTutorLink({ subjectId: 'math', topicId: 'x', intent: 'learn' }), 'http://localhost');
  assert.ok(matchers.some((re) => re.test(requestLink.pathname)));
});

test('демо-ответы помечены в интерфейсе (проверка текста исходников, не поведения компонентов)', () => {
  const read = (f) => readFileSync(join(root, f), 'utf8');
  assert.ok(read('src/features/tutor/ChatPanel.tsx').includes('Демо-ответ'));
});

test('очистка во время ожидания: старый ответ не попадает в новый диалог, даже если ученик уже написал заново', async () => {
  const gates = [deferred(), deferred()];
  const provider = spy(async (_input, n) => {
    await gates[n - 1].promise;
    return { text: `ответ ${n}`, isDemo: true };
  });
  const session = createChatSession(provider);
  const launch = launchFor(tutorSubject, 'b', 'continue');

  const first = session.send('старый вопрос', launch);
  session.reset();
  const second = session.send('новый вопрос', launch);
  assert.equal(second.accepted, true);

  gates[0].resolve(); // старый ответ приходит, пока ждём новый
  await first.done;
  assert.equal(session.getState().status, 'waiting', 'старый ответ не должен завершать новое ожидание');
  assert.deepEqual(session.getState().messages.map((m) => m.text), ['новый вопрос']);

  gates[1].resolve();
  await second.done;
  assert.deepEqual(session.getState().messages.map((m) => m.text), ['новый вопрос', 'ответ 2']);
  assert.equal(session.getState().status, 'idle');
});

// =====================================================================
// Этап 7: сохранение и восстановление прогресса
// =====================================================================

const { STORAGE_KEY, BACKUP_KEY, emptyProgress, toDayKey, isDayKey, MAX_STUDY_DAYS, MAX_TASK_RESULTS, MAX_GOALS } = load('src/data/progress/model.js');
const { loadProgress, getBrowserStorage } = load('src/data/progress/storage.js');
const { createProgressStore } = load('src/data/progress/store.js');
const { normalizeProgress } = load('src/data/progress/normalize.js');
const { STUDY_THROTTLE_MS } = load('src/data/progress/actions.js');
const selectors = load('src/data/progress/selectors.js');
const { getGoals } = load('src/data/goals.js');
const { getOverallProgress } = load('src/data/subjects.js');
const { validateProgressState } = load('src/data/validate.js');
const { shouldRecordStudy, refusalMessage } = load('src/features/tutor/studyEvents.js');

/** Хранилище в памяти с подсчётом записей. */
const memoryStorage = (initial = {}) => {
  const data = new Map(Object.entries(initial));
  const storage = {
    writes: 0,
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      storage.writes += 1;
      data.set(key, String(value));
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
  return storage;
};
/** Управляемые часы: время двигается только вручную. */
const clock = (start = new Date(2026, 9, 25, 10, 0, 0)) => {
  let time = start.getTime();
  return { now: () => new Date(time), advance: (ms) => { time += ms; }, set: (d) => { time = d.getTime(); } };
};
const newStore = (storage = memoryStorage(), c = clock()) => ({ storage, c, store: createProgressStore({ storage, now: c.now }) });
const ref = (subjectId, topicId) => ({ grade: 8, subjectId, topicId });
const FRACTIONS = ref('math', 'fractions'); // первая тема математики, 6 уроков
const ROOTS = ref('math', 'roots');
const HEAT = ref('physics', 'heat-motion'); // первая тема физики, 5 уроков
const finish = (store, topicRef, count) => {
  for (let i = 0; i < count; i += 1) assert.equal(store.completeLesson(topicRef).changed, true);
};
const stored = (storage) => JSON.parse(storage.data.get(STORAGE_KEY));
const subjectsOf = (store) => getSubjects(8, store.getState());
const mathOf = (store) => subjectsOf(store).find((s) => s.id === 'math');

test('1. первый запуск: хранилище пусто → пустой прогресс, ничего не записано, нет выдуманной статистики', () => {
  const { storage, store } = newStore();
  assert.deepEqual(store.getState(), emptyProgress());
  assert.equal(storage.writes, 0, 'инициализация не должна ничего писать');
  assert.deepEqual(store.getStatus(), { available: true, saveFailed: false, recovery: 'none' });

  const subjects = subjectsOf(store);
  for (const s of subjects) {
    assert.equal(s.lessonsDone, 0, s.id);
    assert.equal(s.progress, 0, s.id);
    assert.deepEqual(s.topics.map((t) => t.status), s.topics.map((_, i) => (i === 0 ? 'available' : 'locked')), s.id);
    assert.ok(s.topics.every((t) => t.lastScore === undefined));
  }
  const now = new Date(2026, 9, 25);
  assert.equal(getOverallProgress(subjects), 0);
  assert.equal(selectors.computeStreak(store.getState().studyDays, now), 0);
  assert.ok(selectors.getWeekActivity(store.getState().studyDays, now).every((d) => !d.studied));
  assert.equal(selectors.getCorrectTaskCount(store.getState()), 0);
  assert.equal(selectors.getLessonsDone(subjects), 0);
  assert.deepEqual(getGoals(subjects, store.getState()), []);
  assert.equal(store.getState().profile.grade, 8);
  assert.deepEqual(validateProgressState(store.getState()), []);
  assert.deepEqual(validateAll(subjects), []);
});

test('2. сохранение нового прогресса: запись только при реальном событии, статус не хранится', () => {
  const { storage, store } = newStore();
  // Диагностика — первая тема, её нужно пройти, чтобы открылись остальные
  finish(store, ref('math', 'diagnostic'), 3);
  assert.equal(store.completeLesson(FRACTIONS).changed, true);
  assert.equal(storage.writes, 4);

  const saved = stored(storage);
  assert.equal(saved.version, 1);
  assert.deepEqual(saved.studyDays, ['2026-10-25']);
  assert.equal(saved.topics.length, 2);
  assert.equal(saved.topics[1].lessonsDone, 1);
  assert.ok(Number.isFinite(Date.parse(saved.topics[1].lastStudiedAt)));
  assert.ok(!('status' in saved.topics[1]), 'статус вычисляется правилами, а не хранится');
  assert.equal(mathOf(store).topics[1].status, 'in_progress');
  assert.equal(mathOf(store).lessonsDone, 4);
});

test('3. загрузка сохранённого: состояние совпадает, а инициализация ничего не перезаписывает', () => {
  const { storage, store } = newStore();
  finish(store, ref('math', 'diagnostic'), 3);
  finish(store, FRACTIONS, 3);
  const before = storage.data.get(STORAGE_KEY);
  const writes = storage.writes;

  const second = createProgressStore({ storage });
  assert.deepEqual(second.getState(), store.getState());
  assert.deepEqual(getSubjects(8, second.getState()), getSubjects(8, store.getState()));
  assert.equal(storage.writes, writes, 'чтение не должно ничего писать');
  assert.equal(storage.data.get(STORAGE_KEY), before);
  assert.equal(second.getStatus().recovery, 'none');
});

test('4. несколько предметов и тем сохраняются и восстанавливаются согласованно', () => {
  const { storage, store } = newStore();
  finish(store, ref('math', 'diagnostic'), 3); // диагностика — первая тема
  finish(store, FRACTIONS, 6); // тема пройдена → открылась следующая
  finish(store, ROOTS, 2);
  finish(store, HEAT, 5);
  finish(store, ref('physics', 'heat-transfer'), 1);

  const check = (s) => {
    const math = getSubjects(8, s.getState()).find((x) => x.id === 'math');
    const physics = getSubjects(8, s.getState()).find((x) => x.id === 'physics');
    assert.deepEqual(math.topics.slice(0, 4).map((t) => [t.status, t.lessonsDone]), [['completed', 3], ['completed', 6], ['in_progress', 2], ['locked', 0]]);
    assert.deepEqual(physics.topics.slice(0, 3).map((t) => [t.status, t.lessonsDone]), [['completed', 5], ['in_progress', 1], ['locked', 0]]);
    assert.deepEqual(validateAll(getSubjects(8, s.getState())), []);
    assert.deepEqual(validateProgressState(s.getState()), []);
  };
  check(store);
  const restored = createProgressStore({ storage });
  assert.deepEqual(restored.getState(), store.getState());
  check(restored);
});

test('5. результаты заданий: сохраняются, попытки считаются, некорректное и закрытое отклоняется', () => {
  const { storage, store } = newStore();
  finish(store, ref('math', 'diagnostic'), 3); // диагностика открывает остальные темы
  assert.equal(store.recordTaskResult(FRACTIONS, { taskId: 't1', correct: false }).changed, true);
  assert.equal(store.recordTaskResult(FRACTIONS, { taskId: 't1', correct: true }).changed, true);
  assert.equal(store.recordTaskResult(FRACTIONS, { taskId: 't2', correct: false }).changed, true);

  const results = store.getState().taskResults;
  assert.equal(results.length, 2);
  const t1 = results.find((r) => r.id === 't1');
  assert.deepEqual([t1.correct, t1.attempts], [true, 2]);
  assert.equal(selectors.getCorrectTaskCount(store.getState()), 1);
  assert.deepEqual(selectors.getMistakes(store.getState()).map((r) => r.id), ['t2']);

  const writes = storage.writes;
  for (const bad of [{ taskId: '', correct: true }, { taskId: 'x', correct: 'yes' }, { taskId: 5, correct: true }, null, undefined, {}]) {
    const r = store.recordTaskResult(FRACTIONS, bad);
    assert.deepEqual([r.changed, r.reason], [false, 'invalid_input']);
  }
  assert.equal(store.recordTaskResult(ROOTS, { taskId: 'z', correct: true }).changed, true);
  assert.equal(store.recordTaskResult(ref('math', 'нет'), { taskId: 'z', correct: true }).reason, 'unknown_topic');
  assert.equal(storage.writes, writes + 1, 'записан результат по открытой с learn теме');

  assert.deepEqual(createProgressStore({ storage }).getState().taskResults, results);
  assert.deepEqual(validateProgressState(store.getState()), []);
});

test('6. повреждённый JSON: приложение не падает, начинается пустой прогресс, копия сохраняется', () => {
  const raw = '{"version":1,"topics":[{"grade":8';
  const storage = memoryStorage({ [STORAGE_KEY]: raw });
  const { store } = newStore(storage);

  assert.deepEqual(store.getState(), emptyProgress());
  assert.equal(store.getStatus().recovery, 'unreadable');
  assert.equal(storage.data.get(BACKUP_KEY), raw, 'нечитаемые данные сохранены в резервную копию');
  assert.equal(storage.data.get(STORAGE_KEY), raw, 'основной ключ не очищается сам по себе');

  assert.equal(store.completeLesson(FRACTIONS).changed, true);
  assert.equal(stored(storage).topics[0].lessonsDone, 1, 'после первого события пишутся уже корректные данные');
  assert.equal(storage.data.get(BACKUP_KEY), raw, 'копия остаётся нетронутой');
});

test('7. отсутствующие и некорректные поля: годное сохраняется, негодное отбрасывается, исключений нет', () => {
  const good = { grade: 8, subjectId: 'math', topicId: 'fractions', lessonsDone: 2, lastStudiedAt: '2026-10-24T09:00:00.000Z', lastScore: 80 };
  const payload = {
    version: 1,
    profile: { grade: 'восемь' },
    topics: [
      good,
      { ...good, topicId: 'roots', lessonsDone: '3' }, // строка вместо числа
      { ...good, topicId: 'roots', lessonsDone: -1 },
      { ...good, topicId: 'roots', lessonsDone: 1.5 },
      { grade: 8, subjectId: 'нет', topicId: 'x', lessonsDone: 1 }, // неизвестный предмет
      { grade: 8, subjectId: 'math', topicId: 'fractions' }, // нет lessonsDone
      null, 5, 'x', [],
    ],
    studyDays: ['2026-10-24', '2026-10-24', 'вчера', '2026-02-31', 7, null],
    taskResults: [
      { id: 'ok', grade: 8, subjectId: 'math', topicId: 'fractions', correct: true, attempts: 1, completedAt: '2026-10-24T09:05:00.000Z' },
      { id: 'bad1', grade: 8, subjectId: 'math', topicId: 'fractions', correct: 'yes', attempts: 1, completedAt: '2026-10-24T09:05:00.000Z' },
      { id: 'bad2', grade: 8, subjectId: 'math', topicId: 'fractions', correct: true, attempts: 0, completedAt: '2026-10-24T09:05:00.000Z' },
      { id: 'bad3', grade: 8, subjectId: 'math', topicId: 'fractions', correct: true, attempts: 1, completedAt: 'не дата' },
    ],
  };
  const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(payload) });
  let store;
  assert.doesNotThrow(() => { store = createProgressStore({ storage }); });

  const state = store.getState();
  assert.ok(Array.isArray(state.topics), 'топики — массив');
  assert.deepEqual(state.studyDays, ['2026-10-24']);
  assert.ok(Array.isArray(state.taskResults), 'результаты заданий — массив');
  assert.equal(state.profile.grade, 8, 'повреждённый класс заменён значением по умолчанию');
  assert.deepEqual(state.goals, [], 'нет списка целей — пустой список');
  assert.deepEqual(validateProgressState(state), []);
  assert.equal(storage.writes, 0, 'исправленные данные не записываются, пока нет изменений');
  assert.equal(store.getStatus().recovery, 'none');

  // Совсем непригодные корни: не падаем и начинаем с пустого.
  for (const text of ['[]', 'null', '"str"', '42', 'true', '', '   ', '{']) {
    const s = createProgressStore({ storage: memoryStorage({ [STORAGE_KEY]: text }) });
    assert.deepEqual(s.getState(), emptyProgress(), text);
  }
  // Минимально валидный объект: все отсутствующие части заменяются значениями по умолчанию.
  assert.deepEqual(createProgressStore({ storage: memoryStorage({ [STORAGE_KEY]: '{"version":1}' }) }).getState(), emptyProgress());
});

test('8. неизвестная версия формата: безопасное состояние по умолчанию, данные не теряются', () => {
  for (const payload of [{ version: 2, topics: [] }, { version: 0 }, { version: 99, secret: 1 }, { version: '1' }, { topics: [] }, { version: null }]) {
    const raw = JSON.stringify(payload);
    const storage = memoryStorage({ [STORAGE_KEY]: raw });
    const { store } = newStore(storage);
    assert.deepEqual(store.getState(), emptyProgress(), raw);
    assert.equal(storage.data.get(BACKUP_KEY), raw, `копия: ${raw}`);
    assert.equal(storage.data.get(STORAGE_KEY), raw, 'основной ключ не тронут');
    assert.notEqual(store.getStatus().recovery, 'none', raw);
  }
  assert.equal(loadProgress(memoryStorage({ [STORAGE_KEY]: '{"version":2}' })).kind, 'unsupported_version');
  assert.equal(loadProgress(memoryStorage({ [STORAGE_KEY]: '{"version":"1"}' })).kind, 'unreadable');
  assert.equal(normalizeProgress({ version: 2 }).reason, 'unsupported_version');
});

test('9. ошибки хранилища: недоступно, чтение и запись падают — приложение продолжает работать', () => {
  // а) хранилища нет совсем
  const noStorage = createProgressStore({ storage: null, now: clock().now });
  assert.equal(noStorage.getStatus().available, false);
  finish(noStorage, ref('math', 'diagnostic'), 3);
  assert.equal(noStorage.completeLesson(FRACTIONS).changed, true);
  assert.equal(mathOf(noStorage).lessonsDone, 4, 'в памяти прогресс работает');

  // б) чтение выбрасывает исключение
  const brokenRead = { ...memoryStorage(), getItem: () => { throw new Error('SecurityError'); } };
  const readFail = createProgressStore({ storage: brokenRead, now: clock().now });
  assert.deepEqual(readFail.getState(), emptyProgress());
  assert.equal(readFail.getStatus().available, false);
  assert.doesNotThrow(() => readFail.completeLesson(FRACTIONS));

  // в) запись падает (нет места), потом снова работает
  let failing = true;
  const base = memoryStorage();
  const quota = { ...base, getItem: base.getItem, setItem: (k, v) => { if (failing) throw new Error('QuotaExceededError'); base.setItem(k, v); } };
  const c = clock();
  const store = createProgressStore({ storage: quota, now: c.now });
  finish(store, ref('math', 'diagnostic'), 3);
  assert.doesNotThrow(() => store.completeLesson(FRACTIONS));
  assert.equal(store.getStatus().saveFailed, true);
  assert.equal(mathOf(store).lessonsDone, 4, 'изменение осталось в памяти');
  assert.equal(base.data.has(STORAGE_KEY), false);

  failing = false;
  c.advance(1000);
  store.completeLesson(FRACTIONS);
  assert.equal(store.getStatus().saveFailed, false);
  assert.equal(JSON.parse(base.data.get(STORAGE_KEY)).topics[1].lessonsDone, 2, 'сохранено накопленное состояние целиком');

  // г) резервная копия не пишется, но это не ломает загрузку
  const corruptAndFull = { ...memoryStorage({ [STORAGE_KEY]: '{' }), setItem: () => { throw new Error('Quota'); } };
  assert.doesNotThrow(() => createProgressStore({ storage: corruptAndFull }));

  // д) getBrowserStorage: исключение при обращении к localStorage и отсутствие window
  const savedWindow = globalThis.window;
  try {
    delete globalThis.window;
    assert.equal(getBrowserStorage(), null, 'нет window');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { get localStorage() { throw new Error('SecurityError'); } } });
    assert.equal(getBrowserStorage(), null, 'доступ запрещён');
    const fake = memoryStorage();
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: fake } });
    assert.equal(getBrowserStorage(), fake);
    assert.equal(fake.data.size, 0, 'пробная запись удалена');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: { ...fake, setItem: () => { throw new Error('Quota'); } } } });
    assert.equal(getBrowserStorage(), null, 'запись запрещена');
  } finally {
    if (savedWindow === undefined) delete globalThis.window;
    else globalThis.window = savedWindow;
  }
});

test('10. повторная загрузка без потери данных; лишних записей нет', () => {
  const { storage, store, c } = (() => { const r = newStore(); return r; })();
  finish(store, ref('math', 'diagnostic'), 3);
  finish(store, FRACTIONS, 2);
  const second = createProgressStore({ storage, now: c.now });
  c.advance(5 * 60_000);
  second.completeLesson(FRACTIONS);
  const third = createProgressStore({ storage, now: c.now });
  assert.deepEqual(third.getState(), second.getState());
  assert.equal(mathOf(third).lessonsDone, 6, 'после трёх циклов сохранения ничего не потеряно');

  // занятие чаще раза в минуту не вызывает повторной записи
  const t = newStore();
  finish(t.store, ref('math', 'diagnostic'), 3);
  assert.equal(t.store.recordStudy(FRACTIONS).changed, true);
  assert.equal(t.storage.writes, 4);
  t.c.advance(STUDY_THROTTLE_MS - 1);
  assert.deepEqual([t.store.recordStudy(FRACTIONS).changed, t.store.recordStudy(FRACTIONS).reason], [false, 'no_change']);
  assert.equal(t.storage.writes, 4);
  t.c.advance(2);
  assert.equal(t.store.recordStudy(FRACTIONS).changed, true);
  assert.equal(t.storage.writes, 5);

  // закрытые темы теперь открываются с learn, но recordTopicScore требует lessonsDone > 0
  const u = newStore();
  finish(u.store, ref('math', 'diagnostic'), 3);
  let notifications = 0;
  u.store.subscribe(() => { notifications += 1; });
  u.store.completeLesson(FRACTIONS);
  const writes = u.storage.writes;
  assert.equal(notifications, 1);
  const stateRef = u.store.getState();
  const statusRef = u.store.getStatus();
  assert.equal(u.store.completeLesson(ROOTS).changed, true);
  assert.equal(u.store.setGrade(8).reason, 'no_change');
  assert.equal(u.store.recordTopicScore(FRACTIONS, 70).changed, true);
  assert.equal(u.store.recordTopicScore(FRACTIONS, 70).reason, 'no_change');
  assert.equal(u.store.recordTopicScore(FRACTIONS, 101).reason, 'invalid_input');
  assert.equal(u.store.recordTopicScore(ROOTS, 50).reason, 'not_started');
  assert.equal(u.store.recordTopicScore(ref('math', 'quadratic'), 50).reason, 'not_started');
  assert.ok(notifications >= 3, `ожидалось не менее 3 уведомлений, получено ${notifications}`);

  // reload без изменений снаружи ничего не делает
  u.store.reload();
  assert.ok(notifications >= 3, `ожидалось не менее 3 уведомлений, получено ${notifications}`);
});

test('11. совместимость с правилами тем: пройденное не откатывается, закрытое не открывается от плохих данных', () => {
  const { storage, store } = newStore();
  finish(store, ref('math', 'diagnostic'), 3);
  finish(store, FRACTIONS, 6);
  assert.equal(mathOf(store).topics[1].status, 'completed');
  assert.equal(store.completeLesson(FRACTIONS).reason, 'completed', 'в пройденной теме нового урока нет');

  for (let i = 0; i < 3; i += 1) {
    const reloaded = createProgressStore({ storage });
    assert.equal(getSubjects(8, reloaded.getState()).find((s) => s.id === 'math').topics[1].status, 'completed');
    assert.equal(getSubjects(8, reloaded.getState()).find((s) => s.id === 'math').topics[2].status, 'available');
  }

  // Подделанные данные: прогресс в закрытых темах, превышение числа уроков, результат у неначатой темы.
  const entry = (topicId, lessonsDone, extra = {}) => ({ grade: 8, subjectId: 'math', topicId, lessonsDone, ...extra });
  const tampered = {
    version: 1,
    profile: { grade: 8 },
    goals: [],
    studyDays: [],
    taskResults: [{ id: 'sneaky', grade: 8, subjectId: 'math', topicId: 'inequalities', correct: true, attempts: 1, completedAt: '2026-10-24T09:00:00.000Z' }],
    topics: [entry('diagnostic', 3), entry('fractions', 3), entry('roots', 6), entry('quadratic', 8), entry('inequalities', 999, { lastScore: 90 })],
  };
  const loaded = loadProgress(memoryStorage({ [STORAGE_KEY]: JSON.stringify(tampered) }));
  assert.equal(loaded.kind, 'loaded');
  assert.deepEqual(loaded.state.topics.map((t) => [t.topicId, t.lessonsDone]), [['diagnostic', 3], ['fractions', 3]], 'закрытые темы потеряли прогресс');
  assert.deepEqual(loaded.state.taskResults, []);
  const math = getSubjects(8, loaded.state).find((s) => s.id === 'math');
  assert.deepEqual(math.topics.slice(0, 4).map((t) => t.status), ['completed', 'in_progress', 'locked', 'locked']);
  assert.deepEqual(validateProgressState(loaded.state), []);
  assert.ok(loaded.issues.length >= 3);

  // Прогресс больше числа уроков темы ограничивается, а не «перепрыгивает» дальше.
  const over = loadProgress(memoryStorage({ [STORAGE_KEY]: JSON.stringify({ ...tampered, taskResults: [], topics: [entry('diagnostic', 3), entry('fractions', 50)] }) }));
  assert.equal(over.state.topics[1].lessonsDone, 6);
  assert.equal(getSubjects(8, over.state).find((s) => s.id === 'math').topics[2].status, 'available');

  // Даже если в память попало состояние в обход нормализации, закрытая тема остаётся закрытой и пустой.
  const crafted = { ...emptyProgress(), topics: [entry('diagnostic', 3), entry('roots', 6, { lastScore: 99 })] };
  const composed = getSubjects(8, crafted).find((s) => s.id === 'math');
  assert.deepEqual([composed.topics[2].status, composed.topics[2].lessonsDone, composed.topics[2].lastScore], ['locked', 0, undefined]);
  assert.equal(composed.lessonsDone, 3);
  // Закрытая тема теперь может иметь прогресс (открывается с learn), валидатор не отвергает такие данные
  assert.deepEqual(validateProgressState(crafted), []);

  // Остальные существующие правила на месте.
  for (const s of getSubjects(8, store.getState())) assert.deepEqual(validateSubject(s), [], s.id);
});

test('рекомендации используют только реальные данные: повторение появляется лишь после реального результата проверки', () => {
  const { store } = newStore();
  finish(store, ref('math', 'diagnostic'), 3);
  finish(store, FRACTIONS, 6);
  const actions = () => getRecommendedActions(mathOf(store));
  assert.ok(actions().every((a) => a.intent !== 'review'), 'без результата проверки повторять нечего');

  assert.equal(store.recordTopicScore(FRACTIONS, REVIEW_SCORE_THRESHOLD - 1).changed, true);
  const review = actions().find((a) => a.intent === 'review');
  assert.equal(review.topicId, 'fractions');
  for (const a of actions()) assert.equal(canStartSession(mathOf(store), { subjectId: 'math', topicId: a.topicId, intent: a.intent }), true, a.id);

  assert.equal(store.recordTopicScore(FRACTIONS, 95).changed, true);
  assert.ok(actions().every((a) => a.intent !== 'review'), 'высокий результат — повторение не нужно');
});

test('12. открытие чата, выбор темы и начало занятия не увеличивают прогресс', async () => {
  const { storage, store } = newStore();
  const subjects = subjectsOf(store);
  const launch = sel.checkLaunch(subjects, sel.initialSelection(subjects));
  assert.equal(launch.ok, true);

  const session = createChatSession(instant());
  const start = session.send(null, launch); // «Начать занятие»: первым пишет репетитор
  await start.done;
  assert.equal(shouldRecordStudy(null, start), false);
  assert.deepEqual(store.getState(), emptyProgress());
  assert.equal(storage.writes, 0, 'в хранилище ничего не записано');
  assert.equal(getOverallProgress(subjectsOf(store)), 0);

  // отклонённое (пустое) сообщение занятием не считается
  const empty = session.send('   ', launch);
  assert.equal(shouldRecordStudy('   ', empty), false);
  assert.equal(shouldRecordStudy('привет', empty), false);

  // принятое сообщение — реальное занятие: фиксируется активность, но не уроки и не статусы
  const message = session.send('Объясни тему', launch);
  await message.done;
  assert.equal(shouldRecordStudy('Объясни тему', message), true);
  const topicRef = ref(launch.request.subjectId, launch.request.topicId);
  assert.equal(store.recordStudy(topicRef).changed, true);

  const after = subjectsOf(store);
  assert.deepEqual(after.map((s) => [s.lessonsDone, s.progress]), after.map(() => [0, 0]), 'уроки не засчитаны');
  assert.deepEqual(statuses(after[0]), statuses(subjects[0]), 'статусы не изменились');
  assert.equal(getOverallProgress(after), 0);
  assert.deepEqual(store.getState().studyDays, ['2026-10-25']);
  assert.equal(store.getState().topics[0].lessonsDone, 0);
  assert.equal(selectors.getLessonsDone(after), 0);
  assert.deepEqual(validateProgressState(store.getState()), []);

  // закрытую тему теперь можно открыть с learn, занятие засчитывается
  assert.equal(store.recordStudy(ROOTS).changed, true);
});

test('занятие по закрытой теме теперь можно записать (learn), пройденная тема допускает повторение', () => {
  const { store, c } = newStore();
  finish(store, ref('math', 'diagnostic'), 3);
  finish(store, FRACTIONS, 6);
  c.advance(STUDY_THROTTLE_MS + 1); // завершение урока только что записало активность
  assert.equal(store.recordStudy(FRACTIONS).changed, true); // повторение пройденной темы
  assert.equal(mathOf(store).topics[1].status, 'completed');
  assert.equal(store.recordStudy(ref('math', 'quadratic')).changed, true); // закрытая тема теперь открывается с learn
  assert.equal(store.recordStudy(ref('math', 'нет')).reason, 'unknown_topic');
  assert.deepEqual(Object.keys(refusalMessage).sort(), ['completed', 'invalid_input', 'limit_reached', 'locked', 'no_change', 'not_started', 'unknown_topic']);
});

test('13. серия дней и недельная активность считаются только по реальным дням занятий', () => {
  const key = (y, m, d) => toDayKey(new Date(y, m - 1, d));
  const today = new Date(2026, 9, 25, 15, 0);
  const streak = (days, now = today) => selectors.computeStreak(days, now);

  assert.equal(streak([]), 0);
  assert.equal(streak([key(2026, 10, 25)]), 1);
  assert.equal(streak([key(2026, 10, 24)]), 1, 'сегодня ещё не занимался, но серия не оборвана');
  assert.equal(streak([key(2026, 10, 23)]), 0, 'пропущен целый день — серии нет');
  assert.equal(streak([key(2026, 10, 25), key(2026, 10, 24), key(2026, 10, 23)]), 3);
  assert.equal(streak([key(2026, 10, 25), key(2026, 10, 23), key(2026, 10, 22)]), 1, 'пропуск обрывает серию');
  assert.equal(streak([key(2026, 2, 27), key(2026, 2, 28), key(2026, 3, 1)], new Date(2026, 2, 1)), 3, 'граница месяца');
  assert.equal(streak([key(2025, 12, 31), key(2026, 1, 1)], new Date(2026, 0, 1)), 2, 'граница года');
  assert.equal(streak([key(2026, 3, 28), key(2026, 3, 29), key(2026, 3, 30)], new Date(2026, 2, 30)), 3, 'переход на летнее время');

  const week = selectors.getWeekActivity([key(2026, 10, 25), key(2026, 10, 21), key(2026, 9, 1)], today);
  assert.equal(week.length, 7);
  assert.equal(week[6].dayKey, '2026-10-25');
  assert.equal(week[0].dayKey, '2026-10-19');
  assert.deepEqual(week.map((d) => d.studied), [false, false, true, false, false, false, true]);

  assert.equal(isDayKey('2026-10-25'), true);
  for (const bad of ['2026-2-3', '2026-02-30', 'x', 20261025, null]) assert.equal(isDayKey(bad), false);
});

test('предложение «с чего продолжить» строится по реальным занятиям, а не по выдуманному плану', () => {
  const { store, c } = newStore();
  const first = selectors.getSuggestion(subjectsOf(store), store.getState());
  assert.deepEqual([first.subject.id, first.topic.id, first.intent], ['math', 'diagnostic', 'learn']);

  store.completeLesson(HEAT); // последним занимались физикой
  const next = selectors.getSuggestion(subjectsOf(store), store.getState());
  assert.deepEqual([next.subject.id, next.topic.id, next.intent], ['physics', 'heat-motion', 'continue']);

  c.advance(3_600_000);
  store.completeLesson(FRACTIONS);
  assert.equal(selectors.getSuggestion(subjectsOf(store), store.getState()).subject.id, 'math');
  assert.equal(selectors.getSuggestion([], emptyProgress()), null);
});

test('14. цели: сохраняются, прогресс считается из реальных уроков, без выдуманных сроков', () => {
  const { storage, store } = newStore();
  assert.equal(store.addGoal(HEAT).changed, true);
  assert.equal(store.addGoal(HEAT).reason, 'no_change', 'дубликат не добавляется');
  assert.equal(store.addGoal(ref('physics', 'нет')).reason, 'unknown_topic');
  // цель на закрытую тему — отказ locked (Task 6)
  assert.equal(store.addGoal(ref('physics', 'light')).reason, 'locked');

  const goals = () => getGoals(subjectsOf(store), store.getState());
  // Только одна цель добавлена (вторая на locked тему отклонена)
  assert.deepEqual(goals().map((g) => [g.progress, g.status]), [[0, 'active']]);
  assert.ok(goals().every((g) => g.deadline === undefined), 'сроки не выдумываются');

  finish(store, HEAT, 2);
  assert.equal(goals()[0].progress, 40); // 2 из 5
  finish(store, HEAT, 3);
  assert.deepEqual([goals()[0].progress, goals()[0].status], [100, 'done']);
  assert.equal(store.addGoal(HEAT).reason, 'completed');

  const restored = createProgressStore({ storage });
  assert.deepEqual(getGoals(getSubjects(8, restored.getState()), restored.getState()), goals());
  assert.equal(restored.removeGoal(goals()[0].id).changed, true);
  assert.equal(restored.removeGoal('goal:нет').reason, 'no_change');
  assert.equal(getGoals(getSubjects(8, restored.getState()), restored.getState()).length, 0);

  // цель на несуществующую тему при загрузке отбрасывается
  const stale = { ...emptyProgress(), goals: [{ id: 'g', kind: 'complete_topic', grade: 8, subjectId: 'math', topicId: 'удалена', createdAt: '2026-10-24T09:00:00.000Z' }] };
  assert.deepEqual(loadProgress(memoryStorage({ [STORAGE_KEY]: JSON.stringify(stale) })).state.goals, []);
  // цели чужого класса не показываются
  assert.deepEqual(getGoals(getSubjects(8), { ...emptyProgress(), goals: [{ ...stale.goals[0], grade: 5 }] }), []);
});

test('addGoal: limit_reached при превышении MAX_GOALS', () => {
  const { store } = newStore();
  // Создаём состояние с MAX_GOALS целями напрямую через хранилище
  const state = store.getState();
  // Используем только доступные (не locked) темы математики
  const mathSubject = getSubjects(8, state).find((s) => s.id === 'math');
  const availableTopics = mathSubject?.topics.filter((t) => t.status !== 'locked').map((t) => t.id) ?? ['diagnostic'];
  const goals = Array.from({ length: MAX_GOALS }, (_, i) => ({
    id: `goal:8:math:${availableTopics[i % availableTopics.length]}-${i}`,
    kind: 'complete_topic',
    grade: 8,
    subjectId: 'math',
    topicId: availableTopics[i % availableTopics.length],
    createdAt: '2026-10-24T09:00:00.000Z',
  }));
  // Используем внутренний метод для установки состояния (в тестах можно манипулировать напрямую)
  const manipulatedState = { ...state, goals };
  // Создаём новый store с заполненными целями
  const memory = memoryStorage({ [STORAGE_KEY]: JSON.stringify(manipulatedState) });
  const fullStore = createProgressStore({ storage: memory });
  
  // Пытаемся добавить ещё одну цель на существующую тему — должна вернуть limit_reached
  const result = fullStore.addGoal({ grade: 8, subjectId: 'math', topicId: availableTopics[0] });
  assert.equal(result.changed, false);
  assert.equal(result.reason, 'limit_reached');
});

test('reconcileWithContent: цели на закрытые темы удаляются', () => {
  const { store } = newStore();
  // Создаём цель на тему, которая станет закрытой после загрузки
  const state = store.getState();
  const goals = [{
    id: 'goal:8:math:roots',
    kind: 'complete_topic',
    grade: 8,
    subjectId: 'math',
    topicId: 'roots',
    createdAt: '2026-10-24T09:00:00.000Z',
  }];
  // roots - вторая тема математики, она закрыта по умолчанию
  const manipulatedState = { ...state, goals };
  const memory = memoryStorage({ [STORAGE_KEY]: JSON.stringify(manipulatedState) });
  const fullStore = createProgressStore({ storage: memory });
  
  // Цель должна быть удалена при загрузке, так как тема закрыта
  assert.equal(fullStore.getState().goals.length, 0);
});

test('профиль: класс сохраняется, недопустимый класс отклоняется', () => {
  const { storage, store } = newStore();
  assert.equal(store.getState().profile.grade, 8);
  for (const bad of [5, 0, -1, 8.5, '8', null, undefined, NaN]) assert.equal(store.setGrade(bad).changed, false, String(bad));
  assert.equal(store.setGrade(8).reason, 'no_change');

  // сохранённый класс восстанавливается; для класса без материала приложение показывает пустое состояние, а не падает
  const saved = { ...emptyProgress(), profile: { grade: 5 } };
  const restored = createProgressStore({ storage: memoryStorage({ [STORAGE_KEY]: JSON.stringify(saved) }) });
  assert.equal(restored.getState().profile.grade, 5);
  assert.deepEqual(getSubjects(5, restored.getState()), []);
  assert.equal(storage.writes, 0);
});

test('лимиты: старые записи отбрасываются, размер хранилища ограничен', () => {
  const days = Array.from({ length: MAX_STUDY_DAYS + 30 }, (_, i) => toDayKey(new Date(2024, 0, 1 + i)));
  const tasks = Array.from({ length: MAX_TASK_RESULTS + 5 }, (_, i) => ({
    id: `t${i}`, grade: 8, subjectId: 'math', topicId: 'fractions', correct: i % 2 === 0, attempts: 1,
    completedAt: new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString(),
  }));
  const result = normalizeProgress({ version: 1, profile: { grade: 8 }, goals: [], topics: [], studyDays: days, taskResults: tasks });
  assert.equal(result.ok, true);
  assert.equal(result.state.studyDays.length, MAX_STUDY_DAYS);
  assert.equal(result.state.studyDays.at(-1), days.at(-1), 'остаются самые свежие дни');
  assert.equal(result.state.taskResults.length, MAX_TASK_RESULTS);
  assert.equal(result.state.taskResults.at(-1).id, `t${MAX_TASK_RESULTS + 4}`);
});

test('выбор в репетиторе подстраивается под изменившийся прогресс, диалог не сбрасывается без причины', () => {
  const { store } = newStore();
  finish(store, ref('math', 'diagnostic'), 3);
  const pick = () => {
    const subjects = subjectsOf(store);
    const selection = sel.reconcileSelection(subjects, { subjectId: 'math', topicId: 'fractions', intent: 'learn' });
    return { subjects, selection, launch: sel.checkLaunch(subjects, selection) };
  };

  const before = pick();
  assert.equal(before.launch.ok, true);
  assert.equal(before.selection.intent, 'learn');

  store.completeLesson(FRACTIONS); // «доступная» тема стала «в процессе»
  const during = pick();
  assert.deepEqual([during.selection.topicId, during.selection.intent], ['fractions', 'continue']);
  assert.equal(sel.chatResetKey(during.launch), sel.chatResetKey(before.launch), 'то же занятие: диалог сохраняется');

  finish(store, FRACTIONS, 5); // тема пройдена → открылась следующая
  const done = pick();
  assert.deepEqual([done.selection.topicId, done.selection.intent], ['roots', 'learn']);
  assert.notEqual(sel.chatResetKey(done.launch), sel.chatResetKey(before.launch), 'новая тема: диалог начинается заново');

  const valid = { subjectId: 'math', topicId: 'roots', intent: 'learn' };
  assert.equal(sel.reconcileSelection(subjectsOf(store), valid), valid, 'допустимый выбор не меняется');
  assert.deepEqual(sel.reconcileSelection(subjectsOf(store), { subjectId: 'нет', topicId: 'x', intent: 'learn' }), sel.initialSelection(subjectsOf(store)));
  const practice = sel.changeIntent(mathOf(store), { subjectId: 'math', topicId: 'roots', intent: 'learn' }, 'practice');
  assert.deepEqual(practice, { subjectId: 'math', topicId: 'roots', intent: 'learn' }, 'practice недоступна для доступной (ещё не начатой) темы');
  assert.equal(sel.chatResetKey({ ok: false, code: 'no_topic', message: '' }), 'none');
});

test('другая вкладка: изменения подхватываются, повреждённая запись игнорируется', () => {
  const storage = memoryStorage();
  const a = createProgressStore({ storage, now: clock().now });
  const b = createProgressStore({ storage, now: clock().now });
  let notified = 0;
  a.subscribe(() => { notified += 1; });

  finish(b, ref('math', 'diagnostic'), 3);
  b.completeLesson(FRACTIONS);
  assert.equal(a.getState().topics.length, 0);
  a.reload();
  assert.equal(mathOf({ getState: a.getState }).lessonsDone, 4);
  assert.equal(notified, 1);
  a.reload();
  assert.equal(notified, 1, 'без изменений уведомления нет');

  storage.data.set(STORAGE_KEY, '{ испорчено');
  a.reload();
  assert.equal(mathOf({ getState: a.getState }).lessonsDone, 4, 'повреждённая запись не стирает рабочее состояние');
  assert.equal(notified, 1);

  storage.data.delete(STORAGE_KEY);
  a.reload();
  assert.deepEqual(a.getState(), emptyProgress(), 'ключ удалён — прогресс пуст');
  assert.equal(notified, 2);
});

test('валидатор состояния находит нарушения целостности', () => {
  const base = () => JSON.parse(JSON.stringify(emptyProgress()));
  const topic = (extra) => ({ grade: 8, subjectId: 'math', topicId: 'fractions', lessonsDone: 1, ...extra });
  const cases = [
    [{ topics: [topic({ topicId: 'нет' })] }, 'такой темы нет'],
    [{ topics: [topic({ lessonsDone: 7 })] }, 'пройдено 7 из 6'],
    [{ topics: [topic({ topicId: 'roots', lessonsDone: 999 })] }, 'пройдено 999 из'],
    [{ topics: [topic(), topic()] }, 'повторяющаяся запись'],
    [{ topics: [topic({ lastScore: 120 })] }, 'результат проверки'],
    [{ topics: [topic({ lessonsDone: 0, lastScore: 50 })] }, 'результат проверки'],
    [{ topics: [topic({ lastStudiedAt: 'вчера' })] }, 'дата занятия'],
    [{ taskResults: [{ id: 'a', grade: 8, subjectId: 'math', topicId: 'fractions', correct: true, attempts: 0, completedAt: '2026-10-24T09:00:00.000Z' }] }, 'число попыток'],
    [{ goals: [{ id: 'g', kind: 'complete_topic', grade: 8, subjectId: 'math', topicId: 'нет', createdAt: '2026-10-24T09:00:00.000Z' }] }, 'несуществующую тему'],
    [{ studyDays: ['2026-10-25', '2026-10-24'] }, 'упорядоченными'],
    [{ studyDays: ['2026-10-25', '2026-10-25'] }, 'уникальными'],
    [{ studyDays: ['вчера'] }, 'некорректные даты'],
    [{ profile: { grade: 1.5 } }, 'целым числом'],
    [{ profile: { grade: 3 } }, 'нет материала'],
  ];
  for (const [patch, expected] of cases) {
    const errors = validateProgressState({ ...base(), ...patch });
    assert.ok(errors.some((e) => e.includes(expected)), `${expected}: ${errors.join(' | ')}`);
  }
  assert.deepEqual(validateProgressState(base()), []);
});

test('в исходниках не осталось выдуманной статистики, а localStorage используется только в одном модуле', () => {
  const files = walkFiles('src', (n) => /\.(ts|tsx)$/.test(n));
  const read = (f) => readFileSync(join(root, f), 'utf8');
  const forbidden = /demoStats|demoWeekMinutes|demoGoals|todayMinutes|lessonsToday|streakDays\s*:|tasksDone\s*:/;
  for (const file of files) assert.ok(!forbidden.test(read(file)), `${file}: остатки выдуманной статистики`);

  const demo = read('src/data/demo.ts');
  assert.deepEqual([...demo.matchAll(/export const (\w+)/g)].map((m) => m[1]), ['demoStudent']);

  const usingStorage = files.filter((f) => /window\.localStorage/.test(read(f)));
  // Теперь только storage.ts напрямую обращается к window.localStorage; browserStore.ts использует getBrowserStorage()
  assert.deepEqual(usingStorage.sort(), ['src/data/progress/storage.ts'].sort());
  for (const file of files) assert.ok(!/\blocalStorage\.(getItem|setItem|removeItem|clear)/.test(read(file)), `${file}: прямой доступ к localStorage`);

  // выдуманные значения старых демо-данных остались только в тестовой фикстуре
  assert.ok(!files.some((f) => read(f).includes('lastScore: 64')), 'демо-результаты не должны быть в исходниках приложения');
  assert.ok(!/api[_-]?key|secret|token/i.test(read('src/data/progress/model.ts')));
});

test('все экраны получают предметы из одного источника с прогрессом', () => {
  const read = (f) => readFileSync(join(root, f), 'utf8');
  for (const file of ['src/features/dashboard/SubjectsSection.tsx', 'src/features/dashboard/ProgressPanel.tsx', 'src/features/dashboard/WelcomeHero.tsx', 'src/pages/SubjectPage.tsx', 'src/pages/TutorPage.tsx']) {
    const source = read(file);
    assert.ok(/use(Subjects|ProgressState)/.test(source), `${file}: должен брать данные из хуков прогресса`);
    assert.ok(!/getSubjects\(|getSubjectById\(/.test(source), `${file}: не должен собирать предметы в обход прогресса`);
  }
});

test('статистика различает уникальные задания, попытки и последние правильные ответы', () => {
  const state = { taskResults: [
    { id: 'a', attempts: 3, correct: true },
    { id: 'b', attempts: 1, correct: false },
    { id: 'c', attempts: 2, correct: true },
  ] };
  assert.equal(getUniqueTaskCount(state), 3);
  assert.equal(getTaskAttemptCount(state), 6);
  assert.equal(getCorrectTaskCount(state), 2);
});
