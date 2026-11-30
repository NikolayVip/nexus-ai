export interface QuizQuestion {
  id: string;
  prompt: string;
  type: 'multiple-choice' | 'numeric' | 'short-text';
  options?: string[];
  correctIndex?: number;
  correctAnswer?: string;
  tolerance?: number;
  explanation: string;
}

export interface QuizAssignment {
  id: string;
  title: string;
  subjectId: string;
  topicId: string;
  description: string;
  questions: QuizQuestion[];
}

/** Первые проверочные задания по программе 8 класса. */
export const assignments: QuizAssignment[] = [
  {
    id: 'math-fractions-1', title: 'Рациональные дроби', subjectId: 'math', topicId: 'fractions',
    description: 'Сокращение и действия с алгебраическими дробями.',
    questions: [
      { type: 'multiple-choice', id: 'fraction-1', prompt: 'При каких значениях x дробь 1/(x − 4) не определена?', options: ['Только при x = 4', 'При x = 0', 'При x = −4', 'При всех x'], correctIndex: 0, explanation: 'Знаменатель не должен равняться нулю: x − 4 = 0, значит x = 4.' },
      { type: 'multiple-choice', id: 'fraction-2', prompt: 'Сократи дробь (x² − 9)/(x − 3).', options: ['x − 3', 'x + 3, при x ≠ 3', 'x + 3 при любых x', 'x² + 3'], correctIndex: 1, explanation: 'x² − 9 = (x − 3)(x + 3). Сокращаем общий множитель, сохраняя ограничение x ≠ 3.' },
      { type: 'multiple-choice', id: 'fraction-3', prompt: 'Чему равно 2/x + 3/x при x ≠ 0?', options: ['5/x', '5/(2x)', '6/x²', '5'], correctIndex: 0, explanation: 'Знаменатели одинаковые, поэтому складываем числители: (2 + 3)/x = 5/x.' },
    ],
  },
  {
    id: 'math-roots-1', title: 'Квадратные корни', subjectId: 'math', topicId: 'roots',
    description: 'Арифметический квадратный корень и его свойства.',
    questions: [
      { type: 'multiple-choice', id: 'root-1', prompt: 'Чему равно √81?', options: ['8', '9', '−9', '±9'], correctIndex: 1, explanation: 'Арифметический квадратный корень неотрицателен. Так как 9² = 81, √81 = 9.' },
      { type: 'multiple-choice', id: 'root-2', prompt: 'Упрости √(25 · 4).', options: ['10', '20', '100', '√29'], correctIndex: 0, explanation: '√(25 · 4) = √100 = 10.' },
      { type: 'multiple-choice', id: 'root-3', prompt: 'Какое значение имеет √(x²) при x = −6?', options: ['−6', '6', '36', '−36'], correctIndex: 1, explanation: '√(x²) = |x|. Поэтому при x = −6 результат равен 6.' },
    ],
  },
  {
    id: 'math-quadratic-1', title: 'Квадратные уравнения', subjectId: 'math', topicId: 'quadratic',
    description: 'Решение простых квадратных уравнений.',
    questions: [
      { type: 'multiple-choice', id: 'quadratic-1', prompt: 'Реши уравнение x² = 25.', options: ['x = 5', 'x = −5', 'x = −5 или x = 5', 'x = 25'], correctIndex: 2, explanation: 'И 5², и (−5)² равны 25, поэтому два корня: −5 и 5.' },
      { type: 'multiple-choice', id: 'quadratic-2', prompt: 'Чему равен дискриминант уравнения x² − 5x + 6 = 0?', options: ['1', '5', '25', '−1'], correctIndex: 0, explanation: 'D = b² − 4ac = (−5)² − 4 · 1 · 6 = 25 − 24 = 1.' },
      { type: 'multiple-choice', id: 'quadratic-3', prompt: 'Какие корни у уравнения (x − 2)(x + 3) = 0?', options: ['2 и 3', '−2 и 3', '2 и −3', '−2 и −3'], correctIndex: 2, explanation: 'Произведение равно нулю, когда хотя бы один множитель равен нулю: x = 2 или x = −3.' },
      { id: 'quadratic-q1', prompt: 'Решите уравнение: x² - 5x + 6 = 0.', type: 'multiple-choice', options: ['x = 2 и x = 3', 'x = -2 и x = -3', 'x = 1 и x = 6', 'x = -1 и x = -6'], correctIndex: 0, explanation: 'Разложим квадратный трёхчлен на множители: x² - 5x + 6 = (x - 2)(x - 3). Произведение равно нулю, если хотя бы один множитель равен нулю. Получаем два корня: x = 2 и x = 3.' },
      { id: 'quadratic-q2', prompt: 'Найдите дискриминант уравнения 2x² - 3x - 2 = 0.', type: 'multiple-choice', options: ['D = 7', 'D = 25', 'D = 9', 'D = -7'], correctIndex: 1, explanation: 'Для квадратного уравнения ax² + bx + c = 0 дискриминант вычисляется по формуле D = b² - 4ac. Здесь a = 2, b = -3, c = -2. Подставляем значения: D = (-3)² - 4 · 2 · (-2) = 9 + 16 = 25.' },
      { id: 'quadratic-q3', prompt: 'Решите уравнение x² - 9 = 0. Укажите больший корень.', type: 'numeric', correctAnswer: '3', tolerance: 0.01, explanation: 'Перенесём 9 в правую часть: x² = 9. Извлекаем квадратный корень с учётом двух возможных знаков: x = ±3. Уравнение имеет два корня, -3 и 3. Больший из них равен 3.' },
      { id: 'quadratic-q4', prompt: 'Объясните коротко, при каком значении дискриминанта квадратное уравнение имеет два различных действительных корня.', type: 'short-text', correctAnswer: 'D > 0', explanation: 'Количество действительных корней квадратного уравнения зависит от дискриминанта D = b² - 4ac. Если D > 0, квадратный корень из дискриминанта существует и отличен от нуля, поэтому формула корней даёт два различных действительных значения.' }
    ],
  },
  {
    id: 'math-quadrilaterals-1', title: 'Четырёхугольники', subjectId: 'geometry', topicId: 'quadrilaterals-geometry',
    description: 'Свойства параллелограмма, прямоугольника и квадрата.',
    questions: [
      { type: 'multiple-choice', id: 'quad-1', prompt: 'Чему равна сумма внутренних углов четырёхугольника?', options: ['180°', '270°', '360°', '540°'], correctIndex: 2, explanation: 'Любой четырёхугольник можно разделить диагональю на два треугольника: 180° + 180° = 360°.' },
      { type: 'multiple-choice', id: 'quad-2', prompt: 'Что верно для диагоналей прямоугольника?', options: ['Они равны', 'Они всегда перпендикулярны', 'Одна всегда вдвое длиннее другой', 'Они не пересекаются'], correctIndex: 0, explanation: 'Диагонали прямоугольника равны и точкой пересечения делятся пополам.' },
      { type: 'multiple-choice', id: 'quad-3', prompt: 'Как называется параллелограмм, у которого все стороны равны и все углы прямые?', options: ['Трапеция', 'Ромб', 'Прямоугольник', 'Квадрат'], correctIndex: 3, explanation: 'Квадрат одновременно является прямоугольником и ромбом.' },
    ],
  },
  {
    id: 'physics-heat-motion-1', title: 'Тепловое движение и температура', subjectId: 'physics', topicId: 'heat-motion',
    description: 'Молекулы, температура и измерение теплового состояния тел.',
    questions: [
      { type: 'multiple-choice', id: 'physics-heat-1', prompt: 'Что происходит с частицами вещества при нагревании?', options: ['Они обычно движутся быстрее', 'Они перестают двигаться', 'Они всегда становятся крупнее', 'Они исчезают'], correctIndex: 0, explanation: 'При нагревании средняя кинетическая энергия частиц обычно увеличивается, поэтому их движение становится интенсивнее.' },
      { type: 'multiple-choice', id: 'physics-heat-2', prompt: 'Какой прибор измеряет температуру?', options: ['Динамометр', 'Термометр', 'Амперметр', 'Барометр'], correctIndex: 1, explanation: 'Температуру измеряют термометром.' },
      { type: 'multiple-choice', id: 'physics-heat-3', prompt: 'В каких единицах в СИ измеряется температура?', options: ['В ньютонах', 'В джоулях', 'В кельвинах', 'В ваттах'], correctIndex: 2, explanation: 'Основная единица температуры в Международной системе единиц (СИ) — кельвин.' },
    ],
  },
  {
    id: 'russian-phrase-1', title: 'Словосочетание и простое предложение', subjectId: 'russian', topicId: 'phrase',
    description: 'Грамматическая основа и связь слов в предложении.',
    questions: [
      { type: 'multiple-choice', id: 'russian-phrase-1', prompt: 'В каком варианте есть грамматическая основа?', options: ['В зелёном лесу', 'Быстро и аккуратно', 'Птицы прилетели', 'Очень интересный'], correctIndex: 2, explanation: 'В сочетании «птицы прилетели» есть подлежащее «птицы» и сказуемое «прилетели».' },
      { type: 'multiple-choice', id: 'russian-phrase-2', prompt: 'Какой вопрос обычно задают от главного слова к зависимому в словосочетании?', options: ['Вопрос по смысловой связи', 'Только вопрос «кто?»', 'Только вопрос «где?»', 'Никакой вопрос задать нельзя'], correctIndex: 0, explanation: 'Связь в словосочетании определяют по смыслу и грамматическому вопросу от главного слова к зависимому.' },
      { type: 'multiple-choice', id: 'russian-phrase-3', prompt: 'Какое сочетание слов не является словосочетанием?', options: ['читать книгу', 'осенний вечер', 'очень громко', 'вечер наступил'], correctIndex: 3, explanation: '«Вечер наступил» — грамматическая основа предложения, а не словосочетание.' },
    ],
  },
  {
    id: 'english-present-1', title: 'Present Simple и Present Continuous', subjectId: 'english', topicId: 'present',
    description: 'Выбор времени для привычек и действий прямо сейчас.',
    questions: [
      { type: 'multiple-choice', id: 'english-present-1', prompt: 'Choose the correct option: She ___ to school every day.', options: ['go', 'goes', 'is go', 'going'], correctIndex: 1, explanation: 'В Present Simple с he, she, it к глаголу обычно добавляется -s: she goes.' },
      { type: 'multiple-choice', id: 'english-present-2', prompt: 'Choose the correct option: Look! They ___ football now.', options: ['play', 'plays', 'are playing', 'played'], correctIndex: 2, explanation: 'Слово now указывает на действие в процессе: Present Continuous, are playing.' },
      { type: 'multiple-choice', id: 'english-present-3', prompt: 'Which sentence describes a habit?', options: ['I am sleeping now.', 'I usually walk to school.', 'I walked yesterday.', 'I will walk tomorrow.'], correctIndex: 1, explanation: 'Usually обозначает регулярное действие, поэтому используется Present Simple.' },
    ],
  },
  {
    id: 'history-peter-1', title: 'Преобразования Петра I', subjectId: 'history', topicId: 'peter',
    description: 'Основные направления реформ Петра I.',
    questions: [
      { type: 'multiple-choice', id: 'history-peter-1', prompt: 'Какой город стал новой столицей России при Петре I?', options: ['Москва', 'Казань', 'Санкт-Петербург', 'Новгород'], correctIndex: 2, explanation: 'Санкт-Петербург был основан в 1703 году и стал столицей России в начале XVIII века.' },
      { type: 'multiple-choice', id: 'history-peter-2', prompt: 'Для чего Пётр I проводил военные реформы?', options: ['Чтобы создать современную армию и флот', 'Чтобы отменить торговлю', 'Чтобы отказаться от морских портов', 'Чтобы упразднить образование'], correctIndex: 0, explanation: 'Реформы были направлены в том числе на создание регулярной армии и сильного флота.' },
      { type: 'multiple-choice', id: 'history-peter-3', prompt: 'Как назывался орган, созданный для управления церковными делами вместо патриарха?', options: ['Сенат', 'Синод', 'Коллегия иностранных дел', 'Земский собор'], correctIndex: 1, explanation: 'Святейший правительствующий синод стал высшим органом управления Русской церковью.' },
    ],
  },
  {
    id: 'biology-tissues-1', title: 'Клетки и ткани организма человека', subjectId: 'biology', topicId: 'tissues',
    description: 'Основные типы тканей и их функции.',
    questions: [
      { type: 'multiple-choice', id: 'biology-tissues-1', prompt: 'Какая ткань покрывает поверхность тела и выстилает многие органы?', options: ['Мышечная', 'Нервная', 'Эпителиальная', 'Соединительная'], correctIndex: 2, explanation: 'Эпителиальная ткань покрывает тело и выстилает внутренние поверхности органов.' },
      { type: 'multiple-choice', id: 'biology-tissues-2', prompt: 'Какая ткань проводит нервные импульсы?', options: ['Нервная', 'Костная', 'Жировая', 'Эпителиальная'], correctIndex: 0, explanation: 'Нервная ткань воспринимает раздражения и проводит нервные импульсы.' },
      { type: 'multiple-choice', id: 'biology-tissues-3', prompt: 'К какой ткани относится кровь?', options: ['Мышечной', 'Соединительной', 'Нервной', 'Эпителиальной'], correctIndex: 1, explanation: 'Кровь относится к жидким разновидностям соединительной ткани.' },
    ],
  },
];

// Расширенная программа проверок: по одному тесту на каждую тему, которая раньше не была покрыта.
const additionalTopicTests: QuizAssignment[] = [
  {
    id: 'math-inequalities-1', title: 'Неравенства', subjectId: 'math', topicId: 'inequalities',
    description: 'Сравнение чисел и линейные неравенства',
    questions: [
      { type: 'multiple-choice', id: 'math-inequalities-q1', prompt: 'Какое число удовлетворяет неравенству x > 3?', options: ['2', '3', '4', '−1'], correctIndex: 2, explanation: 'Подходит любое число строго больше 3; из вариантов это 4.' },
      { type: 'multiple-choice', id: 'math-inequalities-q2', prompt: 'Реши: x + 5 < 9.', options: ['x < 4', 'x > 4', 'x < 14', 'x > 14'], correctIndex: 0, explanation: 'Вычитаем 5 из обеих частей: x < 9 − 5, то есть x < 4.' },
      { type: 'multiple-choice', id: 'math-inequalities-q3', prompt: 'Как меняется знак неравенства при умножении обеих частей на отрицательное число?', options: ['Всегда исчезает', 'Меняется на противоположный', 'Не меняется', 'Уравнение становится равенством'], correctIndex: 1, explanation: 'При умножении или делении на отрицательное число знак неравенства меняют на противоположный.' },
    ],
  },
  {
    id: 'math-powers-1', title: 'Степень с целым показателем', subjectId: 'math', topicId: 'powers',
    description: 'Свойства степеней и стандартный вид числа',
    questions: [
      { type: 'multiple-choice', id: 'math-powers-q1', prompt: 'Чему равно 2³ · 2²?', options: ['2⁵ = 32', '4⁵ = 1024', '2⁶ = 64', '2 = 2'], correctIndex: 0, explanation: 'При умножении степеней с одинаковым основанием показатели складываются: 2^(3+2) = 2⁵.' },
      { type: 'multiple-choice', id: 'math-powers-q2', prompt: 'Чему равно 5⁰?', options: ['0', '1', '5', '25'], correctIndex: 1, explanation: 'Любое ненулевое число в нулевой степени равно 1.' },
      { type: 'multiple-choice', id: 'math-powers-q3', prompt: 'Представь 0,00042 в стандартном виде.', options: ['4,2 · 10⁻⁴', '42 · 10⁻⁴', '4,2 · 10⁴', '0,42 · 10⁻³'], correctIndex: 0, explanation: 'Переносим запятую на четыре позиции вправо: 4,2 · 10⁻⁴.' },
    ],
  },
  {
    id: 'math-pythagoras-1', title: 'Площади и теорема Пифагора', subjectId: 'geometry', topicId: 'area',
    description: 'Площади фигур и прямоугольные треугольники',
    questions: [
      { type: 'multiple-choice', id: 'math-pythagoras-q1', prompt: 'Найди площадь прямоугольника со сторонами 7 см и 4 см.', options: ['11 см²', '22 см²', '28 см²', '14 см²'], correctIndex: 2, explanation: 'Площадь прямоугольника равна произведению сторон: 7 · 4 = 28 см².' },
      { type: 'multiple-choice', id: 'math-pythagoras-q2', prompt: 'Катеты прямоугольного треугольника равны 3 и 4. Чему равна гипотенуза?', options: ['5', '6', '7', '25'], correctIndex: 0, explanation: 'По теореме Пифагора c² = 3² + 4² = 25, поэтому c = 5.' },
      { type: 'multiple-choice', id: 'math-pythagoras-q3', prompt: 'Как найти площадь треугольника?', options: ['Основание · высота', 'Основание · высота / 2', 'Сумма всех сторон', 'Длина · ширина · высота'], correctIndex: 1, explanation: 'Площадь треугольника равна половине произведения основания на высоту.' },
    ],
  },
  {
    id: 'physics-heat-transfer-1', title: 'Внутренняя энергия и теплопередача', subjectId: 'physics', topicId: 'heat-transfer',
    description: 'Внутренняя энергия и три вида теплопередачи',
    questions: [
      { type: 'multiple-choice', id: 'physics-heat-transfer-q1', prompt: 'Какой вид теплопередачи возможен в вакууме?', options: ['Только теплопроводность', 'Только конвекция', 'Излучение', 'Ни один'], correctIndex: 2, explanation: 'Излучение может передавать энергию через вакуум.' },
      { type: 'multiple-choice', id: 'physics-heat-transfer-q2', prompt: 'Какой способ теплопередачи связан с переносом потоков жидкости или газа?', options: ['Конвекция', 'Теплопроводность', 'Отражение', 'Кристаллизация'], correctIndex: 0, explanation: 'При конвекции тепло переносится движущимися слоями жидкости или газа.' },
      { type: 'multiple-choice', id: 'physics-heat-transfer-q3', prompt: 'Что обычно происходит с внутренней энергией тела при охлаждении без фазового перехода?', options: ['Увеличивается', 'Уменьшается', 'Всегда становится нулевой', 'Не может измениться'], correctIndex: 1, explanation: 'При охлаждении средняя энергия хаотического движения частиц обычно уменьшается.' },
    ],
  },
  {
    id: 'physics-heat-amount-1', title: 'Количество теплоты', subjectId: 'physics', topicId: 'heat-amount',
    description: 'Расчёт количества теплоты при нагревании',
    questions: [
      { type: 'multiple-choice', id: 'physics-heat-amount-q1', prompt: 'Как записывается формула количества теплоты при нагревании?', options: ['Q = cmΔt', 'Q = mv', 'Q = U/I', 'Q = F/S'], correctIndex: 0, explanation: 'Для нагревания или охлаждения без фазового перехода используют Q = cmΔt.' },
      { type: 'multiple-choice', id: 'physics-heat-amount-q2', prompt: 'Что означает c в формуле Q = cmΔt?', options: ['Скорость', 'Удельная теплоёмкость', 'Масса', 'Время'], correctIndex: 1, explanation: 'c обозначает удельную теплоёмкость вещества.' },
      { type: 'multiple-choice', id: 'physics-heat-amount-q3', prompt: 'Как изменится количество теплоты, если при прочих равных увеличить массу в 2 раза?', options: ['Уменьшится в 2 раза', 'Не изменится', 'Увеличится в 2 раза', 'Увеличится в 4 раза'], correctIndex: 2, explanation: 'В формуле Q = cmΔt количество теплоты прямо пропорционально массе.' },
    ],
  },
  {
    id: 'physics-melting-1', title: 'Плавление и кристаллизация', subjectId: 'physics', topicId: 'melting',
    description: 'Переходы между твёрдым и жидким состояниями',
    questions: [
      { type: 'multiple-choice', id: 'physics-melting-q1', prompt: 'Как называется переход из твёрдого состояния в жидкое?', options: ['Конденсация', 'Плавление', 'Испарение', 'Кристаллизация'], correctIndex: 1, explanation: 'Переход вещества из твёрдого состояния в жидкое называется плавлением.' },
      { type: 'multiple-choice', id: 'physics-melting-q2', prompt: 'Что происходит с температурой чистого кристаллического вещества во время плавления при постоянном давлении?', options: ['Растёт каждую секунду', 'Остаётся постоянной до окончания плавления', 'Сразу падает до нуля', 'Всегда равна 100 °C'], correctIndex: 1, explanation: 'Во время плавления энергия расходуется на изменение состояния, а температура чистого кристаллического вещества остаётся постоянной.' },
      { type: 'multiple-choice', id: 'physics-melting-q3', prompt: 'Как называется обратный плавлению процесс?', options: ['Кристаллизация', 'Сублимация', 'Конвекция', 'Диффузия'], correctIndex: 0, explanation: 'При кристаллизации жидкость переходит в твёрдое состояние.' },
    ],
  },
  {
    id: 'physics-current-1', title: 'Электрический ток и цепи', subjectId: 'physics', topicId: 'current',
    description: 'Сила тока, напряжение, сопротивление и закон Ома',
    questions: [
      { type: 'multiple-choice', id: 'physics-current-q1', prompt: 'Какой прибор измеряет силу тока?', options: ['Вольтметр', 'Амперметр', 'Термометр', 'Динамометр'], correctIndex: 1, explanation: 'Силу тока измеряют амперметром, который включают последовательно.' },
      { type: 'multiple-choice', id: 'physics-current-q2', prompt: 'По закону Ома сила тока равна…', options: ['I = U/R', 'I = UR', 'I = R/U', 'I = U + R'], correctIndex: 0, explanation: 'Закон Ома для участка цепи: I = U/R.' },
      { type: 'multiple-choice', id: 'physics-current-q3', prompt: 'Напряжение 12 В, сопротивление 4 Ом. Чему равен ток?', options: ['2 А', '3 А', '8 А', '48 А'], correctIndex: 1, explanation: 'I = U/R = 12/4 = 3 А.' },
    ],
  },
  {
    id: 'physics-light-1', title: 'Световые явления', subjectId: 'physics', topicId: 'light',
    description: 'Отражение, преломление и линзы',
    questions: [
      { type: 'multiple-choice', id: 'physics-light-q1', prompt: 'Как звучит закон отражения света?', options: ['Угол падения равен углу отражения', 'Угол падения всегда 90°', 'Свет всегда проходит сквозь зеркало', 'Угол отражения вдвое больше'], correctIndex: 0, explanation: 'Угол падения равен углу отражения; оба угла отсчитываются от перпендикуляра к поверхности.' },
      { type: 'multiple-choice', id: 'physics-light-q2', prompt: 'Какая линза собирает параллельные лучи в фокус?', options: ['Рассеивающая', 'Собирающая', 'Плоская пластинка', 'Любая непрозрачная'], correctIndex: 1, explanation: 'Собирающая линза сводит параллельные лучи к фокусу.' },
      { type: 'multiple-choice', id: 'physics-light-q3', prompt: 'Почему луч света меняет направление при переходе из воздуха в стекло?', options: ['Из-за преломления', 'Из-за конвекции', 'Из-за электрического тока', 'Из-за плавления'], correctIndex: 0, explanation: 'При переходе между средами свет меняет скорость, что может вызывать преломление.' },
    ],
  },
  {
    id: 'russian-one-member-1', title: 'Односоставные предложения', subjectId: 'russian', topicId: 'one-member',
    description: 'Типы односоставных предложений',
    questions: [
      { type: 'multiple-choice', id: 'russian-one-member-q1', prompt: 'Какое предложение определённо-личное?', options: ['Вечереет.', 'Люблю грозу в начале мая.', 'В дверь постучали.', 'На улице холодно.'], correctIndex: 1, explanation: 'Сказуемое «люблю» указывает на определённое лицо: я люблю.' },
      { type: 'multiple-choice', id: 'russian-one-member-q2', prompt: 'Какое предложение безличное?', options: ['Я читаю книгу.', 'Ребята пришли.', 'Мне нездоровится.', 'Птицы поют.'], correctIndex: 2, explanation: 'В предложении «Мне нездоровится» нет и не может быть подлежащего; состояние выражено безлично.' },
      { type: 'multiple-choice', id: 'russian-one-member-q3', prompt: 'Какое предложение неопределённо-личное?', options: ['Объявили посадку на поезд.', 'Солнце село.', 'Я пишу письмо.', 'Тихий вечер.'], correctIndex: 0, explanation: 'Действующее лицо не названо; сказуемое стоит в форме 3-го лица множественного числа.' },
    ],
  },
  {
    id: 'russian-homogeneous-1', title: 'Однородные члены предложения', subjectId: 'russian', topicId: 'homogeneous',
    description: 'Однородные члены и знаки препинания',
    questions: [
      { type: 'multiple-choice', id: 'russian-homogeneous-q1', prompt: 'Где нужна запятая?', options: ['На столе лежали книги тетради и карандаши.', 'На столе лежали книги, тетради и карандаши.', 'На столе лежали, книги тетради и карандаши.', 'На столе, лежали книги тетради и карандаши.'], correctIndex: 1, explanation: 'Между первыми однородными членами без одиночного союза ставится запятая; перед одиночным «и» запятая не нужна.' },
      { type: 'multiple-choice', id: 'russian-homogeneous-q2', prompt: 'В каком предложении есть однородные сказуемые?', options: ['Мальчик быстро бежал и смеялся.', 'Высокий дом стоял у реки.', 'Вечером стало прохладно.', 'Книга лежала на столе.'], correctIndex: 0, explanation: '«Бежал» и «смеялся» относятся к одному подлежащему и являются однородными сказуемыми.' },
      { type: 'multiple-choice', id: 'russian-homogeneous-q3', prompt: 'Какой союз обычно не требует запятой между двумя однородными членами?', options: ['И (одиночный)', 'А', 'Но', 'Однако'], correctIndex: 0, explanation: 'Между двумя однородными членами с одиночным союзом «и» запятая обычно не ставится.' },
    ],
  },
  {
    id: 'russian-isolated-1', title: 'Обособленные члены предложения', subjectId: 'russian', topicId: 'isolated',
    description: 'Обособленные определения и обстоятельства',
    questions: [
      { type: 'multiple-choice', id: 'russian-isolated-q1', prompt: 'В каком предложении причастный оборот после определяемого слова обособляется?', options: ['Дом, построенный недавно, уже заселили.', 'Построенный недавно дом уже заселили.', 'Дом построили недавно.', 'Недавно построили дом.'], correctIndex: 0, explanation: 'Причастный оборот после определяемого слова обычно выделяется запятыми.' },
      { type: 'multiple-choice', id: 'russian-isolated-q2', prompt: 'Как чаще всего выделяется деепричастный оборот?', options: ['Запятыми', 'Кавычками', 'Тире с обеих сторон всегда', 'Никак'], correctIndex: 0, explanation: 'Деепричастный оборот обычно обособляется запятыми.' },
      { type: 'multiple-choice', id: 'russian-isolated-q3', prompt: 'В каком варианте правильно поставлена запятая?', options: ['Улыбаясь он вошёл.', 'Улыбаясь, он вошёл.', 'Улыбаясь он, вошёл.', 'Улыбаясь; он вошёл.'], correctIndex: 1, explanation: 'Деепричастие «улыбаясь» обозначает добавочное действие и отделяется запятой.' },
    ],
  },
  {
    id: 'russian-introductory-1', title: 'Обращения и вводные слова', subjectId: 'russian', topicId: 'introductory',
    description: 'Обращения и вводные конструкции',
    questions: [
      { type: 'multiple-choice', id: 'russian-introductory-q1', prompt: 'В каком предложении слово «кажется» вводное?', options: ['Мне кажется, он прав.', 'Он кажется усталым.', 'Кажется, начался дождь.', 'Она кажется знакомой.'], correctIndex: 2, explanation: 'В «Кажется, начался дождь» слово выражает неуверенность говорящего и является вводным.' },
      { type: 'multiple-choice', id: 'russian-introductory-q2', prompt: 'Как правильно оформить обращение?', options: ['Маша открой окно.', 'Маша, открой окно.', 'Маша открой, окно.', 'Маша: открой, окно.'], correctIndex: 1, explanation: 'Обращение «Маша» отделяется запятой.' },
      { type: 'multiple-choice', id: 'russian-introductory-q3', prompt: 'Какой знак обычно ставят после вводного слова в начале предложения?', options: ['Запятую', 'Двоеточие всегда', 'Точку с запятой всегда', 'Никакой знак не нужен'], correctIndex: 0, explanation: 'Вводное слово в начале предложения обычно отделяется запятой.' },
    ],
  },
  {
    id: 'russian-direct-speech-1', title: 'Прямая речь и диалог', subjectId: 'russian', topicId: 'direct-speech',
    description: 'Пунктуация прямой речи и диалога',
    questions: [
      { type: 'multiple-choice', id: 'russian-direct-speech-q1', prompt: 'Выбери правильное оформление слов автора перед прямой речью.', options: ['Учитель сказал: «Начинаем урок».', 'Учитель сказал, «Начинаем урок».', 'Учитель сказал «Начинаем урок»:', 'Учитель: сказал «Начинаем урок».'], correctIndex: 0, explanation: 'После слов автора перед прямой речью ставят двоеточие, прямую речь заключают в кавычки.' },
      { type: 'multiple-choice', id: 'russian-direct-speech-q2', prompt: 'Как обычно оформляется каждая реплика диалога в новом абзаце?', options: ['С тире', 'В круглых скобках', 'Только в кавычках без знака', 'С двоеточия'], correctIndex: 0, explanation: 'Реплики диалога с новой строки обычно начинаются с тире.' },
      { type: 'multiple-choice', id: 'russian-direct-speech-q3', prompt: 'Какой знак ставят между словами автора и прямой речью, если слова автора идут после неё?', options: ['Тире', 'Двоеточие', 'Точку с запятой', 'Скобки'], correctIndex: 0, explanation: 'После прямой речи перед словами автора обычно ставят тире, с учётом типа предложения и его знаков.' },
    ],
  },
  {
    id: 'english-past-1', title: 'Past Simple и Past Continuous', subjectId: 'english', topicId: 'past',
    description: 'Рассказ о прошлом: факт и длительное действие',
    questions: [
      { type: 'multiple-choice', id: 'english-past-q1', prompt: 'Choose: We ___ TV when the phone rang.', options: ['watched', 'were watching', 'watch', 'are watching'], correctIndex: 1, explanation: 'Длительное действие, которое прервало другое событие в прошлом, выражается Past Continuous.' },
      { type: 'multiple-choice', id: 'english-past-q2', prompt: 'Choose the correct Past Simple form: She ___ home yesterday.', options: ['go', 'goed', 'went', 'gone'], correctIndex: 2, explanation: 'Past Simple от go имеет неправильную форму went.' },
      { type: 'multiple-choice', id: 'english-past-q3', prompt: 'Which time expression often signals Past Simple?', options: ['at the moment', 'every day', 'last weekend', 'since 2020'], correctIndex: 2, explanation: 'Last weekend указывает на завершённый период в прошлом.' },
    ],
  },
  {
    id: 'english-present-perfect-1', title: 'Present Perfect', subjectId: 'english', topicId: 'present-perfect',
    description: 'Опыт и результат к настоящему моменту',
    questions: [
      { type: 'multiple-choice', id: 'english-present-perfect-q1', prompt: 'Choose: I have never ___ sushi.', options: ['eat', 'ate', 'eaten', 'eating'], correctIndex: 2, explanation: 'После have/has в Present Perfect используется третья форма глагола: eaten.' },
      { type: 'multiple-choice', id: 'english-present-perfect-q2', prompt: 'Which sentence is in Present Perfect?', options: ['She has finished her homework.', 'She finished yesterday.', 'She is finishing now.', 'She will finish tomorrow.'], correctIndex: 0, explanation: 'Present Perfect образуется have/has + past participle.' },
      { type: 'multiple-choice', id: 'english-present-perfect-q3', prompt: 'Which word commonly fits Present Perfect for life experience?', options: ['ever', 'yesterday', 'last Monday', 'ago'], correctIndex: 0, explanation: 'Ever часто используется в вопросах о жизненном опыте.' },
    ],
  },
  {
    id: 'english-future-1', title: 'Способы выражения будущего', subjectId: 'english', topicId: 'future',
    description: 'Will, be going to и планы',
    questions: [
      { type: 'multiple-choice', id: 'english-future-q1', prompt: 'Choose: Look at those clouds! It ___ rain.', options: ['is going to', 'was', 'has', 'did'], correctIndex: 0, explanation: 'Наблюдаемые признаки позволяют предсказать ближайшее событие: be going to rain.' },
      { type: 'multiple-choice', id: 'english-future-q2', prompt: 'Choose the spontaneous decision: The phone is ringing. I ___ answer it.', options: ['am going to', 'will', 'did', 'have'], correctIndex: 1, explanation: 'Will часто используется для решения, принятого в момент речи.' },
      { type: 'multiple-choice', id: 'english-future-q3', prompt: 'Choose the planned arrangement: We ___ the dentist at 5 tomorrow.', options: ['see', 'are seeing', 'saw', 'have seen'], correctIndex: 1, explanation: 'Present Continuous может описывать заранее согласованную будущую встречу.' },
    ],
  },
  {
    id: 'english-modals-1', title: 'Модальные глаголы', subjectId: 'english', topicId: 'modals',
    description: 'Возможность, обязанность и совет',
    questions: [
      { type: 'multiple-choice', id: 'english-modals-q1', prompt: 'Which modal gives advice?', options: ['must', 'should', 'can', 'may not'], correctIndex: 1, explanation: 'Should используют, чтобы дать совет.' },
      { type: 'multiple-choice', id: 'english-modals-q2', prompt: 'You ___ wear a seat belt. It is the law.', options: ['might', 'must', 'could', 'would'], correctIndex: 1, explanation: 'Must выражает сильную обязанность.' },
      { type: 'multiple-choice', id: 'english-modals-q3', prompt: 'Which sentence expresses ability?', options: ['I can swim.', 'I must swim.', 'I should swim.', 'I have to swim.'], correctIndex: 0, explanation: 'Can выражает умение или возможность.' },
    ],
  },
  {
    id: 'english-first-conditional-1', title: 'Условные предложения 1-го типа', subjectId: 'english', topicId: 'first-conditional',
    description: 'Реальное условие в будущем',
    questions: [
      { type: 'multiple-choice', id: 'english-first-conditional-q1', prompt: 'Choose: If it rains, we ___ at home.', options: ['will stay', 'stayed', 'would stayed', 'stay yesterday'], correctIndex: 0, explanation: 'В First Conditional в придаточной части используется Present Simple, в главной часто will + verb.' },
      { type: 'multiple-choice', id: 'english-first-conditional-q2', prompt: 'Which form follows "if" in a usual First Conditional?', options: ['will + verb', 'Present Simple', 'Past Perfect', 'to + verb'], correctIndex: 1, explanation: 'После if для реального условия обычно ставят Present Simple, а не will.' },
      { type: 'multiple-choice', id: 'english-first-conditional-q3', prompt: 'Complete: If you study, you ___ the test.', options: ['pass yesterday', 'will pass', 'passed tomorrow', 'would passed'], correctIndex: 1, explanation: 'Will pass обозначает вероятный будущий результат условия.' },
    ],
  },
  {
    id: 'english-passive-1', title: 'Страдательный залог', subjectId: 'english', topicId: 'passive',
    description: 'Образование Passive Voice',
    questions: [
      { type: 'multiple-choice', id: 'english-passive-q1', prompt: 'Choose the passive form: The room ___ every day.', options: ['cleans', 'is cleaned', 'cleaned', 'is cleaning'], correctIndex: 1, explanation: 'Present Simple Passive: am/is/are + past participle.' },
      { type: 'multiple-choice', id: 'english-passive-q2', prompt: 'Which sentence is passive?', options: ['The chef cooked dinner.', 'Dinner was cooked by the chef.', 'The chef is cooking.', 'The chef cooks well.'], correctIndex: 1, explanation: 'В страдательном залоге подлежащее испытывает действие: Dinner was cooked.' },
      { type: 'multiple-choice', id: 'english-passive-q3', prompt: 'Complete: English ___ in many countries.', options: ['speaks', 'is spoken', 'spoken', 'is speaking'], correctIndex: 1, explanation: 'Правильно: is spoken, форма Present Simple Passive.' },
    ],
  },
  {
    id: 'history-palace-coups-1', title: 'Эпоха дворцовых переворотов', subjectId: 'history', topicId: 'palace-coups',
    description: 'Причины и особенности смены власти в XVIII веке',
    questions: [
      { type: 'multiple-choice', id: 'history-palace-coups-q1', prompt: 'Какой документ Петра I повлиял на дворцовые перевороты, разрешив монарху назначать наследника?', options: ['Указ о престолонаследии 1722 года', 'Соборное уложение 1649 года', 'Манифест об отмене крепостного права', 'Конституция 1906 года'], correctIndex: 0, explanation: 'Указ 1722 года позволял императору самому назначить наследника престола.' },
      { type: 'multiple-choice', id: 'history-palace-coups-q2', prompt: 'Кто занял престол после смерти Петра I в 1725 году?', options: ['Елизавета Петровна', 'Екатерина I', 'Анна Иоанновна', 'Пётр III'], correctIndex: 1, explanation: 'После смерти Петра I престол заняла его супруга Екатерина I.' },
      { type: 'multiple-choice', id: 'history-palace-coups-q3', prompt: 'Что было характерно для дворцовых переворотов?', options: ['Решающая роль гвардии и придворных групп', 'Регулярные всенародные выборы', 'Отмена монархии', 'Передача власти по результатам референдума'], correctIndex: 0, explanation: 'В смене правителей часто участвовали гвардейские полки и влиятельные придворные группировки.' },
    ],
  },
  {
    id: 'history-catherine-1', title: 'Правление Екатерины II', subjectId: 'history', topicId: 'catherine',
    description: 'Внутренняя политика и просвещённый абсолютизм',
    questions: [
      { type: 'multiple-choice', id: 'history-catherine-q1', prompt: 'В каком году началось правление Екатерины II?', options: ['1725', '1741', '1762', '1796'], correctIndex: 2, explanation: 'Екатерина II пришла к власти в результате переворота 1762 года.' },
      { type: 'multiple-choice', id: 'history-catherine-q2', prompt: 'Как называлась комиссия, созванная для обсуждения нового законодательства в 1767 году?', options: ['Уложенная комиссия', 'Сенатская комиссия 1905 года', 'Земский собор 1613 года', 'Государственная дума'], correctIndex: 0, explanation: 'Уложенная комиссия обсуждала подготовку нового свода законов.' },
      { type: 'multiple-choice', id: 'history-catherine-q3', prompt: 'Какое событие произошло во время правления Екатерины II?', options: ['Крестьянская война под предводительством Пугачёва', 'Куликовская битва', 'Отмена крепостного права', 'Начало Смутного времени'], correctIndex: 0, explanation: 'Восстание под руководством Емельяна Пугачёва произошло в 1773–1775 годах.' },
    ],
  },
  {
    id: 'history-foreign-policy-1', title: 'Внешняя политика России в XVIII веке', subjectId: 'history', topicId: 'foreign-policy',
    description: 'Войны и укрепление положения России',
    questions: [
      { type: 'multiple-choice', id: 'history-foreign-policy-q1', prompt: 'С какой державой Россия воевала в Северной войне 1700–1721 годов?', options: ['Швецией', 'Испанией', 'Португалией', 'Османской империей и только ею'], correctIndex: 0, explanation: 'Северная война велась прежде всего против Швеции за выход к Балтийскому морю.' },
      { type: 'multiple-choice', id: 'history-foreign-policy-q2', prompt: 'Какой мир завершил русско-турецкую войну 1768–1774 годов?', options: ['Кючук-Кайнарджийский', 'Ништадтский', 'Тильзитский', 'Версальский'], correctIndex: 0, explanation: 'Кючук-Кайнарджийский мир был заключён в 1774 году.' },
      { type: 'multiple-choice', id: 'history-foreign-policy-q3', prompt: 'Какой регион Россия присоединила по итогам разделов Речи Посполитой?', options: ['Часть белорусских и украинских земель', 'Исландию', 'Португалию', 'Скандинавский полуостров'], correctIndex: 0, explanation: 'В результате разделов Речи Посполитой к России отошли территории, в том числе белорусские и украинские земли.' },
    ],
  },
  {
    id: 'history-enlightenment-1', title: 'Эпоха Просвещения', subjectId: 'history', topicId: 'enlightenment',
    description: 'Идеи разума, образования и прав человека',
    questions: [
      { type: 'multiple-choice', id: 'history-enlightenment-q1', prompt: 'Какая идея была важна для мыслителей Просвещения?', options: ['Разум и образование могут улучшать общество', 'Знания должны быть доступны только знати', 'Наука не имеет значения', 'Законы не должны обсуждаться'], correctIndex: 0, explanation: 'Просветители подчёркивали роль разума, науки, образования и критического мышления.' },
      { type: 'multiple-choice', id: 'history-enlightenment-q2', prompt: 'Кто написал труд «Об общественном договоре»?', options: ['Жан-Жак Руссо', 'Исаак Ньютон', 'Пётр I', 'Мартин Лютер'], correctIndex: 0, explanation: '«Об общественном договоре» написал французский философ Жан-Жак Руссо.' },
      { type: 'multiple-choice', id: 'history-enlightenment-q3', prompt: 'Какая форма правления была предметом критики многих просветителей?', options: ['Абсолютная монархия без ограничений', 'Республика как идея', 'Представительство граждан', 'Равенство перед законом'], correctIndex: 0, explanation: 'Многие просветители критиковали неограниченную власть и выступали за права и законы.' },
    ],
  },
  {
    id: 'history-french-revolution-1', title: 'Великая французская революция', subjectId: 'history', topicId: 'french-revolution',
    description: 'Причины, события и итоги революции',
    questions: [
      { type: 'multiple-choice', id: 'history-french-revolution-q1', prompt: 'В каком году началась Великая французская революция?', options: ['1776', '1789', '1812', '1848'], correctIndex: 1, explanation: 'Началом революции считают 1789 год.' },
      { type: 'multiple-choice', id: 'history-french-revolution-q2', prompt: 'Какое событие произошло 14 июля 1789 года?', options: ['Взятие Бастилии', 'Коронация Наполеона', 'Битва при Ватерлоо', 'Подписание Версальского договора'], correctIndex: 0, explanation: '14 июля 1789 года восставшие парижане взяли крепость-тюрьму Бастилию.' },
      { type: 'multiple-choice', id: 'history-french-revolution-q3', prompt: 'Какой документ провозгласил свободу и равенство прав в начале революции?', options: ['Декларация прав человека и гражданина', 'Указ о единонаследии', 'Великая хартия вольностей', 'Нантский эдикт'], correctIndex: 0, explanation: 'Декларация прав человека и гражданина была принята в 1789 году.' },
    ],
  },
  {
    id: 'biology-skeleton-1', title: 'Опорно-двигательная система', subjectId: 'biology', topicId: 'skeleton',
    description: 'Кости, суставы, мышцы и осанка',
    questions: [
      { type: 'multiple-choice', id: 'biology-skeleton-q1', prompt: 'Какова основная функция скелета?', options: ['Опора и защита органов', 'Переваривание пищи', 'Выработка желчи', 'Обмен газов в лёгких'], correctIndex: 0, explanation: 'Скелет поддерживает тело, защищает внутренние органы и участвует в движении.' },
      { type: 'multiple-choice', id: 'biology-skeleton-q2', prompt: 'Как называется место соединения костей, позволяющее двигаться?', options: ['Сустав', 'Альвеола', 'Нейрон', 'Капилляр'], correctIndex: 0, explanation: 'Подвижное соединение костей называется суставом.' },
      { type: 'multiple-choice', id: 'biology-skeleton-q3', prompt: 'Какая ткань образует скелетные мышцы?', options: ['Поперечно-полосатая скелетная мышечная ткань', 'Эпителиальная', 'Нервная', 'Кроветворная'], correctIndex: 0, explanation: 'Скелетные мышцы образованы поперечно-полосатой скелетной мышечной тканью.' },
    ],
  },
  {
    id: 'biology-blood-1', title: 'Кровь и кровообращение', subjectId: 'biology', topicId: 'blood',
    description: 'Состав крови, сердце и сосуды',
    questions: [
      { type: 'multiple-choice', id: 'biology-blood-q1', prompt: 'Какие клетки крови переносят кислород благодаря гемоглобину?', options: ['Эритроциты', 'Лейкоциты', 'Тромбоциты', 'Нейроны'], correctIndex: 0, explanation: 'Эритроциты содержат гемоглобин, связывающий кислород.' },
      { type: 'multiple-choice', id: 'biology-blood-q2', prompt: 'Какие сосуды несут кровь от сердца?', options: ['Артерии', 'Вены', 'Лимфатические капилляры', 'Все сосуды только к сердцу'], correctIndex: 0, explanation: 'Артерии несут кровь от сердца, а вены возвращают её к сердцу.' },
      { type: 'multiple-choice', id: 'biology-blood-q3', prompt: 'Какова основная функция тромбоцитов?', options: ['Участие в свёртывании крови', 'Перенос кислорода', 'Выработка инсулина', 'Передача нервных импульсов'], correctIndex: 0, explanation: 'Тромбоциты участвуют в остановке кровотечения и свёртывании крови.' },
    ],
  },
  {
    id: 'biology-respiration-1', title: 'Дыхательная система', subjectId: 'biology', topicId: 'respiration',
    description: 'Путь воздуха и газообмен',
    questions: [
      { type: 'multiple-choice', id: 'biology-respiration-q1', prompt: 'Где происходит основной газообмен между воздухом и кровью?', options: ['В альвеолах лёгких', 'В пищеводе', 'В желудке', 'В носовых пазухах'], correctIndex: 0, explanation: 'Тонкие стенки альвеол обеспечивают обмен кислорода и углекислого газа с кровью.' },
      { type: 'multiple-choice', id: 'biology-respiration-q2', prompt: 'Какой газ организм поглощает при дыхании?', options: ['Кислород', 'Азот как основной источник энергии', 'Гелий', 'Водород'], correctIndex: 0, explanation: 'Кислород используется клетками при клеточном дыхании.' },
      { type: 'multiple-choice', id: 'biology-respiration-q3', prompt: 'Какую роль играет диафрагма при вдохе?', options: ['Сокращается и помогает увеличить объём грудной полости', 'Полностью закрывает трахею', 'Перекачивает кровь', 'Переваривает пищу'], correctIndex: 0, explanation: 'При вдохе диафрагма сокращается и опускается, объём грудной полости увеличивается.' },
    ],
  },
  {
    id: 'biology-digestion-1', title: 'Пищеварительная система', subjectId: 'biology', topicId: 'digestion',
    description: 'Органы пищеварения и ферменты',
    questions: [
      { type: 'multiple-choice', id: 'biology-digestion-q1', prompt: 'Где начинается переваривание крахмала?', options: ['В ротовой полости', 'В толстом кишечнике', 'В пищеводе', 'В желчном пузыре'], correctIndex: 0, explanation: 'Слюнная амилаза начинает расщепление крахмала уже во рту.' },
      { type: 'multiple-choice', id: 'biology-digestion-q2', prompt: 'Какова основная роль желчи?', options: ['Помогает эмульгировать жиры', 'Расщепляет ДНК в лёгких', 'Переносит кислород', 'Образует нервные импульсы'], correctIndex: 0, explanation: 'Желчь дробит жир на мелкие капли, облегчая действие ферментов; сама не является ферментом.' },
      { type: 'multiple-choice', id: 'biology-digestion-q3', prompt: 'Где происходит основное всасывание питательных веществ?', options: ['В тонком кишечнике', 'В трахее', 'В желудке целиком', 'В ротовой полости'], correctIndex: 0, explanation: 'Большая часть питательных веществ всасывается в тонком кишечнике через его ворсинки.' },
    ],
  },
  {
    id: 'biology-nervous-1', title: 'Нервная система', subjectId: 'biology', topicId: 'nervous',
    description: 'Нейроны, рефлексы и отделы нервной системы',
    questions: [
      { type: 'multiple-choice', id: 'biology-nervous-q1', prompt: 'Какая клетка является основной структурной единицей нервной ткани?', options: ['Нейрон', 'Эритроцит', 'Остеоцит', 'Тромбоцит'], correctIndex: 0, explanation: 'Нейрон воспринимает и передаёт нервные сигналы.' },
      { type: 'multiple-choice', id: 'biology-nervous-q2', prompt: 'Что такое рефлекс?', options: ['Ответ организма на раздражение при участии нервной системы', 'Переваривание жира', 'Перенос кислорода кровью', 'Рост кости'], correctIndex: 0, explanation: 'Рефлексом называют закономерную ответную реакцию организма на раздражитель с участием нервной системы.' },
      { type: 'multiple-choice', id: 'biology-nervous-q3', prompt: 'Какие органы входят в центральную нервную систему?', options: ['Головной и спинной мозг', 'Только нервы рук', 'Сердце и сосуды', 'Желудок и кишечник'], correctIndex: 0, explanation: 'Центральная нервная система состоит из головного и спинного мозга.' },
    ],
  },
];

assignments.push(...additionalTopicTests);

// Примеры заданий с числовым вводом и коротким текстовым ответом.
const newTypeTests: QuizAssignment[] = [
  {
    id: 'math-quadratic-numeric',
    title: 'Квадратные уравнения — числовые ответы',
    subjectId: 'math',
    topicId: 'quadratic',
    description: 'Решите уравнения и введите числовой ответ.',
    questions: [
      {
        id: 'quad-num-1',
        type: 'numeric',
        prompt: 'Решите уравнение x² - 9 = 0. Чему равен положительный корень?',
        correctAnswer: '3',
        tolerance: 0.01,
        explanation: 'x² = 9, значит x = 3 или x = -3. Положительный корень: 3.'
      },
      {
        id: 'quad-num-2',
        type: 'numeric',
        prompt: 'Найдите дискриминант уравнения x² - 6x + 9 = 0.',
        correctAnswer: '0',
        tolerance: 0.01,
        explanation: 'D = (-6)² - 4·1·9 = 36 - 36 = 0.'
      },
      {
        id: 'quad-num-3',
        type: 'short-text',
        prompt: 'Как называется уравнение вида ax² + bx + c = 0, где a ≠ 0?',
        correctAnswer: 'квадратное',
        explanation: 'Это определение квадратного уравнения.'
      }
    ]
  },
  {
    id: 'physics-heat-amount-numeric',
    title: 'Количество теплоты — расчёты',
    subjectId: 'physics',
    topicId: 'heat-amount',
    description: 'Рассчитайте количество теплоты и введите числовой ответ.',
    questions: [
      {
        id: 'heat-num-1',
        type: 'numeric',
        prompt: 'Сколько теплоты нужно для нагревания 2 кг воды на 10°C? Удельная теплоёмкость воды 4200 Дж/(кг·°C). Ответ в джоулях.',
        correctAnswer: '84000',
        tolerance: 100,
        explanation: 'Q = cmΔt = 4200 · 2 · 10 = 84 000 Дж.'
      },
      {
        id: 'heat-num-2',
        type: 'numeric',
        prompt: 'Чему равна удельная теплоёмкость, если для нагревания 3 кг вещества на 5°C потребовалось 15 000 Дж?',
        correctAnswer: '1000',
        tolerance: 10,
        explanation: 'c = Q / (m·Δt) = 15000 / (3·5) = 1000 Дж/(кг·°C).'
      },
      {
        id: 'heat-num-3',
        type: 'short-text',
        prompt: 'Как называется физическая величина, показывающая количество теплоты для нагревания 1 кг вещества на 1°C?',
        correctAnswer: 'удельная теплоёмкость',
        explanation: 'Это определение удельной теплоёмкости.'
      }
    ]
  }
];


// Проверочные задания для добавленных предметов. Материал учебный, не претендует на полный курс.
const newSubjectTests: QuizAssignment[] = [
  {
    id: 'geography-atmosphere-1', title: 'Атмосфера и климат', subjectId: 'geography', topicId: 'atmosphere',
    description: 'Состав атмосферы, погода и климатообразующие факторы.',
    questions: [
      { type: 'multiple-choice', id: 'geography-atmosphere-q1', prompt: 'Что описывает климат?', options: ['Состояние погоды в один час', 'Многолетний режим погоды', 'Только направление ветра', 'Только температуру сегодня'], correctIndex: 1, explanation: 'Климат описывает многолетние особенности погоды.' },
      { type: 'multiple-choice', id: 'geography-atmosphere-q2', prompt: 'В каком слое атмосферы происходят основные погодные явления?', options: ['Тропосфера', 'Экзосфера', 'Мезосфера', 'Термосфера'], correctIndex: 0, explanation: 'Большинство погодных явлений происходит в тропосфере.' },
      { type: 'short-text', id: 'geography-atmosphere-q3', prompt: 'Как называется многолетний режим погоды в определённой местности?', correctAnswer: 'климат', explanation: 'Климат — многолетний режим погоды, характерный для определённой местности.' },
    ],
  },
  {
    id: 'geography-russia-relief-1', title: 'Рельеф России', subjectId: 'geography', topicId: 'russia-relief',
    description: 'Равнины и горные системы России.',
    questions: [
      { type: 'multiple-choice', id: 'geography-russia-relief-q1', prompt: 'Какие горы традиционно считают границей Европы и Азии в России?', options: ['Алтай', 'Кавказ', 'Урал', 'Саяны'], correctIndex: 2, explanation: 'Уральские горы традиционно считаются границей между европейской и азиатской частями России.' },
      { type: 'multiple-choice', id: 'geography-russia-relief-q2', prompt: 'Какой тип рельефа занимает большую часть Западной Сибири?', options: ['Равнина', 'Высокие горы', 'Вулканическое плато', 'Коралловые острова'], correctIndex: 0, explanation: 'Западно-Сибирская равнина занимает обширную часть территории.' },
      { type: 'multiple-choice', id: 'geography-russia-relief-q3', prompt: 'Что показывает физическая карта?', options: ['Только границы государств', 'Формы рельефа и высоты местности', 'Только плотность населения', 'Только климатические пояса'], correctIndex: 1, explanation: 'Физические карты показывают рельеф, высоты и другие природные объекты.' },
    ],
  },
  {
    id: 'geography-russia-climate-1', title: 'Климат России', subjectId: 'geography', topicId: 'russia-climate',
    description: 'Климатические факторы и континентальность.',
    questions: [
      { type: 'multiple-choice', id: 'geography-russia-climate-q1', prompt: 'Как называется климат с большой годовой амплитудой температур?', options: ['Морской', 'Континентальный', 'Экваториальный', 'Муссонный во всех случаях'], correctIndex: 1, explanation: 'Для континентального климата характерны заметные различия между летом и зимой.' },
      { type: 'multiple-choice', id: 'geography-russia-climate-q2', prompt: 'Что обычно происходит с влиянием Атлантики по мере продвижения вглубь Евразии?', options: ['Оно усиливается всегда', 'Оно ослабевает', 'Оно полностью меняет широту', 'Оно не связано с климатом'], correctIndex: 1, explanation: 'Влияние Атлантики обычно ослабевает к внутренним районам материка.' },
      { type: 'multiple-choice', id: 'geography-russia-climate-q3', prompt: 'Какая воздушная масса часто приносит в северные районы России холодный воздух?', options: ['Арктическая', 'Экваториальная', 'Только тропическая морская', 'Антарктическая'], correctIndex: 0, explanation: 'Арктические воздушные массы холодные и влияют на погоду северных районов.' },
    ],
  },
  {
    id: 'geography-inland-waters-1', title: 'Внутренние воды России', subjectId: 'geography', topicId: 'inland-waters',
    description: 'Реки, озёра и питание рек.',
    questions: [
      { type: 'multiple-choice', id: 'geography-inland-waters-q1', prompt: 'Как называется начало реки?', options: ['Устье', 'Исток', 'Приток', 'Бассейн'], correctIndex: 1, explanation: 'Исток — место, где река начинается.' },
      { type: 'multiple-choice', id: 'geography-inland-waters-q2', prompt: 'Как называется территория, с которой вода стекает в реку и её притоки?', options: ['Русло', 'Водораздел', 'Бассейн реки', 'Дельта'], correctIndex: 2, explanation: 'Бассейн реки собирает поверхностный сток с определённой территории.' },
      { type: 'multiple-choice', id: 'geography-inland-waters-q3', prompt: 'Почему во многих реках весной бывает половодье?', options: ['Из-за таяния снега', 'Из-за вращения Земли', 'Из-за отсутствия притоков', 'Из-за испарения воды'], correctIndex: 0, explanation: 'Таяние накопившегося за зиму снега увеличивает приток воды в реки.' },
    ],
  },
  {
    id: 'geography-natural-zones-1', title: 'Природные зоны России', subjectId: 'geography', topicId: 'natural-zones',
    description: 'Связь климата, почв и растительности.',
    questions: [
      { type: 'multiple-choice', id: 'geography-natural-zones-q1', prompt: 'Какие леса преобладают в тайге?', options: ['Тропические', 'Хвойные', 'Только мангровые', 'Только лиственные'], correctIndex: 1, explanation: 'Для тайги характерны хвойные леса.' },
      { type: 'multiple-choice', id: 'geography-natural-zones-q2', prompt: 'Какой фактор особенно влияет на смену природных зон с севера на юг?', options: ['Количество солнечного тепла и влаги', 'Алфавитное название регионов', 'Число городов', 'Длина железных дорог'], correctIndex: 0, explanation: 'Природные зоны связаны прежде всего с соотношением тепла и влаги.' },
      { type: 'multiple-choice', id: 'geography-natural-zones-q3', prompt: 'Какая природная зона обычно суше лесной зоны?', options: ['Степь', 'Тайга', 'Тундра во всех регионах', 'Влажный тропический лес'], correctIndex: 0, explanation: 'В степях меньше влаги, чем во многих лесных районах.' },
    ],
  },
  {
    id: 'geometry-triangles-1', title: 'Треугольники и их свойства', subjectId: 'geometry', topicId: 'triangles',
    description: 'Углы и основные свойства треугольников.',
    questions: [
      { type: 'multiple-choice', id: 'geometry-triangles-q1', prompt: 'Чему равна сумма внутренних углов треугольника?', options: ['90°', '180°', '270°', '360°'], correctIndex: 1, explanation: 'Сумма внутренних углов любого треугольника равна 180°.' },
      { type: 'multiple-choice', id: 'geometry-triangles-q2', prompt: 'В равнобедренном треугольнике равны…', options: ['Все углы всегда', 'Углы при основании', 'Только все стороны', 'Любые две высоты'], correctIndex: 1, explanation: 'У равнобедренного треугольника углы при основании равны.' },
      { type: 'numeric', id: 'geometry-triangles-q3', prompt: 'Два угла треугольника равны 50° и 60°. Чему равен третий угол в градусах?', correctAnswer: '70', tolerance: 0.01, explanation: 'Сумма углов треугольника равна 180°. Поэтому 180 − 50 − 60 = 70°.' },
    ],
  },
  {
    id: 'geometry-triangle-congruence-1', title: 'Равенство треугольников', subjectId: 'geometry', topicId: 'triangle-congruence',
    description: 'Три признака равенства треугольников.',
    questions: [
      { type: 'multiple-choice', id: 'geometry-triangle-congruence-q1', prompt: 'Какой набор соответствует третьему признаку равенства треугольников?', options: ['Три соответствующие стороны', 'Только один угол', 'Одна сторона', 'Периметры любых фигур'], correctIndex: 0, explanation: 'Третий признак: равенство трёх соответствующих сторон.' },
      { type: 'multiple-choice', id: 'geometry-triangle-congruence-q2', prompt: 'Для первого признака нужны…', options: ['Две стороны и угол между ними', 'Три угла', 'Только два угла', 'Одна сторона и площадь'], correctIndex: 0, explanation: 'Первый признак: две стороны и угол между ними.' },
      { type: 'multiple-choice', id: 'geometry-triangle-congruence-q3', prompt: 'Зачем в доказательстве указывать признак равенства?', options: ['Чтобы обосновать вывод о равенстве треугольников', 'Чтобы заменить чертёж', 'Чтобы не писать условия', 'Чтобы найти периметр автоматически'], correctIndex: 0, explanation: 'Признак связывает данные условия с выводом о равенстве треугольников.' },
    ],
  },
  {
    id: 'geometry-parallel-lines-1', title: 'Параллельные прямые', subjectId: 'geometry', topicId: 'parallel-lines',
    description: 'Углы при секущей и признаки параллельности.',
    questions: [
      { type: 'multiple-choice', id: 'geometry-parallel-lines-q1', prompt: 'Чему равны накрест лежащие углы при параллельных прямых?', options: ['Всегда 90°', 'Они равны', 'В сумме 90°', 'Они не связаны'], correctIndex: 1, explanation: 'При параллельных прямых накрест лежащие углы равны.' },
      { type: 'multiple-choice', id: 'geometry-parallel-lines-q2', prompt: 'Чему равна сумма односторонних внутренних углов?', options: ['90°', '180°', '270°', '360°'], correctIndex: 1, explanation: 'Односторонние внутренние углы в сумме дают 180°.' },
      { type: 'multiple-choice', id: 'geometry-parallel-lines-q3', prompt: 'Что такое секущая?', options: ['Прямая, пересекающая две другие прямые', 'Отрезок окружности', 'Перпендикуляр всегда', 'Любой луч'], correctIndex: 0, explanation: 'Секущая пересекает две прямые в разных точках.' },
    ],
  },
  {
    id: 'geometry-quadrilaterals-geometry-1', title: 'Четырёхугольники', subjectId: 'geometry', topicId: 'quadrilaterals-geometry',
    description: 'Свойства параллелограмма, ромба, прямоугольника и квадрата.',
    questions: [
      { type: 'multiple-choice', id: 'geometry-quadrilaterals-geometry-q1', prompt: 'Чему равна сумма углов четырёхугольника?', options: ['180°', '270°', '360°', '540°'], correctIndex: 2, explanation: 'Диагональ делит четырёхугольник на два треугольника: 180° + 180° = 360°.' },
      { type: 'multiple-choice', id: 'geometry-quadrilaterals-geometry-q2', prompt: 'Какая фигура имеет все стороны равными и все углы прямыми?', options: ['Ромб любой формы', 'Трапеция', 'Квадрат', 'Произвольный параллелограмм'], correctIndex: 2, explanation: 'Квадрат имеет четыре равные стороны и четыре прямых угла.' },
      { type: 'multiple-choice', id: 'geometry-quadrilaterals-geometry-q3', prompt: 'Каким свойством обладают противоположные стороны параллелограмма?', options: ['Они параллельны и равны', 'Они всегда перпендикулярны', 'Они никогда не равны', 'Одна сторона всегда вдвое длиннее'], correctIndex: 0, explanation: 'У параллелограмма противоположные стороны параллельны и равны.' },
    ],
  },
  {
    id: 'geometry-area-1', title: 'Площади фигур', subjectId: 'geometry', topicId: 'area',
    description: 'Формулы площадей основных фигур.',
    questions: [
      { type: 'multiple-choice', id: 'geometry-area-q1', prompt: 'Как найти площадь прямоугольника со сторонами a и b?', options: ['a + b', '2(a + b)', 'a · b', 'a² + b²'], correctIndex: 2, explanation: 'Площадь прямоугольника равна произведению длины на ширину.' },
      { type: 'multiple-choice', id: 'geometry-area-q2', prompt: 'Основание треугольника 8 см, высота 5 см. Чему равна площадь?', options: ['13 см²', '20 см²', '40 см²', '80 см²'], correctIndex: 1, explanation: 'S = ah/2 = 8·5/2 = 20 см².' },
      { type: 'multiple-choice', id: 'geometry-area-q3', prompt: 'Что означает h в формуле площади параллелограмма S = ah?', options: ['Периметр', 'Высота к основанию', 'Диагональ обязательно', 'Угол'], correctIndex: 1, explanation: 'h — высота, проведённая к выбранному основанию.' },
    ],
  },
  {
    id: 'literature-literature-19-1', title: 'Русская литература XIX века', subjectId: 'literature', topicId: 'literature-19',
    description: 'Тема, идея и анализ художественного текста.',
    questions: [
      { type: 'multiple-choice', id: 'literature-literature-19-q1', prompt: 'Что такое тема произведения?', options: ['Предмет изображения', 'Список глав', 'Только фамилия автора', 'Размер стихотворения'], correctIndex: 0, explanation: 'Тема — то, о чём говорится в произведении.' },
      { type: 'multiple-choice', id: 'literature-literature-19-q2', prompt: 'Что такое идея произведения?', options: ['Основная мысль или поставленный автором вопрос', 'Количество персонажей', 'Место публикации', 'Рифма в каждой строке'], correctIndex: 0, explanation: 'Идея выражает основную мысль произведения или его проблематику.' },
      { type: 'short-text', id: 'literature-literature-19-q3', prompt: 'Как называется образ человека, чьи чувства и мысли выражены в стихотворении?', correctAnswer: 'лирический герой', explanation: 'Лирический герой — образ носителя чувств и мыслей, выраженных в лирическом произведении.' },
    ],
  },
  {
    id: 'literature-gogol-overcoat-1', title: 'Н. В. Гоголь «Шинель»', subjectId: 'literature', topicId: 'gogol-overcoat',
    description: 'Акакий Акакиевич и тема маленького человека.',
    questions: [
      { type: 'multiple-choice', id: 'literature-gogol-overcoat-q1', prompt: 'Кто написал повесть «Шинель»?', options: ['А. С. Пушкин', 'Н. В. Гоголь', 'И. С. Тургенев', 'Л. Н. Толстой'], correctIndex: 1, explanation: 'Автор повести «Шинель» — Николай Васильевич Гоголь.' },
      { type: 'multiple-choice', id: 'literature-gogol-overcoat-q2', prompt: 'Что символизирует шинель для Акакия Акакиевича?', options: ['Только служебную инструкцию', 'Надежду на перемены и принятие', 'Победу в войне', 'Переезд в другую страну'], correctIndex: 1, explanation: 'Шинель становится для героя важным символом надежды и нового отношения к нему.' },
      { type: 'multiple-choice', id: 'literature-gogol-overcoat-q3', prompt: 'Что означает тема «маленького человека»?', options: ['Только низкий рост героя', 'Уязвимое положение обычного человека, которого общество не замечает', 'Главный герой обязательно ребёнок', 'Сюжет о путешествии'], correctIndex: 1, explanation: 'Тема раскрывает социальную уязвимость и игнорирование достоинства обычного человека.' },
    ],
  },
  {
    id: 'literature-pushkin-captain-1', title: 'А. С. Пушкин «Капитанская дочка»', subjectId: 'literature', topicId: 'pushkin-captain',
    description: 'Честь, ответственность и исторический фон повести.',
    questions: [
      { type: 'multiple-choice', id: 'literature-pushkin-captain-q1', prompt: 'Кто автор «Капитанской дочки»?', options: ['М. Ю. Лермонтов', 'А. С. Пушкин', 'Н. В. Гоголь', 'Д. И. Фонвизин'], correctIndex: 1, explanation: 'Повесть написал Александр Сергеевич Пушкин.' },
      { type: 'multiple-choice', id: 'literature-pushkin-captain-q2', prompt: 'Какая тема важна для понимания поступков Гринёва?', options: ['Честь и ответственность', 'Только научные открытия', 'Спортивное соперничество', 'Освоение космоса'], correctIndex: 0, explanation: 'Честь и верность нравственным принципам — важные темы повести.' },
      { type: 'multiple-choice', id: 'literature-pushkin-captain-q3', prompt: 'Что помогает обосновать анализ героя?', options: ['Его поступки и решения в конкретных эпизодах', 'Только возраст', 'Количество страниц', 'Цвет обложки'], correctIndex: 0, explanation: 'Выводы о герое подтверждают события и его решения в тексте.' },
    ],
  },
  {
    id: 'literature-fonvizin-minor-1', title: 'Д. И. Фонвизин «Недоросль»', subjectId: 'literature', topicId: 'fonvizin-minor',
    description: 'Комедия и проблема воспитания.',
    questions: [
      { type: 'multiple-choice', id: 'literature-fonvizin-minor-q1', prompt: 'Кто написал комедию «Недоросль»?', options: ['Д. И. Фонвизин', 'А. С. Грибоедов', 'Н. В. Гоголь', 'А. П. Чехов'], correctIndex: 0, explanation: 'Автор комедии «Недоросль» — Денис Иванович Фонвизин.' },
      { type: 'multiple-choice', id: 'literature-fonvizin-minor-q2', prompt: 'Какую проблему высмеивает произведение?', options: ['Невежество и плохое воспитание', 'Освоение морей', 'Изобретение книгопечатания', 'Спортивные соревнования'], correctIndex: 0, explanation: 'Комедия критикует невежество и воспитание без нравственных ориентиров.' },
      { type: 'multiple-choice', id: 'literature-fonvizin-minor-q3', prompt: 'Какой персонаж связан с идеями разумного воспитания и нравственности?', options: ['Стародум', 'Тарас Бульба', 'Чичиков', 'Обломов'], correctIndex: 0, explanation: 'Стародум высказывает взгляды на воспитание и нравственные качества человека.' },
    ],
  },
  {
    id: 'literature-poetry-analysis-1', title: 'Анализ лирического произведения', subjectId: 'literature', topicId: 'poetry-analysis',
    description: 'Лирический герой и средства выразительности.',
    questions: [
      { type: 'multiple-choice', id: 'literature-poetry-analysis-q1', prompt: 'Что такое эпитет?', options: ['Образное определение', 'Повтор согласного звука только в конце', 'Диалог двух героев', 'Описание сюжета по главам'], correctIndex: 0, explanation: 'Эпитет — образное определение, помогающее создать художественный образ.' },
      { type: 'multiple-choice', id: 'literature-poetry-analysis-q2', prompt: 'Кто такой лирический герой?', options: ['Образ, чьи чувства и мысли выражены в стихотворении', 'Всегда сам автор без исключений', 'Редактор книги', 'Читатель в классе'], correctIndex: 0, explanation: 'Лирический герой — образ носителя чувств и размышлений в лирическом тексте.' },
      { type: 'multiple-choice', id: 'literature-poetry-analysis-q3', prompt: 'Что важно определить в начале анализа стихотворения?', options: ['Тему и настроение', 'Только количество букв', 'Цена издания', 'Размер полей страницы'], correctIndex: 0, explanation: 'Тема и настроение помогают начать обоснованный анализ лирического текста.' },
    ],
  },
];
assignments.push(...newSubjectTests);

assignments.push(...newTypeTests);
