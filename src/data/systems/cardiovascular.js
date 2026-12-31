import { t, L } from '../helpers'

export default {
  id: 'cardiovascular',
  color: '#ff4d6d',
  icon: 'sym_r_cardiology',
  name: t('Сърдечно-съдова система', 'Cardiovascular system'),
  tagline: t('Помпа и 100 000 км тръби', 'A pump and 100,000 km of pipes'),
  overview: t(
    'Сърцето изпомпва кръвта през два кръга на кръвообращение. В малкия (белодробен) кръг кръвта отива до белите дробове, отдава въглероден диоксид и се насища с кислород. В големия (телесен) кръг богатата на кислород кръв се разнася по артериите до всички тъкани, а по вените се връща обратно. Обменът става в капилярите – най-тънките съдове.',
    'The heart pumps blood through two circuits. In the pulmonary circuit blood goes to the lungs, releases carbon dioxide and picks up oxygen. In the systemic circuit oxygen-rich blood travels through arteries to every tissue and returns through veins. Exchange happens in the capillaries, the thinnest vessels.'
  ),
  stats: [
    { value: '~100 000', label: t('удара на ден', 'beats per day') },
    { value: '5 л', label: t('кръв при възрастен', 'of blood in an adult') },
    { value: t('~100 000 км', '~100,000 km'), label: t('кръвоносни съдове', 'of blood vessels') }
  ],
  process: {
    title: t('Един кръг на кръвта', 'One lap of the blood'),
    steps: [
      {
        title: t('Дясно предсърдие', 'Right atrium'),
        text: t(
          'Бедната на кислород кръв от тялото се влива през горната и долната куха вена в дясното предсърдие.',
          'Oxygen-poor blood from the body flows through the superior and inferior venae cavae into the right atrium.'
        ),
        parts: ['veins', 'heart']
      },
      {
        title: t('Към белите дробове', 'To the lungs'),
        text: t(
          'Дясната камера изтласква кръвта по белодробната артерия към белите дробове.',
          'The right ventricle pushes blood through the pulmonary artery to the lungs.'
        ),
        parts: ['heart', 'pulmonary_vessels']
      },
      {
        title: t('Газообмен', 'Gas exchange'),
        text: t(
          'В капилярите около алвеолите кръвта отдава CO₂ и поема O₂, след което се връща по белодробните вени в лявото предсърдие.',
          'In the capillaries around the alveoli, blood gives up CO₂ and takes in O₂, then returns through the pulmonary veins to the left atrium.'
        ),
        parts: ['pulmonary_vessels', 'lung_right', 'lung_left']
      },
      {
        title: t('Лява камера', 'Left ventricle'),
        text: t(
          'Най-силната камера изтласква кръвта в аортата под налягане около 120 mmHg.',
          'The strongest chamber pumps blood into the aorta at a pressure of about 120 mmHg.'
        ),
        parts: ['heart', 'aorta']
      },
      {
        title: t('Към тъканите', 'To the tissues'),
        text: t(
          'Артериите се разклоняват до капиляри, където кислородът и хранителните вещества преминават в клетките.',
          'Arteries branch into capillaries, where oxygen and nutrients pass into the cells.'
        ),
        parts: ['arteries', 'aorta']
      },
      {
        title: t('Обратно към сърцето', 'Back to the heart'),
        text: t(
          'Вените връщат кръвта. Клапите във вените и съкращаващите се мускули не позволяват тя да тече обратно.',
          'Veins carry the blood back. Valves in the veins and contracting muscles stop it flowing backwards.'
        ),
        parts: ['veins']
      }
    ]
  },
  parts: [
    {
      id: 'heart',
      latin: 'Cor',
      name: t('Сърце', 'Heart'),
      desc: t(
        'Кух мускулест орган с размер на юмрук, разположен в гръдния кош леко вляво. Има четири кухини – две предсърдия и две камери – и четири клапи, които осигуряват еднопосочния ток на кръвта.',
        'A hollow, fist-sized muscular organ in the chest, slightly to the left. It has four chambers – two atria and two ventricles – and four valves that keep blood flowing one way.'
      ),
      functions: L(
        ['Изпомпва около 5 литра кръв в минута в покой', 'Pumps about 5 litres of blood a minute at rest'],
        ['Синусовият възел генерира собствен електрически ритъм', 'The sinoatrial node generates its own electrical rhythm'],
        ['Отделя хормон, който регулира налягането', 'Releases a hormone that regulates pressure']
      ),
      fact: t(
        'Звукът „туп-туп“ е затварянето на клапите.',
        'The “lub-dub” sound is the valves closing.'
      )
    },
    {
      id: 'aorta',
      latin: 'Aorta',
      name: t('Аорта', 'Aorta'),
      desc: t(
        'Най-голямата артерия, около 2,5 см в диаметър. Излиза от лявата камера, прави дъга и се спуска пред гръбначния стълб до корема, където се разделя на хълбочните артерии.',
        'The largest artery, about 2.5 cm across. It leaves the left ventricle, arches over and runs down in front of the spine to the abdomen, where it splits into the iliac arteries.'
      ),
      functions: L(['Разпределя кислородната кръв към цялото тяло', 'Distributes oxygen-rich blood to the whole body'], ['Еластичните ѝ стени изглаждат пулсовата вълна', 'Its elastic walls smooth the pulse wave']),
      fact: t('Пулсът, който напипваш на китката, е вълна, тръгнала от аортата.', 'The pulse you feel at your wrist is a wave that started in the aorta.')
    },
    {
      id: 'arteries',
      latin: 'Arteriae',
      name: t('Артерии', 'Arteries'),
      desc: t(
        'Съдове, които отвеждат кръв от сърцето. Имат дебели мускулни и еластични стени. Сред основните са сънните, подключичните, бедрените артерии.',
        'Vessels that carry blood away from the heart. They have thick muscular, elastic walls. The main ones include the carotid, subclavian and femoral arteries.'
      ),
      functions: L(['Пренасят кръв под високо налягане', 'Carry blood under high pressure'], ['Регулират кръвотока чрез свиване и разширяване', 'Regulate flow by narrowing and widening']),
      fact: t('Белодробната артерия е единствената артерия, която носи бедна на кислород кръв.', 'The pulmonary artery is the only artery that carries oxygen-poor blood.')
    },
    {
      id: 'veins',
      latin: 'Venae',
      name: t('Вени', 'Veins'),
      desc: t(
        'Връщат кръвта към сърцето. Стените им са по-тънки, а налягането – ниско, затова имат клапи. Горната и долната куха вена се вливат в дясното предсърдие.',
        'They return blood to the heart. Their walls are thinner and pressure is low, so they have valves. The superior and inferior venae cavae empty into the right atrium.'
      ),
      functions: L(['Връщат кръвта към сърцето', 'Return blood to the heart'], ['Съхраняват около 70% от кръвта в даден момент', 'Hold about 70% of the blood at any moment']),
      fact: t('Вените изглеждат сини през кожата заради начина, по който тя разсейва светлината – кръвта в тях е тъмночервена.', 'Veins look blue through the skin because of how skin scatters light – the blood in them is dark red.')
    },
    {
      id: 'pulmonary_vessels',
      latin: 'Vasa pulmonalia',
      name: t('Белодробни съдове', 'Pulmonary vessels'),
      desc: t(
        'Белодробната артерия носи кръв от дясната камера към белите дробове, а четирите белодробни вени връщат оксигенираната кръв в лявото предсърдие.',
        'The pulmonary artery carries blood from the right ventricle to the lungs, and four pulmonary veins return oxygenated blood to the left atrium.'
      ),
      functions: L(['Образуват малкия кръг на кръвообращението', 'Form the pulmonary circuit'], ['Осигуряват газообмена', 'Enable gas exchange']),
      fact: t('Целият малък кръг се изминава за около 5 секунди.', 'Blood completes the pulmonary circuit in about 5 seconds.')
    }
  ],
  diseases: [
    {
      id: 'hypertension',
      name: t('Артериална хипертония', 'Hypertension'),
      parts: ['arteries', 'aorta', 'heart'],
      desc: t(
        'Трайно повишено кръвно налягане – 140/90 mmHg или повече при повторни измервания в кабинет. Наричат я „тихия убиец“, защото често не дава оплаквания.',
        'Persistently high blood pressure – 140/90 mmHg or more on repeated office readings. It is called the “silent killer” because it often causes no symptoms.'
      ),
      symptoms: L(['Често без симптоми', 'Often no symptoms'], ['Главоболие, шум в ушите', 'Headache, ringing in the ears'], ['Световъртеж', 'Dizziness']),
      causes: t('Много сол, наднормено тегло, стрес, алкохол, наследственост, бъбречни болести.', 'Too much salt, excess weight, stress, alcohol, heredity, kidney disease.'),
      prevention: t('По-малко сол, движение, нормално тегло, редовно измерване на налягането.', 'Less salt, exercise, healthy weight, regular blood pressure checks.'),
      treatment: t('Промяна в начина на живот и антихипертензивни лекарства.', 'Lifestyle change and blood-pressure-lowering medicines.')
    },
    {
      id: 'atherosclerosis',
      name: t('Атеросклероза', 'Atherosclerosis'),
      parts: ['arteries', 'aorta'],
      desc: t(
        'Натрупване на мастни плаки в стените на артериите, които ги стесняват и втвърдяват.',
        'Build-up of fatty plaques in artery walls, narrowing and hardening them.'
      ),
      symptoms: L(['Дълго време безсимптомна', 'Silent for a long time'], ['Болка в краката при ходене', 'Leg pain when walking'], ['Стенокардия', 'Angina']),
      causes: t('Висок холестерол, тютюнопушене, хипертония, диабет, липса на движение.', 'High cholesterol, smoking, hypertension, diabetes, inactivity.'),
      prevention: t('Средиземноморско хранене, без тютюн, движение, контрол на холестерола.', 'Mediterranean-style diet, no tobacco, exercise, cholesterol control.'),
      treatment: t('Статини, антиагреганти, при тежки стеснения – стент или байпас.', 'Statins, antiplatelets, stents or bypass for severe narrowing.')
    },
    {
      id: 'heart_attack',
      name: t('Инфаркт на миокарда', 'Heart attack'),
      parts: ['heart'],
      desc: t(
        'Запушване на коронарна артерия, при което част от сърдечния мускул остава без кислород и загива.',
        'A blocked coronary artery leaves part of the heart muscle without oxygen, so it dies.'
      ),
      symptoms: L(['Стягаща болка в гърдите', 'Crushing chest pain'], ['Болка, излъчваща към лявата ръка или челюстта', 'Pain spreading to the left arm or jaw'], ['Задух, студена пот, гадене', 'Breathlessness, cold sweat, nausea']),
      causes: t('Атеросклероза и образуване на тромб върху плака.', 'Atherosclerosis with a clot forming on a plaque.'),
      prevention: t('Контрол на рисковите фактори: тютюн, налягане, холестерол, диабет.', 'Control risk factors: tobacco, pressure, cholesterol, diabetes.'),
      treatment: t('Спешно (112)! Отпушване на артерията със стент или лекарства в първите часове.', 'Emergency (112)! Reopening the artery with a stent or medicines in the first hours.')
    },
    {
      id: 'arrhythmia',
      name: t('Предсърдно мъждене', 'Atrial fibrillation'),
      parts: ['heart'],
      desc: t(
        'Най-честото ритъмно нарушение: предсърдията трептят хаотично вместо да се съкращават ритмично, а пулсът става неравномерен.',
        'The most common rhythm disorder: the atria quiver chaotically instead of contracting rhythmically, and the pulse becomes irregular.'
      ),
      symptoms: L(['Неправилно сърцебиене', 'Irregular heartbeat'], ['Умора, задух', 'Fatigue, breathlessness'], ['Повишен риск от инсулт', 'Higher stroke risk']),
      causes: t('Възраст, хипертония, сърдечни заболявания, алкохол, щитовидна болест.', 'Age, hypertension, heart disease, alcohol, thyroid disease.'),
      prevention: t('Контрол на налягането, умерен алкохол, лечение на сънна апнея.', 'Control blood pressure, moderate alcohol, treat sleep apnoea.'),
      treatment: t('Антикоагуланти срещу тромби, лекарства за ритъма, аблация.', 'Anticoagulants against clots, rhythm medicines, ablation.')
    },
    {
      id: 'varicose_veins',
      name: t('Разширени вени', 'Varicose veins'),
      parts: ['veins'],
      desc: t('Разширени, извити повърхностни вени, най-често на краката, поради слаби венозни клапи.', 'Swollen, twisted surface veins, usually in the legs, caused by weak valves.'),
      symptoms: L(['Видими издути вени', 'Visible bulging veins'], ['Тежест и оток в краката', 'Heavy, swollen legs'], ['Нощни крампи', 'Night cramps']),
      causes: t('Наследственост, продължително стоене, бременност, наднормено тегло.', 'Heredity, prolonged standing, pregnancy, excess weight.'),
      prevention: t('Движение, повдигане на краката, компресивни чорапи.', 'Movement, elevating the legs, compression stockings.'),
      treatment: t('Компресия, склеротерапия, лазерно или оперативно лечение.', 'Compression, sclerotherapy, laser or surgical treatment.')
    },
    {
      id: 'anemia',
      name: t('Анемия (малокръвие)', 'Anaemia'),
      parts: ['arteries', 'veins', 'heart'],
      desc: t('Намалено количество хемоглобин или червени кръвни клетки, затова тъканите получават по-малко кислород. Най-честата форма е желязодефицитната.', 'A low amount of haemoglobin or red blood cells, so tissues get less oxygen. Iron deficiency is the most common cause.'),
      symptoms: L(['Умора и слабост', 'Tiredness and weakness'], ['Бледа кожа', 'Pale skin'], ['Задух и сърцебиене при усилие', 'Breathlessness and palpitations on effort'], ['Студени ръце и крака', 'Cold hands and feet']),
      causes: t('Недостиг на желязо, витамин B12 или фолиева киселина, загуба на кръв, хронични заболявания, наследствени форми.', 'Lack of iron, vitamin B12 or folate, blood loss, chronic diseases, inherited forms.'),
      prevention: t('Храни, богати на желязо (месо, бобови, зелени листни зеленчуци), заедно с витамин C.', 'Iron-rich foods (meat, pulses, leafy greens) together with vitamin C.'),
      treatment: t('Лечение на причината, добавки с желязо или витамини по лекарско предписание.', 'Treating the cause, iron or vitamin supplements as prescribed.')
    }
  ]
}
