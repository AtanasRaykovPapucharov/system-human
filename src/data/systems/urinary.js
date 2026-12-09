import { t, L } from '../helpers'

export default {
  id: 'urinary',
  color: '#3fd9b8',
  icon: 'sym_r_nephrology',
  name: t('Отделителна система', 'Urinary system'),
  tagline: t('Филтърът, който чисти кръвта', 'The filter that cleans the blood'),
  overview: t(
    'Бъбреците филтрират кръвта и образуват урина, чрез която тялото се освобождава от урея, излишни соли и вода. Така отделителната система поддържа водния и солевия баланс, киселинността на кръвта и кръвното налягане. Урината се стича по уретерите, събира се в пикочния мехур и се изхвърля през уретрата.',
    'The kidneys filter blood and produce urine, which removes urea, excess salts and water. In this way the urinary system keeps the balance of water and salts, blood acidity and blood pressure. Urine flows down the ureters, collects in the bladder and leaves through the urethra.'
  ),
  stats: [
    { value: t('~180 л', '~180 L'), label: t('първична урина на ден', 'filtrate per day') },
    { value: t('~1,5 л', '~1.5 L'), label: t('урина на ден', 'urine per day') },
    { value: t('~1 млн.', '~1 million'), label: t('нефрона в бъбрек', 'nephrons per kidney') }
  ],
  process: {
    title: t('Как се образува урината', 'How urine is made'),
    steps: [
      {
        title: t('Филтрация', 'Filtration'),
        text: t(
          'В гломерулите на нефроните кръвното налягане изтласква вода, соли, глюкоза и урея в капсулата на Боуман.',
          'In the glomeruli of the nephrons, blood pressure pushes water, salts, glucose and urea into Bowman’s capsule.'
        ),
        parts: ['kidneys']
      },
      {
        title: t('Обратно всмукване', 'Reabsorption'),
        text: t(
          'Около 99% от водата, цялата глюкоза и нужните соли се връщат в кръвта по каналчетата на нефрона.',
          'About 99% of the water, all glucose and the salts the body needs return to the blood along the nephron tubules.'
        ),
        parts: ['kidneys']
      },
      {
        title: t('Секреция и концентриране', 'Secretion and concentration'),
        text: t(
          'Някои вещества се добавят активно, а антидиуретичният хормон определя колко концентрирана ще е урината.',
          'Some substances are actively added, and antidiuretic hormone decides how concentrated the urine will be.'
        ),
        parts: ['kidneys', 'pituitary']
      },
      {
        title: t('Уретери', 'Ureters'),
        text: t('Перисталтични вълни придвижват урината по уретерите към мехура.', 'Peristaltic waves move urine down the ureters to the bladder.'),
        parts: ['ureters']
      },
      {
        title: t('Пикочен мехур', 'Bladder'),
        text: t(
          'Мехурът се разтяга. При около 200–300 мл нервни сигнали предизвикват позив за уриниране.',
          'The bladder stretches. At about 200–300 ml, nerve signals trigger the urge to urinate.'
        ),
        parts: ['bladder', 'urethra']
      }
    ]
  },
  parts: [
    {
      id: 'kidneys',
      latin: 'Renes',
      name: t('Бъбреци', 'Kidneys'),
      desc: t(
        'Два бобовидни органа с размер на юмрук, разположени в задната част на корема от двете страни на гръбначния стълб. Десният е малко по-ниско заради черния дроб.',
        'Two bean-shaped, fist-sized organs at the back of the abdomen on either side of the spine. The right one sits lower because of the liver.'
      ),
      functions: L(
        ['Филтрират кръвта и образуват урина', 'Filter blood and make urine'],
        ['Регулират кръвното налягане (ренин)', 'Regulate blood pressure (renin)'],
        ['Стимулират образуването на еритроцити (еритропоетин)', 'Stimulate red cell production (erythropoietin)'],
        ['Активират витамин D', 'Activate vitamin D']
      ),
      fact: t('Всяка минута през бъбреците минава около 1/5 от кръвта, изпомпвана от сърцето.', 'Every minute about a fifth of the heart’s output flows through the kidneys.')
    },
    {
      id: 'ureters',
      latin: 'Ureteres',
      name: t('Уретери (пикочопроводи)', 'Ureters'),
      desc: t('Две тънки мускулни тръби с дължина 25–30 см, свързващи бъбреците с мехура.', 'Two thin muscular tubes, 25–30 cm long, linking the kidneys to the bladder.'),
      functions: L(['Отвеждат урината към мехура', 'Carry urine to the bladder']),
      fact: t('Камък, заседнал в уретера, причинява една от най-силните болки – бъбречна колика.', 'A stone stuck in a ureter causes one of the worst pains – renal colic.')
    },
    {
      id: 'bladder',
      latin: 'Vesica urinaria',
      name: t('Пикочен мехур', 'Urinary bladder'),
      desc: t('Кух мускулест орган в малкия таз, който може да побере 400–600 мл.', 'A hollow muscular organ in the pelvis that can hold 400–600 ml.'),
      functions: L(['Съхранява урината', 'Stores urine'], ['Изпразва се чрез съкращение на стената си', 'Empties by contracting its wall']),
      fact: t('Стената му е покрита с особен епител, който се разтяга, без да пропуска урина.', 'Its lining is a special epithelium that stretches without leaking.')
    },
    {
      id: 'urethra',
      latin: 'Urethra',
      name: t('Уретра (пикочен канал)', 'Urethra'),
      desc: t('Канал, през който урината напуска тялото. При мъжете е около 20 см, при жените – около 4 см.', 'The tube through which urine leaves the body – about 20 cm in men and 4 cm in women.'),
      functions: L(['Изхвърляне на урината', 'Expels urine'], ['При мъжете провежда и семенната течност', 'In men it also carries semen']),
      fact: t('Късата уретра е причина жените да боледуват по-често от цистит.', 'A short urethra is why women get cystitis more often.')
    }
  ],
  shared: ['adrenals'],
  diseases: [
    {
      id: 'kidney_stones',
      name: t('Бъбречнокаменна болест', 'Kidney stones'),
      parts: ['kidneys', 'ureters'],
      desc: t('Образуване на кристални камъни в бъбреците, които могат да се придвижат в уретера.', 'Crystal stones form in the kidneys and may move into the ureter.'),
      symptoms: L(['Силна колика в кръста', 'Severe colicky flank pain'], ['Кръв в урината', 'Blood in urine'], ['Гадене', 'Nausea']),
      causes: t('Малко течности, много сол и животински белтък, наследственост.', 'Too little fluid, lots of salt and animal protein, heredity.'),
      prevention: t('Поне 2–2,5 л течности дневно, по-малко сол.', 'At least 2–2.5 L of fluids a day and less salt.'),
      treatment: t('Обезболяване, много течности, разбиване с ударни вълни или ендоскопско отстраняване.', 'Pain relief, fluids, shock-wave lithotripsy or endoscopic removal.')
    },
    {
      id: 'uti',
      name: t('Инфекция на пикочните пътища (цистит)', 'Urinary tract infection'),
      parts: ['bladder', 'urethra'],
      desc: t('Бактериална инфекция, най-често на мехура.', 'A bacterial infection, most often of the bladder.'),
      symptoms: L(['Парене при уриниране', 'Burning on urination'], ['Често позиви', 'Frequent urge'], ['Болка ниско в корема', 'Lower abdominal pain']),
      causes: t('Най-често бактерията E. coli от червата.', 'Most often E. coli bacteria from the gut.'),
      prevention: t('Достатъчно течности, не задържане на урината, хигиена.', 'Enough fluids, not holding urine, good hygiene.'),
      treatment: t('Антибиотици по лекарско предписание.', 'Antibiotics prescribed by a doctor.')
    },
    {
      id: 'ckd',
      name: t('Хронично бъбречно заболяване', 'Chronic kidney disease'),
      parts: ['kidneys'],
      desc: t('Бавна, необратима загуба на бъбречната функция в продължение на години.', 'A slow, irreversible loss of kidney function over years.'),
      symptoms: L(['Ранните стадии са безсимптомни', 'Early stages have no symptoms'], ['Отоци, умора', 'Swelling, fatigue'], ['Повишено кръвно налягане', 'High blood pressure']),
      causes: t('Диабет и хипертония са основните причини.', 'Diabetes and hypertension are the main causes.'),
      prevention: t('Контрол на захарта и налягането, внимание с обезболяващите.', 'Control sugar and blood pressure, be careful with painkillers.'),
      treatment: t('Забавяне на прогресията; в краен стадий – диализа или трансплантация.', 'Slowing progression; at end stage, dialysis or transplant.')
    }
  ]
}
