import type { ProgressState, Subject, SubjectContent, TopicContent } from '../types';
import { DEFAULT_GRADE, EMPTY_PROGRESS } from './progress/model';
import { resolveTopicStatuses, type TopicInput } from './topicRules';

// УЧЕБНЫЙ МАТЕРИАЛ (структура курса): предметы, темы и число уроков в каждой теме.
// Здесь нет прогресса ученика: пройденные уроки и результаты хранятся отдельно (data/progress)
// и накладываются на этот материал функцией getSubjects. Наборы тем демонстрационные: это не полная
// программа курса, и она не проверялась на соответствие официальным программам.
// Чтобы добавить класс, достаточно новой записи в contentByGrade, интерфейс менять не нужно.

export { DEFAULT_GRADE };

interface TopicOptions {
  restricted?: boolean;
}

function topic(id: string, title: string, summary: string, lessonsTotal: number, options: TopicOptions = {}): TopicContent {
  return { id, title, summary, lessonsTotal, ...options };
}

type SubjectDraft = Omit<Subject, 'grade' | 'topics' | 'progress' | 'lessonsDone' | 'lessonsTotal' | 'nextTopic'> & {
  topics: TopicInput[];
};

/** Собирает предмет из тем с прогрессом и вычисляет статусы и итоги. Экспортируется для проверок. */
export function buildSubject(grade: number, draft: SubjectDraft): Subject {
  const topics = resolveTopicStatuses(draft.topics);
  const lessonsDone = topics.reduce((sum, t) => sum + t.lessonsDone, 0);
  const lessonsTotal = topics.reduce((sum, t) => sum + t.lessonsTotal, 0);
  const next =
    topics.find((t) => t.status === 'in_progress') ??
    topics.find((t) => t.status === 'available') ??
    topics[topics.length - 1];

  return {
    ...draft,
    topics,
    grade,
    lessonsDone,
    lessonsTotal,
    progress: lessonsTotal > 0 ? Math.round((lessonsDone / lessonsTotal) * 100) : 0,
    nextTopic: next ? next.title : '',
  };
}

const grade8: SubjectContent[] = [
  {
    id: 'math',
    name: 'Математика',
    icon: 'math',
    accent: '#7c8cff',
    accent2: '#5ad1ff',
    description: 'Алгебра и геометрия для 8 класса: дроби, корни, квадратные уравнения и первые темы по четырёхугольникам.',
    topics: [
      topic('diagnostic', 'Диагностика', 'Проверка знаний по всем темам раздела.', 3),
      topic('fractions', 'Рациональные дроби', 'Сокращение, сложение и умножение алгебраических дробей.', 6),
      topic('roots', 'Квадратные корни', 'Арифметический квадратный корень, свойства и преобразования.', 6),
      topic('quadratic', 'Квадратные уравнения', 'Дискриминант, теорема Виета, неполные уравнения.', 8),
      topic('inequalities', 'Неравенства', 'Числовые неравенства и линейные неравенства с одной переменной.', 6),
      topic('powers', 'Степень с целым показателем', 'Свойства степеней и стандартный вид числа.', 5),
    ],
  },
  {
    id: 'physics',
    name: 'Физика',
    icon: 'physics',
    accent: '#b07cff',
    accent2: '#ff7cc8',
    description: 'Тепловые, электрические и световые явления. Простые опыты и пошаговый разбор задач.',
    topics: [
      topic('heat-motion', 'Тепловое движение и температура', 'Молекулы, температура и способы её измерения.', 5),
      topic('heat-transfer', 'Внутренняя энергия и теплопередача', 'Теплопроводность, конвекция и излучение.', 6),
      topic('heat-amount', 'Количество теплоты', 'Удельная теплоёмкость и расчёт количества теплоты.', 7),
      topic('melting', 'Плавление и кристаллизация', 'Агрегатные состояния вещества и графики нагревания.', 5),
      topic('current', 'Электрический ток и цепи', 'Сила тока, напряжение, сопротивление, закон Ома.', 7),
      topic('light', 'Световые явления', 'Отражение и преломление света, линзы.', 6),
    ],
  },
  {
    id: 'russian',
    name: 'Русский язык',
    icon: 'pen',
    accent: '#ff9f7c',
    accent2: '#ffd37c',
    description: 'Синтаксис и пунктуация простого предложения: члены предложения, однородные и обособленные члены, вводные слова.',
    topics: [
      topic('phrase', 'Словосочетание и простое предложение', 'Грамматическая основа, второстепенные члены предложения.', 7),
      topic('one-member', 'Односоставные предложения', 'Определённо-личные, неопределённо-личные, безличные.', 6),
      topic('homogeneous', 'Однородные члены предложения', 'Знаки препинания при однородных членах и обобщающих словах.', 5),
      topic('isolated', 'Обособленные члены предложения', 'Обособленные определения, обстоятельства и приложения.', 6),
      topic('introductory', 'Обращения и вводные слова', 'Выделение обращений и вводных конструкций на письме.', 5),
      topic('direct-speech', 'Прямая речь и диалог', 'Оформление прямой речи, диалога и цитат.', 4),
    ],
  },
  {
    id: 'english',
    name: 'Английский язык',
    icon: 'globe',
    accent: '#4fd8b4',
    accent2: '#5ad1ff',
    description: 'Основные времена, способы выражения будущего, модальные глаголы и страдательный залог.',
    topics: [
      topic('present', 'Present Simple и Present Continuous', 'Повторение: привычки, факты и действия в момент речи.', 6),
      topic('past', 'Past Simple и Past Continuous', 'Рассказ о прошлом: законченные и длительные действия.', 5),
      topic('present-perfect', 'Present Perfect', 'Результат действия и жизненный опыт.', 6),
      topic('future', 'Способы выражения будущего', 'Will, be going to и Present Continuous для планов.', 5),
      topic('modals', 'Модальные глаголы', 'Can, must, should, have to: возможность, долг, совет.', 5),
      topic('first-conditional', 'Условные предложения 1-го типа', 'Реальные условия и их последствия.', 5),
      topic('passive', 'Страдательный залог', 'Образование и употребление Passive Voice.', 6),
    ],
  },
  {
    id: 'history',
    name: 'История',
    icon: 'landmark',
    accent: '#ffc46b',
    accent2: '#ff8f6b',
    description: 'Россия XVIII века и Европа эпохи Просвещения: преобразования, правители и причины революции во Франции.',
    topics: [
      topic('peter', 'Преобразования Петра I', 'Реформы управления, армии и экономики.', 6),
      topic('palace-coups', 'Эпоха дворцовых переворотов', 'Смена правителей и борьба придворных групп.', 4),
      topic('catherine', 'Правление Екатерины II', 'Внутренняя политика и «просвещённый абсолютизм».', 6),
      topic('foreign-policy', 'Внешняя политика России в XVIII веке', 'Войны, присоединение территорий и международное положение.', 5),
      topic('enlightenment', 'Эпоха Просвещения', 'Идеи просветителей и их влияние на общество.', 5),
      topic('french-revolution', 'Великая французская революция', 'Причины, основные события и итоги.', 6),
    ],
  },
  {
    id: 'biology',
    name: 'Биология',
    icon: 'leaf',
    accent: '#7be07b',
    accent2: '#4fd8b4',
    description: 'Человек и его здоровье: как устроены и работают основные системы органов.',
    topics: [
      topic('tissues', 'Клетки и ткани организма человека', 'Типы тканей и их функции.', 5),
      topic('skeleton', 'Опорно-двигательная система', 'Скелет, мышцы и осанка.', 6),
      topic('blood', 'Кровь и кровообращение', 'Состав крови, сердце, сосуды, круги кровообращения.', 6),
      topic('respiration', 'Дыхательная система', 'Строение органов дыхания и газообмен.', 5),
      topic('digestion', 'Пищеварительная система', 'Путь пищи и работа пищеварительных желёз.', 6),
      topic('nervous', 'Нервная система', 'Головной и спинной мозг, рефлексы.', 7),
    ],
  },
  {
    id: 'geography',
    name: 'География',
    icon: 'landmark',
    accent: '#4ade80',
    accent2: '#22c55e',
    description: 'Атмосфера, климат, природные зоны и население Земли. Учебные темы для повторения в 8 классе.',
    topics: [
      topic('atmosphere', 'Атмосфера и климат', 'Состав атмосферы, погода, климатообразующие факторы и климатические пояса.', 5),
      topic('russia-relief', 'Рельеф России', 'Основные формы рельефа и крупнейшие равнины и горные системы России.', 5),
      topic('russia-climate', 'Климат России', 'Климатические факторы, воздушные массы и распределение осадков.', 6),
      topic('inland-waters', 'Внутренние воды России', 'Реки, озёра, водохранилища и подземные воды.', 5),
      topic('natural-zones', 'Природные зоны России', 'Связь климата, почв, растительности и животного мира.', 6),
    ],
  },
  {
    id: 'geometry',
    name: 'Геометрия',
    icon: 'shapes',
    accent: '#f472b6',
    accent2: '#ec4899',
    description: 'Геометрические фигуры, признаки равенства, углы, четырёхугольники и доказательства.',
    topics: [
      topic('triangles', 'Треугольники и их свойства', 'Сумма углов треугольника, виды треугольников и внешние углы.', 6),
      topic('triangle-congruence', 'Равенство треугольников', 'Три основных признака равенства треугольников.', 6),
      topic('parallel-lines', 'Параллельные прямые', 'Признаки параллельности и углы при секущей.', 5),
      topic('quadrilaterals-geometry', 'Четырёхугольники', 'Свойства параллелограмма, прямоугольника, ромба и квадрата.', 6),
      topic('area', 'Площади фигур', 'Площади прямоугольника, параллелограмма и треугольника.', 5),
    ],
  },
  {
    id: 'literature',
    name: 'Литература',
    icon: 'feather',
    accent: '#fbbf24',
    accent2: '#f59e0b',
    description: 'Анализ художественного текста, характеров героев, авторской позиции и средств выразительности.',
    topics: [
      topic('literature-19', 'Русская литература XIX века', 'Исторический контекст и основные направления литературы XIX века.', 5),
      topic('gogol-overcoat', 'Н. В. Гоголь «Шинель»', 'Образ Акакия Акакиевича, детали повествования и тема маленького человека.', 5),
      topic('pushkin-captain', 'А. С. Пушкин «Капитанская дочка»', 'Честь, долг, милосердие и исторический фон повести.', 6),
      topic('fonvizin-minor', 'Д. И. Фонвизин «Недоросль»', 'Комедия, характеры героев и авторское отношение к воспитанию.', 5),
      topic('poetry-analysis', 'Анализ лирического произведения', 'Тема, идея, лирический герой, композиция и средства выразительности.', 4),
    ],
  }
];

const contentByGrade: Record<number, SubjectContent[]> = {
  8: grade8,
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Накладывает сохранённый прогресс на материал предмета. Статусы по-прежнему вычисляются правилами
 * открытия тем (topicRules): сохранённый прогресс закрытой темы игнорируется, а не открывает её.
 */
function composeSubject(grade: number, content: SubjectContent, progress: ProgressState): Subject {
  const saved = new Map(
    progress.topics.filter((e) => e.grade === grade && e.subjectId === content.id).map((e) => [e.topicId, e]),
  );

  const inputs: TopicInput[] = content.topics.map((t) => {
    const entry = saved.get(t.id);
    const lessonsDone = clamp(entry?.lessonsDone ?? 0, 0, t.lessonsTotal);
    return {
      id: t.id,
      title: t.title,
      summary: t.summary,
      lessonsTotal: t.lessonsTotal,
      lessonsDone,
      // Результат проверки имеет смысл только у начатой темы (то же правило проверяет validate.ts).
      ...(entry?.lastScore !== undefined && lessonsDone > 0 ? { lastScore: entry.lastScore } : {}),
      ...(t.restricted ? { restricted: true } : {}),
    };
  });

  // Тема, закрытая порядком открытия, не может иметь прогресса, даже если он есть в сохранённых данных.
  const statuses = resolveTopicStatuses(inputs);
  const topics = inputs.map((input, i): TopicInput => {
    if (statuses[i].status !== 'locked') return input;
    const { lastScore: _ignored, ...rest } = input;
    return { ...rest, lessonsDone: 0 };
  });

  return buildSubject(grade, {
    id: content.id,
    name: content.name,
    icon: content.icon,
    accent: content.accent,
    accent2: content.accent2,
    description: content.description,
    topics,
  });
}

export function getAvailableGrades(): number[] {
  return Object.keys(contentByGrade).map(Number).sort((a, b) => a - b);
}

/** Предметы класса с наложенным прогрессом. Без прогресса — «чистый» курс: открыта только первая тема. */
export function getSubjects(grade: number, progress: ProgressState = EMPTY_PROGRESS): Subject[] {
  return (contentByGrade[grade] ?? []).map((content) => composeSubject(grade, content, progress));
}

export function getSubjectById(id: string, grade: number, progress: ProgressState = EMPTY_PROGRESS): Subject | undefined {
  return getSubjects(grade, progress).find((subject) => subject.id === id);
}

/** Общий прогресс по всем предметам, взвешенный по числу уроков. */
export function getOverallProgress(subjects: Subject[]): number {
  const done = subjects.reduce((sum, s) => sum + s.lessonsDone, 0);
  const total = subjects.reduce((sum, s) => sum + s.lessonsTotal, 0);
  return total > 0 ? Math.round((done / total) * 100) : 0;
}
