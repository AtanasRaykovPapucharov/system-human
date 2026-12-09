import { t, L } from '../helpers'

export default {
  id: 'reproductive',
  color: '#ff9eb5',
  icon: 'sym_r_genetics',
  name: t('Полова система', 'Reproductive system'),
  tagline: t('Продължението на живота', 'The continuation of life'),
  overview: t(
    'Половата система осигурява размножаването. Половите жлези – яйчниците при жената и тестисите при мъжа – произвеждат полови клетки (яйцеклетки и сперматозоиди) и полови хормони (естроген, прогестерон, тестостерон). При оплождането яйцеклетката и сперматозоидът се сливат и образуват зигота с 46 хромозоми – по половината от всеки родител. Тази система се развива напълно през пубертета под контрола на хипофизата.',
    'The reproductive system makes reproduction possible. The gonads – ovaries in women and testes in men – produce sex cells (eggs and sperm) and sex hormones (oestrogen, progesterone, testosterone). At fertilisation an egg and a sperm fuse into a zygote with 46 chromosomes – half from each parent. The system fully develops during puberty under control of the pituitary.'
  ),
  stats: [
    { value: '46', label: t('хромозоми в зиготата', 'chromosomes in a zygote') },
    { value: t('~28 дни', '~28 days'), label: t('среден менструален цикъл', 'average menstrual cycle') },
    { value: t('~40 седм.', '~40 weeks'), label: t('бременност', 'pregnancy') }
  ],
  process: {
    title: t('От клетка до нов живот', 'From a cell to a new life'),
    steps: [
      {
        title: t('Хормонален сигнал', 'Hormonal signal'),
        text: t('Хипофизата отделя FSH и LH, които стимулират половите жлези.', 'The pituitary releases FSH and LH, which stimulate the gonads.'),
        parts: ['pituitary', 'ovaries', 'testes']
      },
      {
        title: t('Овулация', 'Ovulation'),
        text: t('Около средата на цикъла зрял фоликул в яйчника освобождава яйцеклетка.', 'Around mid-cycle a mature follicle in the ovary releases an egg.'),
        parts: ['ovaries']
      },
      {
        title: t('Оплождане', 'Fertilisation'),
        text: t('В маточната тръба яйцеклетката може да се слее със сперматозоид – образува се зигота.', 'In the fallopian tube the egg may fuse with a sperm, forming a zygote.'),
        parts: ['fallopian_tubes']
      },
      {
        title: t('Имплантиране', 'Implantation'),
        text: t('Около 6–7 дни по-късно ембрионът се имплантира в лигавицата на матката.', 'About 6–7 days later the embryo implants in the lining of the uterus.'),
        parts: ['uterus']
      },
      {
        title: t('Без оплождане', 'Without fertilisation'),
        text: t('Ако няма оплождане, нивото на прогестерона спада и лигавицата се отделя – менструация.', 'Without fertilisation, progesterone falls and the lining is shed – menstruation.'),
        parts: ['uterus', 'ovaries']
      }
    ]
  },
  parts: [
    {
      id: 'ovaries',
      sex: 'female',
      systems: ['reproductive', 'endocrine'],
      latin: 'Ovaria',
      name: t('Яйчници', 'Ovaries'),
      desc: t('Две бадемовидни жлези от двете страни на матката. При раждането съдържат всички бъдещи яйцеклетки.', 'Two almond-shaped glands on either side of the uterus. At birth they already hold all future eggs.'),
      functions: L(['Узряване и освобождаване на яйцеклетки', 'Maturing and releasing eggs'], ['Естроген и прогестерон', 'Oestrogen and progesterone']),
      fact: t('При раждане момичето има около 1–2 милиона незрели яйцеклетки.', 'A baby girl is born with about 1–2 million immature eggs.')
    },
    {
      id: 'fallopian_tubes',
      sex: 'female',
      latin: 'Tubae uterinae',
      name: t('Маточни (фалопиеви) тръби', 'Fallopian tubes'),
      desc: t('Тесни тръби с дължина около 10 см, свързващи яйчниците с матката.', 'Narrow tubes about 10 cm long connecting the ovaries to the uterus.'),
      functions: L(['Улавят яйцеклетката', 'Catch the egg'], ['Място на оплождането', 'Site of fertilisation']),
      fact: t('Реснички в стената им придвижват яйцеклетката към матката.', 'Cilia in their wall move the egg towards the uterus.')
    },
    {
      id: 'uterus',
      sex: 'female',
      latin: 'Uterus',
      name: t('Матка', 'Uterus'),
      desc: t('Кух мускулест орган с крушовидна форма. По време на бременност се увеличава многократно.', 'A hollow, pear-shaped muscular organ. During pregnancy it grows many times larger.'),
      functions: L(['Развитие на ембриона и плода', 'Development of the embryo and fetus'], ['Съкращения при раждане', 'Contractions during birth']),
      fact: t('Миометриумът е един от най-силните мускули в тялото.', 'The myometrium is one of the strongest muscles in the body.')
    },
    {
      id: 'vagina',
      sex: 'female',
      latin: 'Vagina',
      name: t('Влагалище', 'Vagina'),
      desc: t('Мускулест канал, свързващ матката с външните полови органи.', 'A muscular canal linking the uterus to the external genitals.'),
      functions: L(['Родилен канал', 'Birth canal'], ['Изтичане на менструалната кръв', 'Outflow of menstrual blood']),
      fact: t('Киселата среда и полезните лактобацили пазят от инфекции.', 'An acidic environment and helpful lactobacilli protect against infection.')
    },
    {
      id: 'testes',
      sex: 'male',
      systems: ['reproductive', 'endocrine'],
      latin: 'Testes',
      name: t('Тестиси (семенници)', 'Testes'),
      desc: t('Две овални жлези в скротума, където температурата е с около 2–3 °C по-ниска от телесната.', 'Two oval glands in the scrotum, where it is about 2–3 °C cooler than the body.'),
      functions: L(['Образуване на сперматозоиди', 'Produce sperm'], ['Отделят тестостерон', 'Secrete testosterone']),
      fact: t('Всяка секунда се образуват около 1500 сперматозоида.', 'About 1,500 sperm are produced every second.')
    },
    {
      id: 'vas_deferens',
      sex: 'male',
      latin: 'Ductus deferens',
      name: t('Надсеменник и семепровод', 'Epididymis & vas deferens'),
      desc: t('Надсеменникът съхранява узрелите сперматозоиди, а семепроводът ги пренася към уретрата.', 'The epididymis stores maturing sperm and the vas deferens carries them to the urethra.'),
      functions: L(['Узряване и съхранение на сперматозоиди', 'Maturing and storing sperm'], ['Пренос при еякулация', 'Transport during ejaculation']),
      fact: t('Надсеменникът е навита тръбичка, дълга около 6 метра.', 'The epididymis is a coiled tube about 6 metres long.')
    },
    {
      id: 'prostate',
      sex: 'male',
      latin: 'Prostata',
      name: t('Простата и семенни мехурчета', 'Prostate & seminal vesicles'),
      desc: t('Простатата е жлеза с размер на орех под пикочния мехур, обхващаща уретрата.', 'The prostate is a walnut-sized gland below the bladder that surrounds the urethra.'),
      functions: L(['Произвеждат семенната течност', 'Produce seminal fluid'], ['Хранят и защитават сперматозоидите', 'Nourish and protect sperm']),
      fact: t('С възрастта простатата често се уголемява и затруднява уринирането.', 'With age the prostate often enlarges and makes urination harder.')
    },
    {
      id: 'penis',
      sex: 'male',
      systems: ['reproductive', 'urinary'],
      latin: 'Penis',
      name: t('Пенис', 'Penis'),
      desc: t('Външен полов орган, през който преминава уретрата.', 'The external organ through which the urethra runs.'),
      functions: L(['Изхвърляне на урина', 'Passing urine'], ['Пренос на семенна течност', 'Delivering semen']),
      fact: t('Съдържа гъбести тела, които се изпълват с кръв.', 'It contains spongy erectile tissue that fills with blood.')
    }
  ],
  diseases: [
    {
      id: 'pcos',
      name: t('Синдром на поликистозните яйчници', 'Polycystic ovary syndrome (PCOS)'),
      parts: ['ovaries'],
      desc: t('Хормонално нарушение с нередовна овулация и повишени андрогени.', 'A hormonal disorder with irregular ovulation and raised androgens.'),
      symptoms: L(['Нередовен цикъл', 'Irregular periods'], ['Акне, повишено окосмяване', 'Acne, excess hair growth'], ['Затруднено забременяване', 'Difficulty conceiving']),
      causes: t('Генетика и инсулинова резистентност.', 'Genetics and insulin resistance.'),
      prevention: t('Нормално тегло и активен начин на живот намаляват симптомите.', 'Healthy weight and an active lifestyle reduce symptoms.'),
      treatment: t('Хормонална терапия, лекарства за инсулиновата резистентност, лечение на безплодието.', 'Hormonal therapy, medicines for insulin resistance, fertility treatment.')
    },
    {
      id: 'endometriosis',
      name: t('Ендометриоза', 'Endometriosis'),
      parts: ['uterus', 'ovaries', 'fallopian_tubes'],
      desc: t('Тъкан, подобна на маточната лигавица, расте извън матката.', 'Tissue similar to the uterine lining grows outside the uterus.'),
      symptoms: L(['Силна болка при менструация', 'Severe period pain'], ['Хронична тазова болка', 'Chronic pelvic pain'], ['Безплодие', 'Infertility']),
      causes: t('Не е напълно изяснена.', 'Not fully understood.'),
      prevention: t('Няма сигурна профилактика; важно е ранното диагностициране.', 'No reliable prevention; early diagnosis matters.'),
      treatment: t('Обезболяващи, хормонална терапия, лапароскопска операция.', 'Pain relief, hormonal therapy, keyhole surgery.')
    },
    {
      id: 'cervical_cancer',
      name: t('Рак на маточната шийка', 'Cervical cancer'),
      parts: ['uterus'],
      desc: t('Злокачествен тумор, почти винаги причинен от човешкия папиломен вирус (HPV).', 'A malignant tumour almost always caused by human papillomavirus (HPV).'),
      symptoms: L(['В ранен стадий – без симптоми', 'No symptoms early on'], ['Необичайно кървене', 'Unusual bleeding']),
      causes: t('Трайна инфекция с високорискови типове HPV.', 'Persistent infection with high-risk HPV types.'),
      prevention: t('HPV ваксина и редовна цитонамазка – почти напълно предотвратим рак.', 'HPV vaccination and regular smear tests – an almost entirely preventable cancer.'),
      treatment: t('Операция, лъче- и химиотерапия.', 'Surgery, radiotherapy and chemotherapy.')
    },
    {
      id: 'bph',
      name: t('Доброкачествена хиперплазия на простатата', 'Benign prostatic hyperplasia'),
      parts: ['prostate', 'urethra'],
      desc: t('Незлокачествено уголемяване на простатата при мъже над 50 години.', 'A non-cancerous enlargement of the prostate in men over 50.'),
      symptoms: L(['Слаба струя', 'Weak stream'], ['Често уриниране нощем', 'Frequent night-time urination'], ['Чувство за непълно изпразване', 'Feeling of incomplete emptying']),
      causes: t('Хормонални промени с възрастта.', 'Hormonal changes with age.'),
      prevention: t('Профилактични урологични прегледи след 50.', 'Regular urology check-ups after 50.'),
      treatment: t('Лекарства или операция.', 'Medicines or surgery.')
    },
    {
      id: 'testicular_cancer',
      name: t('Рак на тестиса', 'Testicular cancer'),
      parts: ['testes'],
      desc: t('Най-честият рак при мъже на 15–35 години; при ранно откриване е лечим в над 95%.', 'The most common cancer in men aged 15–35; over 95% curable when found early.'),
      symptoms: L(['Безболезнена бучка в тестиса', 'A painless lump in a testicle'], ['Тежест в скротума', 'Heaviness in the scrotum']),
      causes: t('Неспуснат тестис в детството, наследственост.', 'Undescended testicle in childhood, family history.'),
      prevention: t('Ежемесечен самопреглед.', 'Monthly self-examination.'),
      treatment: t('Операция, при нужда химио- или лъчетерапия.', 'Surgery, with chemotherapy or radiotherapy if needed.')
    }
  ]
}
