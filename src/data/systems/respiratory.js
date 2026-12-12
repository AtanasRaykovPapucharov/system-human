import { t, L } from '../helpers'

export default {
  id: 'respiratory',
  color: '#5ec8ff',
  icon: 'sym_r_pulmonology',
  name: t('Дихателна система', 'Respiratory system'),
  tagline: t('Кислород навътре, въглероден диоксид навън', 'Oxygen in, carbon dioxide out'),
  overview: t(
    'Дихателната система доставя кислород на кръвта и отстранява въглеродния диоксид. Въздухът преминава през носа, гълтача, ларинкса, трахеята и бронхите, докато стигне до около 480 милиона алвеоли – мънички мехурчета, обвити в капиляри. Вдишването се задвижва главно от диафрагмата и междуребрените мускули.',
    'The respiratory system brings oxygen into the blood and removes carbon dioxide. Air travels through the nose, pharynx, larynx, trachea and bronchi to around 480 million alveoli – tiny sacs wrapped in capillaries. Breathing is driven mainly by the diaphragm and intercostal muscles.'
  ),
  stats: [
    { value: '~20 000', label: t('вдишвания на ден', 'breaths per day') },
    { value: t('~70 м²', '~70 m²'), label: t('площ на алвеолите', 'alveolar surface') },
    { value: '12–20', label: t('вдишвания в минута', 'breaths per minute') }
  ],
  process: {
    title: t('Пътят на въздуха', 'The journey of a breath'),
    steps: [
      {
        title: t('Нос', 'Nose'),
        text: t(
          'Въздухът се затопля, овлажнява и пречиства от косъмчета и слуз в носната кухина.',
          'Air is warmed, moistened and filtered by hairs and mucus in the nasal cavity.'
        ),
        parts: ['nasal_cavity']
      },
      {
        title: t('Гълтач и ларинкс', 'Pharynx and larynx'),
        text: t(
          'Надгръкланникът насочва въздуха към ларинкса, а храната – към хранопровода. В ларинкса са гласните връзки.',
          'The epiglottis directs air into the larynx and food into the oesophagus. The larynx houses the vocal cords.'
        ),
        parts: ['pharynx', 'larynx']
      },
      {
        title: t('Трахея и бронхи', 'Trachea and bronchi'),
        text: t(
          'Хрущялни пръстени държат трахеята отворена. Тя се разделя на два главни бронха, които се разклоняват над 20 пъти.',
          'Cartilage rings keep the trachea open. It divides into two main bronchi that branch more than 20 times.'
        ),
        parts: ['trachea', 'bronchi']
      },
      {
        title: t('Вдишване', 'Inhalation'),
        text: t(
          'Диафрагмата се свива и слиза надолу, гръдният кош се разширява, налягането в белите дробове пада и въздухът нахлува.',
          'The diaphragm contracts and moves down, the chest expands, lung pressure falls and air rushes in.'
        ),
        parts: ['diaphragm', 'lung_right', 'lung_left']
      },
      {
        title: t('Алвеоли', 'Alveoli'),
        text: t(
          'През стена, по-тънка от 1 микрон, кислородът преминава в кръвта, а CO₂ – обратно във въздуха.',
          'Across a wall thinner than one micron, oxygen passes into the blood and CO₂ passes back into the air.'
        ),
        parts: ['lung_right', 'lung_left']
      },
      {
        title: t('Издишване', 'Exhalation'),
        text: t(
          'Диафрагмата се отпуска, еластичните бели дробове се свиват и изтласкват въздуха навън.',
          'The diaphragm relaxes, the elastic lungs recoil and push the air out.'
        ),
        parts: ['diaphragm', 'trachea']
      }
    ]
  },
  parts: [
    {
      id: 'nasal_cavity',
      latin: 'Cavitas nasi',
      name: t('Носна кухина', 'Nasal cavity'),
      desc: t(
        'Разделена от носна преграда на две половини, с извити носни раковини, които увеличават повърхността.',
        'Divided by the septum into two halves, with curved turbinates that increase its surface.'
      ),
      functions: L(['Затопля и овлажнява въздуха', 'Warms and moistens air'], ['Филтрира прах и микроби', 'Filters dust and microbes'], ['Съдържа обонятелните рецептори', 'Holds the smell receptors']),
      fact: t('Носът произвежда около литър слуз на ден.', 'The nose produces about a litre of mucus a day.')
    },
    {
      id: 'pharynx',
      systems: ['respiratory', 'digestive'],
      latin: 'Pharynx',
      name: t('Гълтач (фаринкс)', 'Pharynx'),
      desc: t('Мускулна тръба зад носа и устата – общ път за въздуха и храната.', 'A muscular tube behind the nose and mouth – a shared path for air and food.'),
      functions: L(['Провежда въздух и храна', 'Conducts air and food'], ['Участва в гълтането', 'Takes part in swallowing']),
      fact: t('Тук се намират сливиците – част от имунната защита.', 'The tonsils, part of the immune defence, are located here.')
    },
    {
      id: 'larynx',
      latin: 'Larynx',
      name: t('Ларинкс (гръкляни)', 'Larynx'),
      desc: t('Хрущялна структура в шията, в която са гласните връзки. Щитовидният хрущял образува „адамовата ябълка“.', 'A cartilage structure in the neck containing the vocal cords. The thyroid cartilage forms the “Adam’s apple”.'),
      functions: L(['Образуване на глас', 'Voice production'], ['Пази дихателните пътища при преглъщане', 'Protects the airway during swallowing']),
      fact: t('Гласните връзки трептят стотици пъти в секунда, докато говорим.', 'The vocal cords vibrate hundreds of times a second as we speak.')
    },
    {
      id: 'trachea',
      latin: 'Trachea',
      name: t('Трахея (дихателна тръба)', 'Trachea'),
      desc: t(
        'Тръба с дължина около 11 см, укрепена от 16–20 С-образни хрущяла. Покрита е с ресничест епител.',
        'An 11 cm tube supported by 16–20 C-shaped cartilage rings and lined with ciliated epithelium.'
      ),
      functions: L(['Провежда въздуха към бронхите', 'Carries air to the bronchi'], ['Ресничките изнасят слузта и праха нагоре', 'Cilia sweep mucus and dust upwards']),
      fact: t('Тютюневият дим парализира ресничките – затова пушачите кашлят.', 'Tobacco smoke paralyses the cilia, which is why smokers cough.')
    },
    {
      id: 'bronchi',
      latin: 'Bronchi',
      name: t('Бронхи и бронхиоли', 'Bronchi and bronchioles'),
      desc: t('Дървовидно разклонение от трахеята до алвеолите – „бронхиалното дърво“.', 'A tree-like branching from the trachea to the alveoli – the “bronchial tree”.'),
      functions: L(['Разпределят въздуха в белите дробове', 'Distribute air through the lungs'], ['Гладките мускули в стените регулират диаметъра им', 'Smooth muscle in their walls adjusts their width']),
      fact: t('Десният главен бронх е по-прав – затова вдишени предмети попадат по-често в него.', 'The right main bronchus is straighter, so inhaled objects usually lodge there.')
    },
    {
      id: 'lung_right',
      latin: 'Pulmo dexter',
      name: t('Десен бял дроб', 'Right lung'),
      desc: t('По-голям и по-къс от левия, с три дяла.', 'Larger and shorter than the left lung, with three lobes.'),
      functions: L(['Газообмен в алвеолите', 'Gas exchange in the alveoli'], ['Регулира киселинността на кръвта чрез CO₂', 'Regulates blood acidity via CO₂']),
      fact: t('По-къс е, защото черният дроб под него избутва диафрагмата нагоре.', 'It is shorter because the liver beneath pushes the diaphragm up.')
    },
    {
      id: 'lung_left',
      latin: 'Pulmo sinister',
      name: t('Ляв бял дроб', 'Left lung'),
      desc: t('Има два дяла и сърдечна вдлъбнатина (incisura cardiaca), в която се побира сърцето.', 'It has two lobes and a notch (cardiac notch) that makes room for the heart.'),
      functions: L(['Газообмен в алвеолите', 'Gas exchange in the alveoli'], ['Пази сърцето отстрани', 'Cushions the heart from the side']),
      fact: t('Ако разстелем всички алвеоли, ще покрият половин тенис корт.', 'Spread out, all the alveoli would cover half a tennis court.')
    },
    {
      id: 'diaphragm',
      systems: ['respiratory', 'muscular'],
      latin: 'Diaphragma',
      name: t('Диафрагма', 'Diaphragm'),
      desc: t('Куполовиден мускул, който разделя гръдната от коремната кухина.', 'A dome-shaped muscle that separates the chest from the abdomen.'),
      functions: L(['Основен дихателен мускул', 'Main breathing muscle'], ['Помага при кашляне, кихане и напъване', 'Helps with coughing, sneezing and straining']),
      fact: t('Хълцането е неволно спазматично свиване на диафрагмата.', 'Hiccups are involuntary spasms of the diaphragm.')
    }
  ],
  diseases: [
    {
      id: 'asthma',
      name: t('Бронхиална астма', 'Asthma'),
      parts: ['bronchi', 'lung_right', 'lung_left'],
      desc: t(
        'Хронично възпаление на дихателните пътища, при което бронхите периодично се свиват и подуват.',
        'Chronic airway inflammation in which the bronchi periodically tighten and swell.'
      ),
      symptoms: L(['Задух', 'Shortness of breath'], ['Свирене в гърдите', 'Wheezing'], ['Кашлица, особено нощем', 'Coughing, especially at night']),
      causes: t('Алергени, замърсяване, студен въздух, физическо натоварване, наследственост.', 'Allergens, pollution, cold air, exercise, heredity.'),
      prevention: t('Избягване на отключващите фактори, без тютюнев дим.', 'Avoid triggers and tobacco smoke.'),
      treatment: t('Инхалатори – бързодействащи бронходилататори и противовъзпалителни кортикостероиди.', 'Inhalers – quick-relief bronchodilators and anti-inflammatory corticosteroids.')
    },
    {
      id: 'pneumonia',
      name: t('Пневмония', 'Pneumonia'),
      parts: ['lung_right', 'lung_left'],
      desc: t('Инфекция на белите дробове, при която алвеолите се изпълват с течност или гной.', 'A lung infection in which the alveoli fill with fluid or pus.'),
      symptoms: L(['Висока температура и втрисане', 'High fever and chills'], ['Кашлица с храчки', 'Cough with phlegm'], ['Болка в гърдите при дишане', 'Chest pain when breathing']),
      causes: t('Бактерии (напр. пневмокок), вируси, гъбички.', 'Bacteria (e.g. pneumococcus), viruses, fungi.'),
      prevention: t('Ваксини (пневмококова, грипна), хигиена на ръцете, без тютюн.', 'Vaccines (pneumococcal, flu), hand hygiene, no tobacco.'),
      treatment: t('Антибиотици при бактериална причина, почивка, течности.', 'Antibiotics for bacterial causes, rest, fluids.')
    },
    {
      id: 'copd',
      name: t('ХОББ', 'COPD'),
      parts: ['bronchi', 'lung_right', 'lung_left', 'trachea'],
      desc: t(
        'Хронична обструктивна белодробна болест – трайно стеснение на дихателните пътища и разрушаване на алвеолите (емфизем).',
        'Chronic obstructive pulmonary disease – lasting airway narrowing and destruction of alveoli (emphysema).'
      ),
      symptoms: L(['Хронична кашлица', 'Chronic cough'], ['Задух при усилие', 'Breathlessness on exertion'], ['Чести бронхити', 'Frequent bronchitis']),
      causes: t('Тютюнопушене в над 80% от случаите, замърсен въздух, професионален прах.', 'Smoking in over 80% of cases, air pollution, occupational dust.'),
      prevention: t('Да не пушиш е най-ефективната защита.', 'Not smoking is the most effective protection.'),
      treatment: t('Спиране на тютюна, инхалатори, белодробна рехабилитация, кислород.', 'Quitting smoking, inhalers, pulmonary rehabilitation, oxygen.')
    },
    {
      id: 'lung_cancer',
      name: t('Рак на белия дроб', 'Lung cancer'),
      parts: ['lung_right', 'lung_left', 'bronchi'],
      desc: t('Злокачествен тумор, най-често започващ от клетките на бронхите.', 'A malignant tumour, usually starting in the cells lining the bronchi.'),
      symptoms: L(['Упорита кашлица', 'Persistent cough'], ['Кръв в храчките', 'Blood in sputum'], ['Отслабване, задух', 'Weight loss, breathlessness']),
      causes: t('Тютюнопушене (вкл. пасивно), радон, азбест, замърсяване.', 'Smoking (including passive), radon, asbestos, pollution.'),
      prevention: t('Без тютюн, защита от вредни вещества, скрининг при високорискови.', 'No tobacco, protection from hazards, screening for high-risk people.'),
      treatment: t('Операция, химио-, лъче-, имуно- и таргетна терапия.', 'Surgery, chemotherapy, radiotherapy, immunotherapy and targeted therapy.')
    },
    {
      id: 'influenza',
      name: t('Грип', 'Influenza (flu)'),
      parts: ['nasal_cavity', 'pharynx', 'trachea', 'bronchi'],
      desc: t('Остра вирусна инфекция на дихателните пътища, която идва на сезонни вълни през зимата.', 'An acute viral infection of the airways that comes in seasonal waves in winter.'),
      symptoms: L(['Внезапна висока температура', 'Sudden high fever'], ['Болки в мускулите и главата', 'Muscle aches and headache'], ['Суха кашлица, болно гърло', 'Dry cough, sore throat'], ['Силна умора', 'Severe tiredness']),
      causes: t('Грипни вируси A и B, предавани по въздушно-капков път и чрез замърсени ръце.', 'Influenza A and B viruses spread by droplets and contaminated hands.'),
      prevention: t('Ежегодна грипна ваксина, миене на ръцете, кашляне в лакътя, проветряване.', 'A yearly flu vaccine, hand washing, coughing into your elbow, fresh air.'),
      treatment: t('Почивка, течности, средства срещу температурата; при рискови групи – антивирусни лекарства. Антибиотиците не действат на вируси.', 'Rest, fluids, fever relief; antivirals for high-risk groups. Antibiotics do not work on viruses.')
    }
  ]
}
