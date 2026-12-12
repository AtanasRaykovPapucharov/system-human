import { t, L } from '../helpers'

export default {
  id: 'nervous',
  color: '#ffd166',
  icon: 'sym_r_neurology',
  name: t('Нервна система', 'Nervous system'),
  tagline: t('Командният център и мрежата за връзка', 'The command centre and its wiring'),
  overview: t(
    'Нервната система приема информация от сетивата, обработва я и изпраща команди към мускулите и жлезите. Централната нервна система (ЦНС) включва главния и гръбначния мозък, а периферната – нервите, които свързват ЦНС с всяка част на тялото. Основната ѝ клетка е невронът, който предава електрически импулси и химични сигнали (невромедиатори).',
    'The nervous system receives information from the senses, processes it and sends commands to muscles and glands. The central nervous system (CNS) is the brain and spinal cord; the peripheral system is the nerves linking the CNS to every part of the body. Its core cell is the neuron, which passes on electrical impulses and chemical signals (neurotransmitters).'
  ),
  stats: [
    { value: t('~86 млрд.', '~86 bn'), label: t('неврона в мозъка', 'neurons in the brain') },
    { value: t('120 м/с', '120 m/s'), label: t('макс. скорост на импулса', 'top impulse speed') },
    { value: '20%', label: t('от енергията на тялото', 'of the body’s energy') }
  ],
  process: {
    title: t('Пътят на един рефлекс и едно решение', 'The path of a reflex and a decision'),
    steps: [
      {
        title: t('Дразнител', 'Stimulus'),
        text: t(
          'Рецептори в кожата на ръката усещат, че докосваш нещо горещо. Сетивният нерв превръща дразнението в електрически импулс.',
          'Receptors in the skin of your hand sense something hot. A sensory nerve turns this into an electrical impulse.'
        ),
        parts: ['arm_nerves']
      },
      {
        title: t('Гръбначен мозък', 'Spinal cord'),
        text: t(
          'Импулсът стига до гръбначния мозък. Там рефлексната дъга веднага връща команда „дръпни ръката“, още преди мозъкът да е разбрал.',
          'The impulse reaches the spinal cord, where a reflex arc instantly sends back “pull away” before the brain even knows.'
        ),
        parts: ['spinal_cord', 'arm_nerves']
      },
      {
        title: t('Мозъчен ствол', 'Brainstem'),
        text: t(
          'Сигналът продължава нагоре през мозъчния ствол, който също управлява дишането, сърдечния ритъм и будността.',
          'The signal travels up through the brainstem, which also controls breathing, heart rate and alertness.'
        ),
        parts: ['brainstem']
      },
      {
        title: t('Кора на главния мозък', 'Cerebral cortex'),
        text: t(
          'Кората осъзнава болката, разпознава причината и запомня урока: „не пипай котлона“.',
          'The cortex becomes aware of the pain, identifies the cause and stores the lesson: “don’t touch the stove”.'
        ),
        parts: ['cerebrum']
      },
      {
        title: t('Координация', 'Coordination'),
        text: t(
          'Малкият мозък прецизира следващите движения, така че да се отдръпнеш плавно и да запазиш равновесие.',
          'The cerebellum fine-tunes your next movements so you pull back smoothly and stay balanced.'
        ),
        parts: ['cerebellum', 'leg_nerves']
      }
    ]
  },
  parts: [
    {
      id: 'cerebrum',
      latin: 'Cerebrum',
      name: t('Краен мозък (големи полукълба)', 'Cerebrum'),
      desc: t(
        'Най-голямата част на мозъка, разделена на ляво и дясно полукълбо. Набръчканата кора е изградена от сиво вещество и е разделена на челен, теменен, слепоочен и тилен дял.',
        'The largest part of the brain, split into left and right hemispheres. Its folded cortex of grey matter has frontal, parietal, temporal and occipital lobes.'
      ),
      functions: L(
        ['Мислене, памет, език и съзнание', 'Thinking, memory, language and consciousness'],
        ['Обработка на сетивна информация', 'Processing sensory information'],
        ['Волеви движения', 'Voluntary movement']
      ),
      fact: t(
        'Лявото полукълбо управлява дясната половина на тялото и обратно.',
        'The left hemisphere controls the right side of the body and vice versa.'
      )
    },
    {
      id: 'cerebellum',
      latin: 'Cerebellum',
      name: t('Малък мозък', 'Cerebellum'),
      desc: t(
        'Разположен в тилната част под крайния мозък. Въпреки малкия си размер съдържа над половината от всички неврони.',
        'It sits at the back beneath the cerebrum. Despite its size, it holds more than half of all neurons.'
      ),
      functions: L(
        ['Равновесие и стойка', 'Balance and posture'],
        ['Координация и прецизност на движенията', 'Coordination and precision of movement'],
        ['Заучаване на двигателни умения', 'Learning motor skills']
      ),
      fact: t('Каране на колело „без да мислиш“ е заслуга на малкия мозък.', 'Riding a bike “without thinking” is the cerebellum’s work.')
    },
    {
      id: 'brainstem',
      latin: 'Truncus encephali',
      name: t('Мозъчен ствол', 'Brainstem'),
      desc: t(
        'Свързва главния с гръбначния мозък и включва среден мозък, мост и продълговат мозък. Оттук излизат повечето черепномозъчни нерви.',
        'It links the brain to the spinal cord and includes the midbrain, pons and medulla. Most cranial nerves emerge here.'
      ),
      functions: L(
        ['Управлява дишането и сърдечния ритъм', 'Controls breathing and heart rate'],
        ['Рефлекси: кашляне, кихане, преглъщане', 'Reflexes: coughing, sneezing, swallowing'],
        ['Регулира съня и будността', 'Regulates sleep and wakefulness']
      ),
      fact: t('Без ствола не са възможни основните жизнени функции.', 'Basic life functions are impossible without the brainstem.')
    },
    {
      id: 'spinal_cord',
      latin: 'Medulla spinalis',
      name: t('Гръбначен мозък', 'Spinal cord'),
      desc: t(
        'Дълъг около 45 см, преминава през гръбначния канал и завършва на нивото на първите поясни прешлени. От него излизат 31 чифта гръбначномозъчни нерва.',
        'About 45 cm long, it runs through the vertebral canal and ends at the first lumbar vertebrae. 31 pairs of spinal nerves branch from it.'
      ),
      functions: L(
        ['Провежда сигнали между мозъка и тялото', 'Carries signals between brain and body'],
        ['Затваря рефлексни дъги', 'Closes reflex arcs']
      ),
      fact: t(
        'Под края на гръбначния мозък нервите продължават като сноп, наречен „конска опашка“.',
        'Below its end, the nerves continue as a bundle called the “horse’s tail” (cauda equina).'
      )
    },
    {
      id: 'arm_nerves',
      latin: 'Plexus brachialis',
      name: t('Нерви на ръката (раменно сплитане)', 'Arm nerves (brachial plexus)'),
      desc: t(
        'Мрежа от нерви, излизащи от шийния гръбначен мозък. Дава началото на лъчевия, средния и лакътния нерв.',
        'A network of nerves from the cervical spinal cord giving rise to the radial, median and ulnar nerves.'
      ),
      functions: L(['Движение на ръката', 'Movement of the arm'], ['Осезание на ръката и пръстите', 'Sensation in the arm and fingers']),
      fact: t('Изтръпване на пръстите при дълго писане често идва от притиснат среден нерв.', 'Tingling fingers after long typing often comes from a compressed median nerve.')
    },
    {
      id: 'leg_nerves',
      latin: 'N. ischiadicus',
      name: t('Нерви на крака (седалищен нерв)', 'Leg nerves (sciatic nerve)'),
      desc: t(
        'Седалищният нерв е най-дебелият и дълъг нерв в тялото – дебел колкото палец. Минава зад бедрото и се разклонява под коляното.',
        'The sciatic nerve is the thickest and longest nerve in the body, about as thick as a thumb. It runs behind the thigh and branches below the knee.'
      ),
      functions: L(['Движение на крака и стъпалото', 'Movement of the leg and foot'], ['Усещане в крака', 'Sensation in the leg']),
      fact: t('Той е дълъг около 1 метър при възрастен човек.', 'It is about one metre long in an adult.')
    },
    {
      id: 'intercostal_nerves',
      latin: 'Nn. intercostales',
      name: t('Междуребрени нерви', 'Intercostal nerves'),
      desc: t('Гръдни гръбначномозъчни нерви, които вървят под всяко ребро.', 'Thoracic spinal nerves that run beneath each rib.'),
      functions: L(['Управляват междуребрените мускули при дишане', 'Drive the intercostal muscles in breathing'], ['Усещане в кожата на гърдите и корема', 'Sensation in the chest and abdominal skin']),
      fact: t('Херпес зостер често се проявява като обрив по хода на един междуребрен нерв.', 'Shingles often appears as a rash along a single intercostal nerve.')
    }
  ],
  shared: ['hypothalamus'],
  diseases: [
    {
      id: 'stroke',
      name: t('Мозъчен инсулт', 'Stroke'),
      parts: ['cerebrum'],
      desc: t(
        'Внезапно нарушение на кръвоснабдяването на част от мозъка – запушен съд (исхемичен инсулт) или кръвоизлив (хеморагичен).',
        'A sudden loss of blood supply to part of the brain – a blocked vessel (ischaemic stroke) or a bleed (haemorrhagic stroke).'
      ),
      symptoms: L(
        ['Изкривено лице', 'Face drooping'],
        ['Слабост в едната ръка или крак', 'Weakness of one arm or leg'],
        ['Нарушен говор', 'Slurred speech'],
        ['Внезапно главоболие или зрително нарушение', 'Sudden headache or vision loss']
      ),
      causes: t(
        'Високо кръвно налягане, атеросклероза, предсърдно мъждене, диабет, тютюнопушене.',
        'High blood pressure, atherosclerosis, atrial fibrillation, diabetes, smoking.'
      ),
      prevention: t('Контрол на кръвното налягане, движение, здравословно хранене, без тютюн.', 'Control blood pressure, stay active, eat well, avoid tobacco.'),
      treatment: t(
        'Спешна помощ (тел. 112)! Всяка минута е важна – разтваряне или изваждане на тромба, после рехабилитация.',
        'Emergency care (call 112)! Every minute counts – dissolving or removing the clot, then rehabilitation.'
      )
    },
    {
      id: 'alzheimers',
      name: t('Болест на Алцхаймер', 'Alzheimer’s disease'),
      parts: ['cerebrum'],
      desc: t(
        'Най-честата причина за деменция. Невроните постепенно загиват поради натрупване на белтъчни плаки и възли.',
        'The most common cause of dementia. Neurons gradually die as protein plaques and tangles build up.'
      ),
      symptoms: L(['Забравяне на скорошни събития', 'Forgetting recent events'], ['Объркване и дезориентация', 'Confusion and disorientation'], ['Промени в поведението', 'Behaviour changes']),
      causes: t('Възраст, генетични фактори, сърдечно-съдови рискови фактори.', 'Age, genetic factors, cardiovascular risk factors.'),
      prevention: t(
        'Активен ум и социален живот, движение, сън, контрол на кръвното и захарта.',
        'An active mind and social life, exercise, sleep, controlled blood pressure and sugar.'
      ),
      treatment: t('Лекарства, които облекчават симптомите и забавят хода; грижа и подкрепа.', 'Medicines that ease symptoms and slow progression; care and support.')
    },
    {
      id: 'parkinsons',
      name: t('Болест на Паркинсон', 'Parkinson’s disease'),
      parts: ['brainstem', 'cerebrum'],
      desc: t(
        'Загиване на неврони, произвеждащи допамин в средния мозък, което нарушава контрола на движенията.',
        'Loss of dopamine-producing neurons in the midbrain, disrupting movement control.'
      ),
      symptoms: L(['Тремор в покой', 'Resting tremor'], ['Скованост', 'Stiffness'], ['Забавени движения', 'Slowness of movement']),
      causes: t('Комбинация от генетични фактори и фактори на средата.', 'A combination of genetic and environmental factors.'),
      prevention: t('Редовната физическа активност може да намали риска.', 'Regular physical activity may lower the risk.'),
      treatment: t('Лекарства, заместващи допамина, физиотерапия, дълбока мозъчна стимулация.', 'Dopamine-replacing medicines, physiotherapy, deep brain stimulation.')
    },
    {
      id: 'multiple_sclerosis',
      name: t('Множествена склероза', 'Multiple sclerosis'),
      parts: ['cerebrum', 'spinal_cord'],
      desc: t(
        'Автоимунно заболяване, при което имунната система уврежда миелиновата обвивка на нервните влакна в ЦНС.',
        'An autoimmune disease where the immune system damages the myelin sheath of nerve fibres in the CNS.'
      ),
      symptoms: L(['Изтръпване и слабост', 'Numbness and weakness'], ['Зрителни нарушения', 'Vision problems'], ['Умора и нарушено равновесие', 'Fatigue and poor balance']),
      causes: t('Генетика, ниски нива на витамин D, вирусни инфекции, тютюнопушене.', 'Genetics, low vitamin D, viral infections, smoking.'),
      prevention: t('Няма сигурна профилактика.', 'There is no reliable prevention.'),
      treatment: t('Имуномодулиращи терапии, лечение на пристъпите, рехабилитация.', 'Disease-modifying therapies, treatment of relapses, rehabilitation.')
    },
    {
      id: 'epilepsy',
      name: t('Епилепсия', 'Epilepsy'),
      parts: ['cerebrum'],
      desc: t('Склонност към повтарящи се гърчове поради внезапна прекомерна електрическа активност в мозъка.', 'A tendency to recurrent seizures caused by sudden excessive electrical activity in the brain.'),
      symptoms: L(['Гърчове', 'Seizures'], ['Кратки „изключвания“', 'Brief absences'], ['Загуба на съзнание', 'Loss of consciousness']),
      causes: t('Генетика, мозъчни травми, инфекции, инсулт, понякога неизвестна.', 'Genetics, head injury, infection, stroke, sometimes unknown.'),
      prevention: t('Защита на главата, редовен сън, приемане на лечението.', 'Protect the head, sleep regularly, take treatment as prescribed.'),
      treatment: t('Антиепилептични лекарства, рядко операция. При гърч: пази главата, не слагай нищо в устата.', 'Anti-seizure medicines, occasionally surgery. During a seizure: protect the head, put nothing in the mouth.')
    },
    {
      id: 'sciatica',
      name: t('Ишиас', 'Sciatica'),
      parts: ['leg_nerves', 'spine'],
      desc: t('Болка по хода на седалищния нерв, най-често от дискова херния в поясния отдел.', 'Pain along the sciatic nerve, usually from a herniated lumbar disc.'),
      symptoms: L(['Болка от кръста към крака', 'Pain from lower back down the leg'], ['Изтръпване', 'Numbness'], ['Слабост в крака', 'Leg weakness']),
      causes: t('Дискова херния, стеснение на гръбначния канал, неправилно вдигане на тежести.', 'Disc herniation, spinal stenosis, improper lifting.'),
      prevention: t('Правилна стойка, укрепване на мускулите, вдигане с изправен гръб.', 'Good posture, strong core, lifting with a straight back.'),
      treatment: t('Обезболяващи, физиотерапия, рядко операция.', 'Pain relief, physiotherapy, surgery in rare cases.')
    },
    {
      id: 'migraine',
      name: t('Мигрена', 'Migraine'),
      parts: ['cerebrum', 'brainstem'],
      desc: t(
        'Пристъпно, често едностранно пулсиращо главоболие, което може да трае от няколко часа до 3 дни. При някои хора се предшества от „аура“.',
        'Recurring, often one-sided throbbing headaches lasting from hours up to 3 days. In some people they are preceded by an “aura”.'
      ),
      symptoms: L(['Пулсираща болка, често от едната страна', 'Throbbing pain, often on one side'], ['Чувствителност към светлина и шум', 'Sensitivity to light and noise'], ['Гадене', 'Nausea'], ['Аура: трептящи светлини, изтръпване', 'Aura: flickering lights, tingling']),
      causes: t('Наследственост; отключва се от недоспиване, стрес, пропуснато хранене, хормонални промени, някои храни.', 'Heredity; triggered by poor sleep, stress, skipped meals, hormonal changes, some foods.'),
      prevention: t('Редовен сън и хранене, достатъчно вода, дневник за отключващите фактори.', 'Regular sleep and meals, enough water, a diary of triggers.'),
      treatment: t('Покой в тъмна стая, обезболяващи и специфични лекарства (триптани); профилактично лечение при чести пристъпи.', 'Rest in a dark room, pain relief and specific medicines (triptans); preventive treatment for frequent attacks.')
    },
    {
      id: 'concussion',
      name: t('Мозъчно сътресение', 'Concussion'),
      parts: ['cerebrum', 'brainstem'],
      desc: t('Временно нарушение на мозъчната функция след удар по главата – чест при спорт и падания.', 'A temporary disturbance of brain function after a blow to the head – common in sport and falls.'),
      symptoms: L(['Главоболие, замаяност', 'Headache, dizziness'], ['Объркване, забравяне на случилото се', 'Confusion, forgetting what happened'], ['Гадене, повръщане', 'Nausea, vomiting'], ['Краткотрайна загуба на съзнание', 'Brief loss of consciousness']),
      causes: t('Удар или рязко разтърсване на главата.', 'A blow or a violent jolt to the head.'),
      prevention: t('Каска при колоездене, тротинетка и ски; предпазни колани; безопасна игрова среда.', 'A helmet for cycling, scooters and skiing; seat belts; safe play areas.'),
      treatment: t('Покой за мозъка и тялото, постепенно връщане към училище и спорт. При повръщане, сънливост или влошаване – спешно (112).', 'Physical and mental rest, a gradual return to school and sport. Vomiting, drowsiness or worsening needs emergency care (112).')
    }
  ]
}
