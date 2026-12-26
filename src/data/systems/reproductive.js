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
    { value: t('~40 седм.', '~40 weeks'), label: t('бременност', 'pregnancy') },
    { value: '15–20', label: t('дяла във всяка млечна жлеза', 'lobes in each mammary gland') }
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
      },
      {
        title: t('Кърмене', 'Breastfeeding'),
        text: t('След раждането пролактинът стимулира млечните жлези да произвеждат мляко, а окситоцинът го изтласква към зърното.', 'After birth prolactin makes the mammary glands produce milk and oxytocin pushes it towards the nipple.'),
        parts: ['pituitary', 'breasts']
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
      id: 'cervix',
      sex: 'female',
      latin: 'Cervix uteri',
      name: t('Маточна шийка', 'Cervix'),
      desc: t(
        'Долната, стеснена част на матката (около 3 см), която се отваря във влагалището. Външната ѝ повърхност е покрита с плосък епител, а каналът – с цилиндричен. Границата между тях се нарича трансформационна зона. Там възникват почти всички предракови промени и ракът на шийката.',
        'The lower, narrow part of the uterus (about 3 cm) that opens into the vagina. Its outer surface is covered by squamous epithelium and its canal by columnar epithelium. The border between them is the transformation zone, where almost all pre-cancers and cervical cancers start.'
      ),
      functions: L(['Пропуска менструалната кръв и сперматозоидите', 'Lets menstrual blood and sperm pass'], ['Слузна тапа – бариера срещу инфекции', 'Mucus plug – a barrier against infection'], ['Разкрива се при раждане до около 10 см', 'Dilates to about 10 cm during birth']),
      fact: t('Цитонамазката (тест на Папаниколау) от 40-те години на XX век е един от най-успешните скринингови тестове в медицината.', 'The smear (Papanicolaou) test, in use since the 1940s, is one of the most successful screening tests in medicine.')
    },
    {
      id: 'breasts',
      sex: 'female',
      latin: 'Mammae (glandula mammaria)',
      name: t('Млечни жлези (гърди)', 'Breasts (mammary glands)'),
      desc: t(
        'Всяка гърда съдържа 15–20 дяла с жлезисти лобули, които произвеждат мляко. Млечните канали ги свързват със зърното. Между тях има мастна и съединителна тъкан, задържана от лигаментите на Купер. Лимфата се оттича главно към лимфните възли в подмишницата.',
        'Each breast holds 15–20 lobes of glandular lobules that make milk; milk ducts link them to the nipple. Fat and connective tissue lie between them, held by Cooper’s ligaments. Lymph drains mainly to the lymph nodes in the armpit.'
      ),
      functions: L(['Произвеждат кърма след раждане', 'Produce milk after birth'], ['Кърмата пренася антитела (IgA) към бебето', 'Breast milk passes antibodies (IgA) to the baby'], ['Реагират на естроген, прогестерон и пролактин', 'Respond to oestrogen, progesterone and prolactin']),
      fact: t('Мъжете също имат малко жлезиста тъкан и около 1 % от случаите на рак на гърдата са при мъже.', 'Men also have a little glandular tissue, and about 1 % of breast cancers occur in men.')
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
      parts: ['cervix', 'uterus'],
      desc: t(
        'Злокачествен тумор, почти винаги причинен от трайна инфекция с високорискови типове HPV. Типовете 16 и 18 причиняват около 70 % от случаите. Най-често е плоскоклетъчен карцином от трансформационната зона. От ранните промени до рак обикновено минават 15–20 години, затова скринингът е толкова ефективен.',
        'A malignant tumour almost always caused by persistent infection with high-risk HPV types; types 16 and 18 cause about 70 % of cases. It is most often a squamous cell carcinoma of the transformation zone. Progression from early changes to cancer usually takes 15–20 years, which is why screening works so well.'
      ),
      symptoms: L(['В ранен стадий – без симптоми', 'No symptoms early on'], ['Кървене след полов контакт или между циклите', 'Bleeding after sex or between periods'], ['Необичайно течение', 'Unusual discharge'], ['Тазова болка (по-късно)', 'Pelvic pain (later)']),
      causes: t('Трайна инфекция с високорисков HPV. Тютюнопушенето и отслабеният имунитет (напр. HIV) увеличават риска.', 'Persistent high-risk HPV infection; smoking and a weakened immune system (e.g. HIV) increase the risk.'),
      prevention: t('HPV ваксина на 9–14 години и редовен скрининг с HPV тест или цитонамазка. СЗО цели 90 % ваксинирани момичета, 70 % изследвани жени и 90 % лекувани.', 'HPV vaccination at 9–14 and regular screening with an HPV test or smear. WHO targets 90 % of girls vaccinated, 70 % of women screened and 90 % treated.'),
      treatment: t('В ранен стадий – конизация или хистеректомия. При локално авансирал тумор – химиолъчетерапия: външно облъчване на таза (≈ 45 Gy в 25 фракции) и брахитерапия с HDR източник Ir-192, предписана към точка A.', 'Early stage – cone biopsy or hysterectomy. Locally advanced – chemoradiation: external pelvic radiotherapy (≈ 45 Gy in 25 fractions) plus HDR Ir-192 brachytherapy prescribed to point A.')
    },
    {
      id: 'cin',
      name: t('Цервикална интраепителна неоплазия (CIN)', 'Cervical intraepithelial neoplasia (CIN)'),
      parts: ['cervix'],
      desc: t(
        'Предракови промени в епитела на шийката, причинени от HPV. Степенуват се като CIN 1, 2 и 3 според това каква част от епитела е засегната. CIN 1 често изчезва сама, а CIN 2–3 се лекува, преди да стане рак.',
        'Pre-cancerous changes in the cervical epithelium caused by HPV, graded CIN 1, 2 and 3 by how much of the epithelium is affected. CIN 1 often clears on its own; CIN 2–3 is treated before it can become cancer.'
      ),
      symptoms: L(['Обикновено няма симптоми', 'Usually no symptoms'], ['Открива се при скрининг', 'Found by screening']),
      causes: t('Трайна инфекция с високорисков HPV.', 'Persistent high-risk HPV infection.'),
      prevention: t('HPV ваксина, презерватив, редовен скрининг.', 'HPV vaccination, condoms, regular screening.'),
      treatment: t('Наблюдение при CIN 1. При CIN 2–3 – колпоскопия и електроексцизия (LEEP) или конизация.', 'Monitoring for CIN 1; colposcopy and loop excision (LEEP) or cone biopsy for CIN 2–3.')
    },
    {
      id: 'breast_cancer',
      name: t('Рак на гърдата (инвазивен дуктален карцином)', 'Breast cancer (invasive ductal carcinoma)'),
      parts: ['breasts', 'lymph_nodes'],
      desc: t(
        'Най-честият рак при жените. Най-разпространеният тип започва в млечните канали и прониква в околната тъкан (инвазивен карцином без специален тип). Лечението зависи от рецепторите: естрогенови и прогестеронови (ER/PR), HER2 или „тройно негативен“. Рискът при носителки на мутации в BRCA1/2 е много по-висок.',
        'The most common cancer in women. The most frequent type starts in the milk ducts and invades nearby tissue (invasive carcinoma of no special type). Treatment depends on receptors: oestrogen and progesterone (ER/PR), HER2, or “triple negative”. Carriers of BRCA1/2 mutations have a much higher risk.'
      ),
      symptoms: L(['Безболезнена твърда бучка', 'A painless hard lump'], ['Вдлъбване на кожата или зърното', 'Skin or nipple dimpling'], ['Кожа като „портокалова кора“', 'Skin like “orange peel”'], ['Увеличени възли в подмишницата', 'Enlarged lymph nodes in the armpit']),
      causes: t('Възраст, наследственост (BRCA1/2), естрогенно въздействие (ранна менструация, късна менопауза, хормонална терапия), алкохол, затлъстяване, облъчване на гръдния кош в младостта.', 'Age, inheritance (BRCA1/2), oestrogen exposure (early periods, late menopause, hormone therapy), alcohol, obesity, chest irradiation when young.'),
      prevention: t('Мамографски скрининг – по европейските насоки на 2 години между 50 и 69 години. Движение, ограничаване на алкохола. При висок генетичен риск – ЯМР и профилактична хирургия.', 'Mammography screening – every 2 years at 50–69 under the European guidelines. Exercise, limiting alcohol. At high genetic risk – MRI and preventive surgery.'),
      treatment: t('Органосъхраняваща операция или мастектомия с биопсия на сентинелен лимфен възел. Следва лъчетерапия на гърдата (напр. 26 Gy в 5 фракции или 40 Gy в 15). Според рецепторите: хормонална терапия, анти-HER2 или химиотерапия.', 'Breast-conserving surgery or mastectomy with sentinel lymph node biopsy, then breast radiotherapy (e.g. 26 Gy in 5 fractions or 40 Gy in 15). Depending on receptors: hormone therapy, anti-HER2 drugs or chemotherapy.')
    },
    {
      id: 'dcis',
      name: t('Дуктален карцином in situ (DCIS)', 'Ductal carcinoma in situ (DCIS)'),
      parts: ['breasts'],
      desc: t(
        'Ракови клетки, които още не са пробили стената на млечния канал. Затова не дават метастази. Често се открива само на мамография като струпване от микрокалцификати.',
        'Cancer cells that have not yet broken through the wall of the milk duct, so they cannot spread. It is often found only on mammography as a cluster of microcalcifications.'
      ),
      symptoms: L(['Обикновено няма симптоми', 'Usually no symptoms'], ['Микрокалцификати на мамографията', 'Microcalcifications on the mammogram'], ['Рядко – секреция от зърното', 'Rarely – nipple discharge']),
      causes: t('Същите рискови фактори като при инвазивния рак на гърдата.', 'The same risk factors as invasive breast cancer.'),
      prevention: t('Скринингова мамография.', 'Screening mammography.'),
      treatment: t('Широка ексцизия, често с лъчетерапия, или мастектомия. Понякога и хормонална терапия.', 'Wide excision, often with radiotherapy, or mastectomy; sometimes hormone therapy.')
    },
    {
      id: 'lobular_breast_cancer',
      name: t('Инвазивен лобуларен карцином на гърдата', 'Invasive lobular breast cancer'),
      parts: ['breasts', 'lymph_nodes'],
      desc: t(
        'Около 10–15 % от инвазивните ракове на гърдата. Започва в лобулите. Клетките растат в редици („индийска нишка“) и често не образуват ясна бучка, затова понякога се пропускат на мамографията. ЯМР помага да се определи обхватът.',
        'About 10–15 % of invasive breast cancers. It starts in the lobules; the cells grow in single files and often do not form a distinct lump, so they can be missed on mammography – MRI helps define the extent.'
      ),
      symptoms: L(['Удебеляване или уплътнение вместо бучка', 'Thickening rather than a lump'], ['Промяна във формата на гърдата', 'Change in breast shape']),
      causes: t('Възраст, хормонални фактори, мутация в гена CDH1.', 'Age, hormonal factors, CDH1 gene mutation.'),
      prevention: t('Скринингова мамография, при плътни гърди – и ехография или ЯМР.', 'Screening mammography; in dense breasts also ultrasound or MRI.'),
      treatment: t('Операция и лъчетерапия. Обикновено е ER+, затова хормоналната терапия е важна.', 'Surgery and radiotherapy; usually ER+, so hormone therapy is important.')
    },
    {
      id: 'fibroadenoma',
      name: t('Фиброаденом', 'Fibroadenoma'),
      parts: ['breasts'],
      desc: t('Доброкачествен тумор от жлезиста и съединителна тъкан, най-чест при млади жени. Описват го като „подвижна мишка“ под пръстите.', 'A benign tumour of glandular and connective tissue, most common in young women – described as a “breast mouse” that moves under the fingers.'),
      symptoms: L(['Гладка, кръгла, подвижна бучка', 'A smooth, round, mobile lump'], ['Обикновено неболезнена', 'Usually painless']),
      causes: t('Чувствителност към естроген.', 'Sensitivity to oestrogen.'),
      prevention: t('Самопреглед и ехография при нова бучка.', 'Self-examination and ultrasound for any new lump.'),
      treatment: t('Наблюдение с ехография. Отстраняване, ако расте или притеснява. На мамография/ехо обикновено е BI-RADS 2–3.', 'Ultrasound follow-up; removal if it grows or causes concern. Usually BI-RADS 2–3 on imaging.')
    },
    {
      id: 'mastitis',
      name: t('Мастит', 'Mastitis'),
      parts: ['breasts'],
      desc: t('Възпаление на гърдата, най-често в първите седмици на кърмене, при застой на мляко и бактериална инфекция (Staphylococcus aureus).', 'Inflammation of the breast, most often in the first weeks of breastfeeding, from milk stasis and bacterial infection (Staphylococcus aureus).'),
      symptoms: L(['Болезнена, зачервена, топла гърда', 'A painful, red, warm breast'], ['Температура и втрисане', 'Fever and chills']),
      causes: t('Застой на мляко, напукани зърна, бактерии.', 'Milk stasis, cracked nipples, bacteria.'),
      prevention: t('Правилна техника и често изпразване на гърдата.', 'Good latch and frequent emptying of the breast.'),
      treatment: t('Продължаване на кърменето, обезболяване, антибиотици. При абсцес – дренаж. Ако не се подобрява, трябва да се изключи възпалителен рак на гърдата.', 'Continue breastfeeding, pain relief, antibiotics; drainage for an abscess. If it does not improve, inflammatory breast cancer must be ruled out.')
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
