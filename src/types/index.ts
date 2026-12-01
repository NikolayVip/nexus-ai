export type IconName =
  | 'home' | 'book' | 'spark' | 'tasks' | 'chart'
  | 'math' | 'physics' | 'pen' | 'globe' | 'landmark' | 'leaf' | 'shapes' | 'feather'
  | 'arrow' | 'flame' | 'clock' | 'check' | 'target'
  | 'lock' | 'play' | 'refresh' | 'trash';

export type TopicStatus = 'completed' | 'in_progress' | 'available' | 'locked';

export interface Topic {
  id: string;
  title: string;
  summary: string;
  status: TopicStatus;
  lessonsDone: number;
  lessonsTotal: number;
  /** Результат последней проверки по теме, 0–100. Необязателен: нет данных — нет оснований для повторения. */
  lastScore?: number;
  /** Особое ограничение: тема закрыта, даже если она первая или предыдущая пройдена. */
  restricted?: boolean;
}

export interface Subject {
  id: string;
  grade: number;
  name: string;
  icon: IconName;
  accent: string;
  accent2: string;
  description: string;
  topics: Topic[];
  // Ниже — значения, вычисляемые из topics (см. data/subjects.ts).
  progress: number;
  lessonsDone: number;
  lessonsTotal: number;
  nextTopic: string;
}

/** Тема в учебном материале: только структура курса, без прогресса ученика. */
export interface TopicContent {
  id: string;
  title: string;
  summary: string;
  lessonsTotal: number;
  /** Особое ограничение: тема закрыта независимо от прогресса (см. data/topicRules.ts). */
  restricted?: boolean;
}

/** Предмет в учебном материале. Прогресс накладывается на него в data/subjects.ts. */
export interface SubjectContent {
  id: string;
  name: string;
  icon: IconName;
  accent: string;
  accent2: string;
  description: string;
  topics: TopicContent[];
}

/**
 * Сохранённый прогресс по теме. Статус темы НЕ хранится: он вычисляется из lessonsDone правилами
 * открытия тем, чтобы не появилось второго источника истины.
 */
export interface TopicProgress {
  grade: number;
  subjectId: string;
  topicId: string;
  /** Число уроков, которые ученик сам отметил пройденными. */
  lessonsDone: number;
  /** ISO-время последнего занятия по теме. */
  lastStudiedAt?: string;
  /** Результат последней проверки по теме, 0–100. Заполняется только реальной проверкой. */
  lastScore?: number;
}

/** Результат задания. Текст ответа не хранится: для текущих сценариев он не нужен. */
export interface TaskResult {
  id: string;
  grade: number;
  subjectId: string;
  topicId: string;
  /** Правильность последней попытки. Неверные результаты — это и есть «ошибки» ученика. */
  correct: boolean;
  attempts: number;
  /** ISO-время последней попытки. */
  completedAt: string;
}

/** Отдельная запись о полном прохождении теста. Сохраняется каждая попытка, включая повторы. */
export interface QuizAttempt {
  id: string;
  grade: number;
  subjectId: string;
  topicId: string;
  assignmentId: string;
  title: string;
  correctAnswers: number;
  totalQuestions: number;
  score: number;
  completedAt: string;
}

/** Профиль ученика. Имя пока не хранится: в приложении нет ни регистрации, ни настроек профиля. */
export interface StudentProfile {
  /** Выбранный класс: определяет, какой учебный материал показывается. */
  grade: number;
}

/** Цель «пройти тему». Прогресс по цели не хранится, он вычисляется из уроков темы (data/goals.ts). */
export interface StoredGoal {
  id: string;
  kind: 'complete_topic';
  grade: number;
  subjectId: string;
  topicId: string;
  createdAt: string;
}

/** Всё, что сохраняется в браузере (формат версии 1). */
export interface ProgressState {
  version: 1;
  profile: StudentProfile;
  goals: StoredGoal[];
  topics: TopicProgress[];
  /** Дни (YYYY-MM-DD по местному времени), в которые было реальное занятие. */
  studyDays: string[];
  taskResults: TaskResult[];
  /** История полных прохождений тестов. Необязательна для совместимости со старыми сохранениями. */
  quizAttempts?: QuizAttempt[];
}

/** Что именно ученик хочет сделать с ИИ-репетитором. */
export type TutorIntent = 'continue' | 'practice' | 'learn' | 'review';

/** Контракт будущей сессии с ИИ-репетитором: репетитор получит предмет, тему и намерение. */
export interface TutorSessionRequest {
  subjectId: string;
  topicId: string;
  intent: TutorIntent;
}

/** Сообщение в диалоге с репетитором. */
export interface TutorMessage {
  id: number;
  role: 'user' | 'tutor';
  text: string;
  /** true для заготовленных демо-ответов: интерфейс обязан помечать их как демонстрационные. */
  isDemo: boolean;
}

/** Данные о теме, которые получает репетитор (будущая модель не должна сама лезть в хранилище данных). */
export interface TutorTopicContext {
  subjectName: string;
  topicTitle: string;
  topicSummary: string;
  topicStatus: TopicStatus;
  lessonsDone: number;
  lessonsTotal: number;
  lastScore?: number;
}

export interface TutorReplyInput {
  request: TutorSessionRequest;
  context: TutorTopicContext;
  /** Вся переписка ДО последнего сообщения ученика. При обычной отправке последнее сообщение уже в истории;
   *  при retry (повторе после ошибки) оно исключается из истории и передаётся только в поле message. */
  history: TutorMessage[];
  /** Последнее сообщение ученика; null — ученик только начал занятие, репетитор открывает разговор сам. */
  message: string | null;
}

export interface TutorReply {
  text: string;
  isDemo: boolean;
}

/** Единственная точка, которую нужно заменить, чтобы подключить настоящую модель. */
export interface TutorProvider {
  reply(input: TutorReplyInput): Promise<TutorReply>;
}

export interface RecommendedAction {
  id: string;
  intent: TutorIntent;
  topicId: string;
  title: string;
  description: string;
}

export type GoalStatus = 'active' | 'done';

export interface Goal {
  id: string;
  title: string;
  subject: string;
  progress: number;
  /** Срок цели. Необязателен: сроки пока нигде не задаются, поэтому выдумывать их нельзя. */
  deadline?: string;
  status: GoalStatus;
}

export interface NavItem {
  id: string;
  label: string;
  icon: IconName;
  /** Если путь не задан, раздел ещё не реализован и показывается как «скоро». */
  to?: string;
}
