import { t, L } from '../helpers'

export default {
  id: 'digestive',
  color: '#ffa04d',
  icon: 'sym_r_gastroenterology',
  name: t('Храносмилателна система', 'Digestive system'),
  tagline: t('От хапката до енергията', 'From a bite to energy'),
  overview: t(
    'Храносмилателната система разгражда храната до молекули, достатъчно малки, за да преминат в кръвта: белтъците до аминокиселини, въглехидратите до глюкоза, мазнините до мастни киселини и глицерол. Тя включва храносмилателния канал (уста, гълтач, хранопровод, стомах, тънки и дебели черва) и спомагателни органи – слюнчени жлези, черен дроб, жлъчка и задстомашна жлеза.',
    'The digestive system breaks food into molecules small enough to enter the blood: proteins into amino acids, carbohydrates into glucose, fats into fatty acids and glycerol. It includes the digestive tract (mouth, pharynx, oesophagus, stomach, small and large intestine) and accessory organs – salivary glands, liver, gallbladder and pancreas.'
  ),
  stats: [
    { value: t('~9 м', '~9 m'), label: t('дължина на канала', 'length of the tract') },
    { value: t('24–72 ч', '24–72 h'), label: t('път на храната', 'transit time') },
    { value: t('~1,5 л', '~1.5 L'), label: t('слюнка на ден', 'saliva per day') }
  ],
  process: {
    title: t('Пътешествието на една хапка', 'The journey of a bite'),
    steps: [
      {
        title: t('Уста', 'Mouth'),
        text: t(
          'Зъбите раздробяват храната, а слюнката я овлажнява. Ензимът амилаза започва разграждането на нишестето.',
          'Teeth break up the food and saliva moistens it. The enzyme amylase starts breaking down starch.'
        ),
        parts: ['mouth', 'salivary_glands']
      },
      {
        title: t('Гълтане', 'Swallowing'),
        text: t(
          'Хапката преминава през гълтача, а вълнообразните съкращения на хранопровода (перисталтика) я тласкат към стомаха за около 8 секунди.',
          'The bolus passes through the pharynx and wave-like contractions of the oesophagus (peristalsis) push it to the stomach in about 8 seconds.'
        ),
        parts: ['pharynx', 'esophagus']
      },
      {
        title: t('Стомах', 'Stomach'),
        text: t(
          'Солната киселина и пепсинът разграждат белтъците. Стомахът разбърква храната 2–4 часа до каша (химус).',
          'Hydrochloric acid and pepsin break down proteins. The stomach churns food for 2–4 hours into a paste (chyme).'
        ),
        parts: ['stomach']
      },
      {
        title: t('Жлъчка и панкреатичен сок', 'Bile and pancreatic juice'),
        text: t(
          'В дванадесетопръстника жлъчката емулгира мазнините, а панкреасът добавя ензими за всички хранителни вещества.',
          'In the duodenum, bile emulsifies fats and the pancreas adds enzymes for all nutrients.'
        ),
        parts: ['liver', 'gallbladder', 'pancreas']
      },
      {
        title: t('Тънко черво', 'Small intestine'),
        text: t(
          'Милиони въси увеличават повърхността и през тях хранителните вещества се всмукват в кръвта и лимфата.',
          'Millions of villi enlarge the surface, and nutrients are absorbed through them into blood and lymph.'
        ),
        parts: ['small_intestine']
      },
      {
        title: t('Черен дроб', 'Liver'),
        text: t(
          'Кръвта от червата отива първо в черния дроб, който съхранява гликоген, обезврежда токсини и синтезира белтъци.',
          'Blood from the gut goes first to the liver, which stores glycogen, neutralises toxins and makes proteins.'
        ),
        parts: ['liver']
      },
      {
        title: t('Дебело черво', 'Large intestine'),
        text: t(
          'Тук се всмуква водата, а полезните бактерии произвеждат витамини K и B. Остатъците се изхвърлят.',
          'Water is absorbed here and helpful bacteria make vitamins K and B. The remains are eliminated.'
        ),
        parts: ['large_intestine', 'appendix']
      }
    ]
  },
  parts: [
    {
      id: 'mouth',
      latin: 'Cavitas oris',
      name: t('Устна кухина и зъби', 'Mouth and teeth'),
      desc: t(
        'Начало на храносмилателния канал. Възрастният има 32 постоянни зъба: резци, кучешки, малки и големи кътници.',
        'The start of the digestive tract. Adults have 32 permanent teeth: incisors, canines, premolars and molars.'
      ),
      functions: L(['Механично раздробяване на храната', 'Mechanical breakdown of food'], ['Начало на химичното смилане', 'Beginning of chemical digestion'], ['Участва в говора', 'Involved in speech']),
      fact: t('Зъбният емайл е най-твърдата тъкан в човешкото тяло.', 'Tooth enamel is the hardest tissue in the human body.')
    },
    {
      id: 'salivary_glands',
      latin: 'Glandulae salivariae',
      name: t('Слюнчени жлези', 'Salivary glands'),
      desc: t('Три чифта големи жлези: околоушни, подчелюстни и подезични.', 'Three pairs of major glands: parotid, submandibular and sublingual.'),
      functions: L(['Отделят слюнка с амилаза', 'Secrete saliva containing amylase'], ['Слюнката има антибактериално действие', 'Saliva has antibacterial action']),
      fact: t('Заушката е вирусно възпаление на околоушните жлези.', 'Mumps is a viral inflammation of the parotid glands.')
    },
    {
      id: 'esophagus',
      latin: 'Oesophagus',
      name: t('Хранопровод', 'Oesophagus'),
      desc: t('Мускулна тръба с дължина около 25 см между гълтача и стомаха.', 'A muscular tube about 25 cm long between the pharynx and stomach.'),
      functions: L(['Пренася храната чрез перисталтика', 'Moves food by peristalsis'], ['Долният сфинктер пречи на връщането на киселина', 'The lower sphincter stops acid reflux']),
      fact: t('Благодарение на перисталтиката можеш да преглъщаш дори с главата надолу.', 'Thanks to peristalsis you can swallow even upside down.')
    },
    {
      id: 'stomach',
      latin: 'Gaster',
      name: t('Стомах', 'Stomach'),
      desc: t(
        'J-образна торбичка в горната лява част на корема. Празен е с обем около 50 мл, а след хранене може да побере над литър.',
        'A J-shaped sac in the upper left abdomen. Empty it holds about 50 ml, but after a meal it can hold over a litre.'
      ),
      functions: L(['Съхранява и разбърква храната', 'Stores and churns food'], ['Солна киселина убива микробите', 'Hydrochloric acid kills microbes'], ['Пепсин разгражда белтъците', 'Pepsin breaks down proteins']),
      fact: t('Лигавицата му се обновява на всеки 3–5 дни, за да не бъде „смляна“ от собствената киселина.', 'Its lining renews every 3–5 days so it is not digested by its own acid.')
    },
    {
      id: 'liver',
      latin: 'Hepar',
      name: t('Черен дроб', 'Liver'),
      desc: t(
        'Най-голямата вътрешна жлеза (около 1,5 кг), разположена в горната дясна част на корема под диафрагмата.',
        'The largest internal gland (about 1.5 kg), in the upper right abdomen beneath the diaphragm.'
      ),
      functions: L(
        ['Произвежда жлъчка', 'Produces bile'],
        ['Съхранява гликоген, желязо и витамини', 'Stores glycogen, iron and vitamins'],
        ['Обезврежда лекарства, алкохол и токсини', 'Detoxifies drugs, alcohol and toxins'],
        ['Синтезира белтъци на кръвта', 'Makes blood proteins']
      ),
      fact: t('Може да се регенерира дори след отстраняване на голяма част от него.', 'It can regenerate even after a large part is removed.')
    },
    {
      id: 'gallbladder',
      latin: 'Vesica biliaris',
      name: t('Жлъчен мехур', 'Gallbladder'),
      desc: t('Малка круша-образна торбичка под черния дроб.', 'A small pear-shaped sac beneath the liver.'),
      functions: L(['Съхранява и концентрира жлъчката', 'Stores and concentrates bile'], ['Отделя я при мазна храна', 'Releases it when you eat fatty food']),
      fact: t('Човек може да живее нормално и без жлъчен мехур.', 'People can live normally without a gallbladder.')
    },
    {
      id: 'pancreas',
      systems: ['digestive', 'endocrine'],
      latin: 'Pancreas',
      name: t('Задстомашна жлеза (панкреас)', 'Pancreas'),
      desc: t(
        'Жлеза със смесена функция зад стомаха. Екзокринната ѝ част прави храносмилателни ензими, а Лангерхансовите острови – хормони.',
        'A dual-function gland behind the stomach. Its exocrine part makes digestive enzymes and the islets of Langerhans make hormones.'
      ),
      functions: L(
        ['Ензими за белтъци, мазнини и въглехидрати', 'Enzymes for proteins, fats and carbohydrates'],
        ['Инсулин – понижава кръвната захар', 'Insulin – lowers blood sugar'],
        ['Глюкагон – повишава кръвната захар', 'Glucagon – raises blood sugar']
      ),
      fact: t('Неутрализира стомашната киселина с бикарбонат.', 'It neutralises stomach acid with bicarbonate.')
    },
    {
      id: 'small_intestine',
      latin: 'Intestinum tenue',
      name: t('Тънко черво', 'Small intestine'),
      desc: t(
        'Дълго 5–7 м, с три части: дванадесетопръстник, празно и хълбочно черво. Покрито е с въси и микровъси.',
        '5–7 m long with three parts: duodenum, jejunum and ileum. It is lined with villi and microvilli.'
      ),
      functions: L(['Основното място на смилане', 'Main site of digestion'], ['Всмукване на хранителните вещества', 'Absorption of nutrients']),
      fact: t('Вътрешната му повърхност е около 30 м² – колкото малък апартамент.', 'Its inner surface is about 30 m² – the size of a small flat.')
    },
    {
      id: 'large_intestine',
      latin: 'Intestinum crassum',
      name: t('Дебело черво', 'Large intestine'),
      desc: t(
        'Дълго около 1,5 м: сляпо черво, възходящо, напречно, низходящо и сигмовидно дебело черво и право черво.',
        'About 1.5 m long: caecum, ascending, transverse, descending and sigmoid colon, and rectum.'
      ),
      functions: L(['Всмуква вода и соли', 'Absorbs water and salts'], ['Дом на чревната микрофлора', 'Home of the gut microbiota'], ['Оформя и изхвърля изпражненията', 'Forms and expels faeces']),
      fact: t('В него живеят трилиони бактерии – приблизително колкото са клетките на тялото.', 'Trillions of bacteria live here – roughly as many as the body’s own cells.')
    },
    {
      id: 'appendix',
      latin: 'Appendix vermiformis',
      name: t('Апендикс', 'Appendix'),
      desc: t('Червеобразен израстък на сляпото черво в долната дясна част на корема.', 'A worm-shaped pouch off the caecum in the lower right abdomen.'),
      functions: L(['Резервоар на полезни бактерии', 'Reservoir of helpful bacteria'], ['Съдържа лимфна тъкан', 'Contains lymphoid tissue']),
      fact: t('Дълго смятан за ненужен, днес се знае, че има роля в имунитета.', 'Long thought useless, it is now known to play a role in immunity.')
    }
  ],
  shared: ['pharynx', 'tongue'],
  diseases: [
    {
      id: 'gerd',
      name: t('Гастроезофагеална рефлуксна болест', 'Acid reflux (GERD)'),
      parts: ['esophagus', 'stomach'],
      desc: t('Връщане на стомашно съдържимо в хранопровода, което дразни лигавицата му.', 'Stomach contents flow back into the oesophagus and irritate its lining.'),
      symptoms: L(['Киселини (парене зад гръдната кост)', 'Heartburn'], ['Кисел вкус в устата', 'Sour taste in the mouth'], ['Кашлица нощем', 'Night-time cough']),
      causes: t('Отпуснат долен сфинктер, преяждане, наднормено тегло, мазни храни, тютюн.', 'A weak lower sphincter, overeating, excess weight, fatty food, smoking.'),
      prevention: t('По-малки порции, без хранене 3 часа преди сън, нормално тегло.', 'Smaller meals, no eating within 3 hours of bed, healthy weight.'),
      treatment: t('Промяна в храненето, антиациди, инхибитори на протонната помпа.', 'Diet change, antacids, proton pump inhibitors.')
    },
    {
      id: 'peptic_ulcer',
      name: t('Язва на стомаха и дванадесетопръстника', 'Peptic ulcer'),
      parts: ['stomach', 'small_intestine'],
      desc: t('Раничка в лигавицата на стомаха или дванадесетопръстника.', 'A sore in the lining of the stomach or duodenum.'),
      symptoms: L(['Пареща болка в горната част на корема', 'Burning upper abdominal pain'], ['Гадене', 'Nausea'], ['Черни изпражнения при кървене', 'Black stools if bleeding']),
      causes: t('Бактерията Helicobacter pylori и продължителна употреба на обезболяващи (НСПВС).', 'The bacterium Helicobacter pylori and long-term use of painkillers (NSAIDs).'),
      prevention: t('Внимателна употреба на НСПВС, без тютюн и прекомерен алкохол.', 'Careful NSAID use, no smoking or heavy drinking.'),
      treatment: t('Антибиотици срещу H. pylori и лекарства, намаляващи киселината.', 'Antibiotics against H. pylori and acid-reducing medicines.')
    },
    {
      id: 'hepatitis',
      name: t('Хепатит', 'Hepatitis'),
      parts: ['liver'],
      desc: t('Възпаление на черния дроб, най-често от вируси (A, B, C, D, E), алкохол или лекарства.', 'Inflammation of the liver, most often from viruses (A, B, C, D, E), alcohol or medicines.'),
      symptoms: L(['Жълтеница (жълта кожа и очи)', 'Jaundice (yellow skin and eyes)'], ['Тъмна урина', 'Dark urine'], ['Умора, гадене', 'Fatigue, nausea']),
      causes: t('Вируси, предавани чрез замърсена храна/вода (A, E) или кръв и телесни течности (B, C).', 'Viruses spread through contaminated food/water (A, E) or blood and body fluids (B, C).'),
      prevention: t('Ваксини срещу хепатит A и B, хигиена, безопасни медицински процедури.', 'Hepatitis A and B vaccines, hygiene, safe medical procedures.'),
      treatment: t('Зависи от типа: почивка, антивирусни лекарства; хепатит C е лечим.', 'Depends on the type: rest, antiviral medicines; hepatitis C is curable.')
    },
    {
      id: 'gallstones',
      name: t('Жлъчнокаменна болест', 'Gallstones'),
      parts: ['gallbladder', 'liver'],
      desc: t('Образуване на камъни от холестерол или жлъчни пигменти в жлъчния мехур.', 'Stones of cholesterol or bile pigment form in the gallbladder.'),
      symptoms: L(['Силна болка под десните ребра след мазна храна', 'Severe pain under the right ribs after fatty meals'], ['Гадене и повръщане', 'Nausea and vomiting']),
      causes: t('Наднормено тегло, бързо отслабване, бременност, наследственост.', 'Excess weight, rapid weight loss, pregnancy, heredity.'),
      prevention: t('Балансирано хранене с фибри, постепенно отслабване.', 'Balanced, high-fibre diet and gradual weight loss.'),
      treatment: t('Лапароскопско отстраняване на жлъчния мехур при симптоми.', 'Keyhole removal of the gallbladder if symptomatic.')
    },
    {
      id: 'appendicitis',
      name: t('Апендицит', 'Appendicitis'),
      parts: ['appendix'],
      desc: t('Остро възпаление на апендикса, което изисква спешна помощ.', 'Acute inflammation of the appendix that requires urgent care.'),
      symptoms: L(['Болка около пъпа, която се премества в долния десен квадрант', 'Pain around the navel moving to the lower right'], ['Температура, гадене', 'Fever, nausea'], ['Болка при движение', 'Pain on movement']),
      causes: t('Запушване на апендикса и бактериална инфекция.', 'Blockage of the appendix and bacterial infection.'),
      prevention: t('Няма сигурна профилактика.', 'There is no reliable prevention.'),
      treatment: t('Операция (апендектомия); понякога антибиотици. Без лечение може да се спука.', 'Surgery (appendectomy), sometimes antibiotics. Untreated it can burst.')
    },
    {
      id: 'colorectal_cancer',
      name: t('Колоректален рак', 'Colorectal cancer'),
      parts: ['large_intestine'],
      desc: t('Злокачествен тумор на дебелото или правото черво, често развиващ се от полипи.', 'A malignant tumour of the colon or rectum, often developing from polyps.'),
      symptoms: L(['Кръв в изпражненията', 'Blood in stool'], ['Промяна в изхожданията', 'Change in bowel habits'], ['Отслабване, анемия', 'Weight loss, anaemia']),
      causes: t('Възраст, наследственост, много червено и преработено месо, малко фибри, тютюн.', 'Age, heredity, a lot of red and processed meat, low fibre, smoking.'),
      prevention: t('Скрининг (колоноскопия, тест за кръв в изпражненията), фибри, движение.', 'Screening (colonoscopy, stool blood test), fibre, exercise.'),
      treatment: t('Операция, химиотерапия, лъчетерапия.', 'Surgery, chemotherapy, radiotherapy.')
    },
    {
      id: 'celiac',
      name: t('Цьолиакия', 'Coeliac disease'),
      parts: ['small_intestine'],
      desc: t('Автоимунна непоносимост към глутен (белтък в пшеницата, ечемика и ръжта), при която се увреждат въсите на тънкото черво.', 'An autoimmune reaction to gluten (a protein in wheat, barley and rye) that damages the villi of the small intestine.'),
      symptoms: L(['Подуване и болки в корема', 'Bloating and tummy pain'], ['Диария', 'Diarrhoea'], ['Умора, анемия', 'Tiredness, anaemia'], ['Изоставане в растежа при деца', 'Poor growth in children']),
      causes: t('Генетична предразположеност и прием на глутен.', 'Genetic susceptibility combined with eating gluten.'),
      prevention: t('Не може да се предотврати, но ранната диагноза предпазва от усложнения.', 'It cannot be prevented, but early diagnosis prevents complications.'),
      treatment: t('Доживотна безглутенова диета – въсите се възстановяват.', 'A lifelong gluten-free diet – the villi recover.')
    }
  ]
}
