import type { TutorIntent, TutorProvider, TutorReply, TutorReplyInput } from '../../types';
import { lessonsWord } from '../../utils/plural';

// ДЕМОНСТРАЦИОННЫЙ репетитор. Это не языковая модель: ответы собираются из шаблонов с учётом
// предмета, темы, намерения и ключевых слов в сообщении. Тема и её описание берутся из данных.

const FOLLOW_UP: Record<TutorIntent, string> = {
  learn: 'Готовы перейти к следующему шагу плана?',
  continue: 'Что из этого хотите разобрать подробнее?',
  practice: 'Пришлите решение по шагам, и мы найдём, что можно улучшить.',
  review: 'Попробуйте ответить без подсказок, а потом сравним с материалом темы.',
};

function excerpt(text: string, max = 140): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

/** Первая реплика репетитора, когда ученик только начал занятие. */
function buildIntro(input: TutorReplyInput): string {
  const { request, context } = input;
  const { topicTitle, topicSummary, subjectName } = context;

  switch (request.intent) {
    case 'learn':
      return (
        `Начнём новую тему «${topicTitle}» (${subjectName}). Коротко о ней: ${topicSummary}\n\n` +
        'Предлагаю такой план: 1) разобрать главную идею, 2) посмотреть на пример, 3) выполнить мини-проверку. ' +
        'С чего начнём: с идеи или с примера?'
      );
    case 'continue': {
      const left = context.lessonsTotal - context.lessonsDone;
      return (
        `Продолжаем тему «${topicTitle}». Пройдено ${context.lessonsDone} из ${context.lessonsTotal} ` +
        `${lessonsWord(context.lessonsTotal)}, осталось ${left}. О чём тема: ${topicSummary}\n\n` +
        'Чтобы вернуться в ритм, вспомните своими словами, что вы запомнили из последнего урока. После этого пойдём дальше.'
      );
    }
    case 'practice':
      return (
        `Практика по теме «${topicTitle}». Для начала разминка из трёх шагов: ` +
        '1) сформулируйте основное правило темы своими словами, 2) придумайте свой пример, ' +
        '3) опишите решение по шагам. Присылайте ответы по одному, я подскажу, что уточнить.\n\n' +
        'В демо-режиме готовой базы заданий нет, поэтому упражнения составляются по шаблону.'
      );
    case 'review': {
      const score =
        context.lastScore !== undefined ? ` Результат последней проверки по этой теме: ${context.lastScore}%.` : '';
      return (
        `Повторяем тему «${topicTitle}».${score} Ключевое: ${topicSummary}\n\n` +
        'Ответьте без подсказок: что главное в теме, где она применяется и какая ошибка встречается чаще всего? Затем сверим ответ.'
      );
    }
  }
}

/** Ответ на сообщение ученика: тип ответа зависит от ключевых слов, окончание — от намерения. */
function buildAnswer(input: TutorReplyInput, message: string): string {
  const { request, context } = input;
  const { topicTitle, topicSummary } = context;
  const text = message.toLowerCase();

  let body: string;
  if (/ошибк|неправильн|не так|почему неверн/.test(text)) {
    body =
      'Разберём ошибку так: 1) найдите шаг, после которого результат перестал сходиться; ' +
      `2) сверьте его с идеей темы «${topicTitle}»: ${topicSummary} ` +
      '3) исправьте только этот шаг и пересчитайте дальше. Пришлите ваше решение по шагам, и мы найдём этот шаг вместе.';
  } else if (/не понима|непонятн|не ясно|сложно|не получа/.test(text)) {
    body =
      'Давайте разберём по шагам. 1) Выпишите, что дано и что нужно найти. ' +
      `2) Вспомните идею темы: ${topicSummary} ` +
      '3) Назовите шаг, на котором возникает затруднение, и мы начнём с него.';
  } else if (/провер|правильно ли|верно ли/.test(text)) {
    body =
      'Чтобы проверить, пришлите решение по шагам, а не только ответ: так лучше видно, где возникла неточность. ' +
      'Автоматической проверки решений в демо-режиме нет.';
  } else if (/подсказ|задач|с чего начат|как решат/.test(text)) {
    body =
      'Подсказка без готового ответа: 1) своими словами выпишите, что дано и что требуется найти; ' +
      `2) вспомните, какая идея темы «${topicTitle}» тут применима: ${topicSummary} ` +
      '3) сделайте один первый шаг и пришлите его. Остальное разберём по очереди.';
  } else if (/пример/.test(text)) {
    body =
      `Пример лучше строить от идеи темы «${topicTitle}»: ${topicSummary} ` +
      'Придумайте простой случай, решите его по шагам и пришлите ход рассуждений.';
  } else if (/объясн|расскаж|что такое/.test(text)) {
    body =
      `Объясню простыми словами. Главная идея темы «${topicTitle}»: ${topicSummary} ` +
      'Если что-то остаётся неясным, назовите конкретное слово или шаг.';
  } else {
    body =
      `Вы написали: «${excerpt(message)}». Свяжем это с темой «${topicTitle}»: ${topicSummary} ` +
      'Попробуйте сформулировать, как ваш вопрос относится к этой идее.';
  }

  return `${body}\n\n${FOLLOW_UP[request.intent]}`;
}

/** Чистая функция: удобно проверять без таймеров и без интерфейса. */
export function buildDemoReply(input: TutorReplyInput): string {
  return input.message === null ? buildIntro(input) : buildAnswer(input, input.message);
}

function isValidInput(input: TutorReplyInput | undefined): input is TutorReplyInput {
  return (
    !!input &&
    !!input.request &&
    !!input.context &&
    typeof input.context.topicTitle === 'string' &&
    input.context.topicTitle !== '' &&
    typeof input.context.topicSummary === 'string' &&
    (input.message === null || typeof input.message === 'string')
  );
}

export interface DemoTutorOptions {
  /** Имитация времени ответа, мс. В проверках ставится 0. */
  delayMs?: number;
}

export function createDemoTutor({ delayMs = 800 }: DemoTutorOptions = {}): TutorProvider {
  return {
    async reply(input: TutorReplyInput): Promise<TutorReply> {
      if (!isValidInput(input)) throw new Error('Некорректный запрос к демо-репетитору');
      if (delayMs > 0) await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
      return { text: buildDemoReply(input), isDemo: true };
    },
  };
}
