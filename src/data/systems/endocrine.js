import { t, L } from '../helpers'

export default {
  id: 'endocrine',
  color: '#b48cff',
  icon: 'sym_r_endocrinology',
  name: t('Ендокринна система', 'Endocrine system'),
  tagline: t('Химическите послания на тялото', 'The body’s chemical messages'),
  overview: t(
    'Ендокринните жлези нямат отвеждащи канали – те отделят хормони директно в кръвта. Хормоните достигат до всяка клетка, но действат само върху тези с подходящи рецептори. Така ендокринната система управлява растежа, обмяната на веществата, половото развитие, реакцията при стрес и поддържа постоянна вътрешна среда (хомеостаза). Тя работи в тясна връзка с нервната система чрез хипоталамуса.',
    'Endocrine glands have no ducts – they release hormones straight into the blood. Hormones reach every cell but act only on cells with matching receptors. In this way the endocrine system controls growth, metabolism, sexual development and the stress response, and keeps the internal environment stable (homeostasis). It works closely with the nervous system through the hypothalamus.'
  ),
  stats: [
    { value: '50+', label: t('известни хормона', 'known hormones') },
    { value: '9', label: t('основни жлези', 'main glands') },
    { value: t('секунди – години', 'seconds – years'), label: t('продължителност на ефекта', 'duration of effects') }
  ],
  process: {
    title: t('Обратна връзка: как се регулира хормон', 'Feedback: how a hormone is regulated'),
    steps: [
      {
        title: t('Хипоталамусът долавя нуждата', 'The hypothalamus senses a need'),
        text: t(
          'Хипоталамусът следи температурата, водата и нивата на хормоните в кръвта. Когато тироидните хормони намалеят, той отделя освобождаващ хормон (TRH).',
          'The hypothalamus monitors temperature, water and hormone levels in the blood. When thyroid hormones drop, it releases a releasing hormone (TRH).'
        ),
        parts: ['hypothalamus']
      },
      {
        title: t('Хипофизата дава заповед', 'The pituitary gives the order'),
        text: t(
          'Хипофизата – „главната жлеза“ – отговаря, като отделя тиреостимулиращ хормон (TSH) в кръвта.',
          'The pituitary – the “master gland” – responds by releasing thyroid-stimulating hormone (TSH) into the blood.'
        ),
        parts: ['pituitary']
      },
      {
        title: t('Таргетната жлеза отговаря', 'The target gland responds'),
        text: t(
          'TSH стимулира щитовидната жлеза да произвежда тироксин (T4) и трийодтиронин (T3), които ускоряват обмяната.',
          'TSH stimulates the thyroid to make thyroxine (T4) and triiodothyronine (T3), which speed up metabolism.'
        ),
        parts: ['thyroid']
      },
      {
        title: t('Отрицателна обратна връзка', 'Negative feedback'),
        text: t(
          'Когато нивото на T3/T4 се покачи достатъчно, то потиска хипоталамуса и хипофизата – като термостат.',
          'Once T3/T4 levels rise enough, they suppress the hypothalamus and pituitary – like a thermostat.'
        ),
        parts: ['hypothalamus', 'pituitary', 'thyroid']
      },
      {
        title: t('Стрес: надбъбречни жлези', 'Stress: adrenal glands'),
        text: t(
          'При опасност надбъбречните жлези отделят адреналин за секунди и кортизол за часове – „бий се или бягай“.',
          'In danger, the adrenal glands release adrenaline within seconds and cortisol over hours – “fight or flight”.'
        ),
        parts: ['adrenals', 'hypothalamus']
      },
      {
        title: t('Кръвна захар', 'Blood sugar'),
        text: t(
          'След хранене панкреасът отделя инсулин и глюкозата влиза в клетките; при глад отделя глюкагон.',
          'After a meal the pancreas releases insulin so glucose enters cells; when fasting it releases glucagon.'
        ),
        parts: ['pancreas']
      }
    ]
  },
  parts: [
    {
      id: 'hypothalamus',
      systems: ['endocrine', 'nervous'],
      latin: 'Hypothalamus',
      name: t('Хипоталамус', 'Hypothalamus'),
      desc: t(
        'Малък дял на междинния мозък с размер на бадем. Той е мостът между нервната и ендокринната система.',
        'An almond-sized region of the diencephalon. It is the bridge between the nervous and endocrine systems.'
      ),
      functions: L(
        ['Управлява хипофизата', 'Controls the pituitary gland'],
        ['Регулира телесната температура, глада и жаждата', 'Regulates body temperature, hunger and thirst'],
        ['Влияе на съня и емоциите', 'Influences sleep and emotions']
      ),
      fact: t('Произвежда окситоцин и антидиуретичен хормон, които се складират в хипофизата.', 'It makes oxytocin and antidiuretic hormone, which are stored in the pituitary.')
    },
    {
      id: 'pituitary',
      latin: 'Hypophysis',
      name: t('Хипофиза', 'Pituitary gland'),
      desc: t(
        'Жлеза с размер на грахово зърно, разположена в костна вдлъбнатина в основата на черепа (турско седло).',
        'A pea-sized gland sitting in a bony hollow at the base of the skull (the sella turcica).'
      ),
      functions: L(
        ['Растежен хормон', 'Growth hormone'],
        ['Хормони, управляващи щитовидната, надбъбречните и половите жлези', 'Hormones that control the thyroid, adrenal and sex glands'],
        ['Пролактин – образуване на кърма', 'Prolactin – milk production']
      ),
      fact: t('Наричат я „диригент на оркестъра“ на жлезите.', 'It is called the “conductor of the orchestra” of glands.')
    },
    {
      id: 'pineal',
      latin: 'Glandula pinealis',
      name: t('Епифиза', 'Pineal gland'),
      desc: t('Малка шишарковидна жлеза в центъра на мозъка.', 'A small pine-cone-shaped gland in the centre of the brain.'),
      functions: L(['Отделя мелатонин – хормона на съня', 'Secretes melatonin, the sleep hormone'], ['Синхронизира денонощния ритъм', 'Syncs the day–night rhythm']),
      fact: t('Синята светлина от екраните вечер потиска отделянето на мелатонин.', 'Blue light from screens at night suppresses melatonin release.')
    },
    {
      id: 'thyroid',
      latin: 'Glandula thyroidea',
      name: t('Щитовидна жлеза', 'Thyroid gland'),
      desc: t(
        'Жлеза с форма на пеперуда в предната част на шията, под ларинкса. За работата ѝ е нужен йод.',
        'A butterfly-shaped gland at the front of the neck, below the larynx. It needs iodine to work.'
      ),
      functions: L(
        ['Т3 и Т4 – определят скоростта на обмяната', 'T3 and T4 – set the metabolic rate'],
        ['Калцитонин – понижава калция в кръвта', 'Calcitonin – lowers blood calcium'],
        ['Важна за растежа и развитието на мозъка при децата', 'Vital for growth and brain development in children']
      ),
      fact: t('Йодираната сол е въведена, за да предпазва от гуша.', 'Iodised salt was introduced to prevent goitre.')
    },
    {
      id: 'parathyroid',
      latin: 'Glandulae parathyroideae',
      name: t('Околощитовидни жлези', 'Parathyroid glands'),
      desc: t('Четири мънички жлези на задната повърхност на щитовидната.', 'Four tiny glands on the back of the thyroid.'),
      functions: L(['Паратхормон – повишава калция в кръвта', 'Parathyroid hormone – raises blood calcium'], ['Регулират костния метаболизъм', 'Regulate bone metabolism']),
      fact: t('Всяка е с размер на оризово зърно.', 'Each one is about the size of a grain of rice.')
    },
    {
      id: 'adrenals',
      latin: 'Glandulae suprarenales',
      name: t('Надбъбречни жлези', 'Adrenal glands'),
      desc: t(
        'Триъгълни жлези над всеки бъбрек. Кората им произвежда кортизол и алдостерон, а сърцевината – адреналин и норадреналин.',
        'Triangular glands on top of each kidney. Their cortex makes cortisol and aldosterone; the medulla makes adrenaline and noradrenaline.'
      ),
      functions: L(
        ['Реакция при стрес', 'Stress response'],
        ['Регулират кръвното налягане и солите', 'Regulate blood pressure and salts'],
        ['Влияят на обмяната на захарите', 'Influence sugar metabolism']
      ),
      fact: t('Адреналинът може да удвои пулса за секунди.', 'Adrenaline can double your heart rate within seconds.')
    }
  ],
  shared: ['pancreas', 'thymus', 'ovaries', 'testes'],
  diseases: [
    {
      id: 'diabetes_t1',
      name: t('Захарен диабет тип 1', 'Type 1 diabetes'),
      parts: ['pancreas'],
      desc: t(
        'Автоимунно унищожаване на бета-клетките в панкреаса, които произвеждат инсулин. Обикновено започва в детска или млада възраст.',
        'Autoimmune destruction of the insulin-producing beta cells in the pancreas. It usually starts in childhood or young adulthood.'
      ),
      symptoms: L(['Силна жажда и често уриниране', 'Intense thirst and frequent urination'], ['Отслабване', 'Weight loss'], ['Умора', 'Fatigue']),
      causes: t('Автоимунен процес с генетична предразположеност.', 'An autoimmune process with genetic susceptibility.'),
      prevention: t('Към момента не може да бъде предотвратен.', 'It cannot currently be prevented.'),
      treatment: t('Доживотно прилагане на инсулин, следене на кръвната захар, хранене и движение.', 'Lifelong insulin, blood sugar monitoring, diet and exercise.')
    },
    {
      id: 'diabetes_t2',
      name: t('Захарен диабет тип 2', 'Type 2 diabetes'),
      parts: ['pancreas'],
      desc: t(
        'Клетките стават нечувствителни към инсулина (инсулинова резистентност), а панкреасът постепенно не смогва. Най-честата форма на диабет.',
        'Cells become resistant to insulin and the pancreas gradually cannot keep up. The most common form of diabetes.'
      ),
      symptoms: L(['Жажда, често уриниране', 'Thirst, frequent urination'], ['Бавно зарастващи рани', 'Slow-healing wounds'], ['Често протича без симптоми години наред', 'Often symptomless for years']),
      causes: t('Наднормено тегло, заседнал начин на живот, наследственост, възраст.', 'Excess weight, inactivity, heredity, age.'),
      prevention: t('Нормално тегло, движение поне 150 мин седмично, по-малко захар и рафинирани храни.', 'Healthy weight, at least 150 minutes of activity a week, less sugar and refined food.'),
      treatment: t('Промяна в начина на живот, таблетки, при нужда инсулин.', 'Lifestyle change, tablets, insulin when needed.')
    },
    {
      id: 'hypothyroidism',
      name: t('Хипотиреоидизъм', 'Hypothyroidism'),
      parts: ['thyroid', 'pituitary'],
      desc: t(
        'Недостатъчна функция на щитовидната жлеза. Най-честата причина е автоимунният тиреоидит на Хашимото.',
        'An underactive thyroid. The most common cause is autoimmune Hashimoto’s thyroiditis.'
      ),
      symptoms: L(['Умора и сънливост', 'Tiredness and sleepiness'], ['Зиморничавост', 'Feeling cold'], ['Наддаване на тегло, суха кожа', 'Weight gain, dry skin']),
      causes: t('Автоимунни заболявания, йоден дефицит, операции на жлезата.', 'Autoimmune disease, iodine deficiency, thyroid surgery.'),
      prevention: t('Достатъчно йод в храната; ранно изследване на TSH при симптоми.', 'Enough dietary iodine; early TSH testing if symptoms appear.'),
      treatment: t('Заместителна терапия с левотироксин.', 'Replacement therapy with levothyroxine.')
    },
    {
      id: 'hyperthyroidism',
      name: t('Хипертиреоидизъм', 'Hyperthyroidism'),
      parts: ['thyroid'],
      desc: t('Повишена функция на щитовидната жлеза, често при Базедова болест.', 'An overactive thyroid, often due to Graves’ disease.'),
      symptoms: L(['Сърцебиене', 'Palpitations'], ['Отслабване при добър апетит', 'Weight loss despite good appetite'], ['Нервност, изпотяване, тремор', 'Nervousness, sweating, tremor']),
      causes: t('Автоимунни процеси, възли в жлезата.', 'Autoimmune processes, thyroid nodules.'),
      prevention: t('Няма специфична профилактика; редовни прегледи.', 'No specific prevention; regular check-ups.'),
      treatment: t('Тиреостатични лекарства, радиоактивен йод или операция.', 'Antithyroid drugs, radioactive iodine or surgery.')
    },
    {
      id: 'growth_disorders',
      name: t('Нарушения на растежа', 'Growth hormone disorders'),
      parts: ['pituitary'],
      desc: t(
        'Излишък на растежен хормон води до гигантизъм (при деца) или акромегалия (при възрастни), а недостигът – до нисък ръст.',
        'Too much growth hormone causes gigantism in children or acromegaly in adults; too little causes short stature.'
      ),
      symptoms: L(['Необичайно висок или нисък ръст', 'Unusually tall or short stature'], ['Уголемяване на ръцете и лицето (акромегалия)', 'Enlarged hands and face (acromegaly)']),
      causes: t('Най-често доброкачествен тумор (аденом) на хипофизата или генетични причини.', 'Most often a benign pituitary tumour (adenoma) or genetic causes.'),
      prevention: t('Ранно откриване при проследяване на растежа на децата.', 'Early detection by tracking children’s growth.'),
      treatment: t('Операция, лекарства или лечение с растежен хормон.', 'Surgery, medication or growth hormone therapy.')
    },
    {
      id: 'cushing',
      name: t('Синдром на Кушинг', 'Cushing’s syndrome'),
      parts: ['adrenals', 'pituitary'],
      desc: t('Продължително излишно количество кортизол – от тумор на хипофизата или надбъбречната жлеза или от лечение с кортикостероиди.', 'Long-term excess of cortisol – from a pituitary or adrenal tumour or from corticosteroid treatment.'),
      symptoms: L(['Наддаване в лицето и корема', 'Weight gain in the face and abdomen'], ['Лилави стрии', 'Purple stretch marks'], ['Високо кръвно и кръвна захар', 'High blood pressure and blood sugar'], ['Слаби мускули и кости', 'Weak muscles and bones']),
      causes: t('Продължителен прием на кортикостероиди, аденом на хипофизата или тумор на надбъбречната жлеза.', 'Long-term corticosteroid use, a pituitary adenoma or an adrenal tumour.'),
      prevention: t('Кортикостероиди само по лекарско предписание и в най-ниската нужна доза.', 'Corticosteroids only on prescription and at the lowest effective dose.'),
      treatment: t('Постепенно намаляване на кортикостероидите, операция на тумора или лекарства, потискащи кортизола.', 'Gradually reducing corticosteroids, surgery on the tumour or cortisol-lowering medicines.')
    }
  ]
}
