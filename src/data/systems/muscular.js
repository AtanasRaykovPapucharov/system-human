import { t, L } from '../helpers'

export default {
  id: 'muscular',
  color: '#e8616b',
  icon: 'sym_r_exercise',
  name: t('Мускулна система', 'Muscular system'),
  tagline: t('Над 600 двигателя, управлявани от нервите', 'Over 600 motors driven by nerves'),
  overview: t(
    'Мускулите съставляват около 40% от телесното тегло. Има три вида мускулна тъкан: скелетна (волева, напречнонабраздена), гладка (в стените на органите и съдовете) и сърдечна. Скелетните мускули се съкращават, когато получат сигнал от двигателен нерв, и дърпат костите чрез сухожилия.',
    'Muscles make up about 40% of body weight. There are three types of muscle tissue: skeletal (voluntary, striated), smooth (in organ and vessel walls) and cardiac. Skeletal muscles contract when a motor nerve signals them, pulling on bones through tendons.'
  ),
  stats: [
    { value: '600+', label: t('скелетни мускула', 'skeletal muscles') },
    { value: '~40%', label: t('от телесното тегло', 'of body weight') },
    { value: '3', label: t('вида мускулна тъкан', 'types of muscle tissue') }
  ],
  process: {
    title: t('Как се съкращава мускулът', 'How a muscle contracts'),
    steps: [
      {
        title: t('Нервен сигнал', 'Nerve signal'),
        text: t(
          'Двигателният неврон освобождава ацетилхолин в нервно-мускулния синапс.',
          'A motor neuron releases acetylcholine at the neuromuscular junction.'
        ),
        parts: ['biceps', 'deltoid']
      },
      {
        title: t('Калций', 'Calcium'),
        text: t(
          'Сигналът се разпространява по мускулното влакно и освобождава калциеви йони вътре в клетката.',
          'The signal spreads along the muscle fibre and releases calcium ions inside the cell.'
        ),
        parts: ['biceps']
      },
      {
        title: t('Плъзгане на нишките', 'Sliding filaments'),
        text: t(
          'Миозиновите глави се закачат за актина и го придърпват, използвайки енергия от АТФ. Саркомерите се скъсяват.',
          'Myosin heads grab actin and pull it using energy from ATP, so the sarcomeres shorten.'
        ),
        parts: ['biceps', 'quadriceps']
      },
      {
        title: t('Двойки антагонисти', 'Antagonist pairs'),
        text: t(
          'Мускулите само дърпат. Затова работят по двойки: бицепсът сгъва лакътя, а трицепсът го изправя.',
          'Muscles can only pull, so they work in pairs: the biceps bends the elbow and the triceps straightens it.'
        ),
        parts: ['biceps', 'triceps']
      },
      {
        title: t('Отпускане', 'Relaxation'),
        text: t(
          'Когато сигналът спре, калцият се изпомпва обратно и мускулът се отпуска.',
          'When the signal stops, calcium is pumped back and the muscle relaxes.'
        ),
        parts: ['hamstrings', 'quadriceps']
      }
    ]
  },
  parts: [
    {
      id: 'sternocleidomastoid',
      latin: 'M. sternocleidomastoideus',
      name: t('Кимателен мускул', 'Sternocleidomastoid'),
      desc: t(
        'Двойка мускули отстрани на шията, които се простират от гръдната кост и ключицата до зад ухото.',
        'A pair of muscles on the sides of the neck running from the sternum and clavicle to behind the ear.'
      ),
      functions: L(
        ['Завърта и накланя главата', 'Turns and tilts the head'],
        ['Помага при дълбоко вдишване', 'Assists deep breathing']
      ),
      fact: t(
        'Ако завъртиш глава надясно, работи левият кимателен мускул.',
        'Turning your head to the right uses the left sternocleidomastoid.'
      )
    },
    {
      id: 'trapezius',
      latin: 'M. trapezius',
      name: t('Трапецовиден мускул', 'Trapezius'),
      desc: t(
        'Голям ромбовиден мускул на горната част на гърба и шията.',
        'A large diamond-shaped muscle covering the upper back and neck.'
      ),
      functions: L(
        ['Повдига и прибира раменете', 'Lifts and pulls back the shoulders'],
        ['Стабилизира лопатките', 'Stabilises the shoulder blades']
      ),
      fact: t(
        'Стресът и дългото седене пред екран често водят до напрежение именно в трапеца.',
        'Stress and long hours at a screen often cause tension right in the trapezius.'
      )
    },
    {
      id: 'pectoralis',
      latin: 'M. pectoralis major',
      name: t('Голям гръден мускул', 'Pectoralis major'),
      desc: t('Ветрилообразен мускул, покриващ предната част на гръдния кош.', 'A fan-shaped muscle covering the front of the chest.'),
      functions: L(
        ['Привежда и завърта ръката навътре', 'Draws the arm in and rotates it inwards'],
        ['Бутане, лицеви опори', 'Pushing, push-ups']
      ),
      fact: t(
        'Под него лежи малкият гръден мускул, който стабилизира лопатката.',
        'Beneath it lies the pectoralis minor, which steadies the shoulder blade.'
      )
    },
    {
      id: 'deltoid',
      latin: 'M. deltoideus',
      name: t('Делтовиден мускул', 'Deltoid'),
      desc: t(
        'Триъгълен мускул, който оформя заобления контур на рамото.',
        'A triangular muscle that forms the rounded contour of the shoulder.'
      ),
      functions: L(['Повдига ръката встрани, напред и назад', 'Raises the arm sideways, forwards and backwards']),
      fact: t(
        'Името идва от гръцката буква Δ (делта) заради формата му.',
        'Its name comes from the Greek letter Δ (delta) because of its shape.'
      )
    },
    {
      id: 'biceps',
      latin: 'M. biceps brachii',
      name: t('Двуглав мишничен мускул (бицепс)', 'Biceps brachii'),
      desc: t(
        'Мускул на предната страна на мишницата с две глави, които се събират в едно сухожилие към лъчевата кост.',
        'A muscle on the front of the upper arm with two heads that merge into one tendon on the radius.'
      ),
      functions: L(
        ['Сгъва ръката в лакътя', 'Bends the elbow'],
        ['Обръща дланта нагоре (супинация)', 'Turns the palm up (supination)']
      ),
      fact: t('Бицепсът и трицепсът са класическа двойка антагонисти.', 'The biceps and triceps are the classic antagonist pair.')
    },
    {
      id: 'triceps',
      latin: 'M. triceps brachii',
      name: t('Триглав мишничен мускул (трицепс)', 'Triceps brachii'),
      desc: t(
        'Заема задната страна на мишницата и е по-голям от бицепса.',
        'It covers the back of the upper arm and is larger than the biceps.'
      ),
      functions: L(['Изправя ръката в лакътя', 'Straightens the elbow']),
      fact: t('Трицепсът съставлява около 2/3 от обема на мишницата.', 'The triceps makes up about two thirds of upper-arm volume.')
    },
    {
      id: 'forearm_muscles',
      latin: 'Mm. antebrachii',
      name: t('Мускули на предмишницата', 'Forearm muscles'),
      desc: t(
        'Около 20 мускула, чиито дълги сухожилия управляват китката и пръстите като конци на марионетка.',
        'About 20 muscles whose long tendons control the wrist and fingers like strings on a puppet.'
      ),
      functions: L(['Сгъват и разгъват китката и пръстите', 'Flex and extend the wrist and fingers'], ['Сила на хвата', 'Grip strength']),
      fact: t('Пръстите нямат мускули – движат ги сухожилия от предмишницата и дланта.', 'Fingers have no muscles of their own – tendons from the forearm and palm move them.')
    },
    {
      id: 'abdominals',
      latin: 'M. rectus abdominis',
      name: t('Коремни мускули', 'Abdominal muscles'),
      desc: t(
        'Правият коремен мускул и косите мускули образуват мускулна стена, която пази коремните органи.',
        'The rectus abdominis and the obliques form a muscular wall that protects the abdominal organs.'
      ),
      functions: L(
        ['Сгъват и завъртат торса', 'Bend and twist the trunk'],
        ['Повишават коремното налягане при кашляне и издишване', 'Raise abdominal pressure for coughing and forced exhalation'],
        ['Стабилизират гръбначния стълб', 'Stabilise the spine']
      ),
      fact: t(
        '„Плочките“ се дължат на сухожилни ивици, които разделят правия коремен мускул на сегменти.',
        'The “six-pack” comes from tendinous bands that divide the rectus abdominis into segments.'
      )
    },
    {
      id: 'gluteus',
      latin: 'M. gluteus maximus',
      name: t('Голям седалищен мускул', 'Gluteus maximus'),
      desc: t('Най-големият мускул в човешкото тяло.', 'The largest muscle in the human body.'),
      functions: L(['Изправя тазобедрената става', 'Extends the hip'], ['Изкачване, ставане, бягане', 'Climbing, standing up, running']),
      fact: t('Силно развитият седалищен мускул е свързан с изправеното ходене при човека.', 'A powerful gluteus maximus is linked to upright walking in humans.')
    },
    {
      id: 'quadriceps',
      latin: 'M. quadriceps femoris',
      name: t('Четириглав бедрен мускул', 'Quadriceps'),
      desc: t(
        'Четири глави на предната страна на бедрото, които се събират в сухожилие към коленното капаче.',
        'Four heads on the front of the thigh joining into a tendon attached to the kneecap.'
      ),
      functions: L(['Изправя крака в коляното', 'Straightens the knee'], ['Скачане, ритане, изкачване', 'Jumping, kicking, climbing']),
      fact: t('Рефлексът при удар с чукче под коляното е разтягане на сухожилието на този мускул.', 'The knee-jerk reflex is triggered by stretching this muscle’s tendon.')
    },
    {
      id: 'hamstrings',
      latin: 'Mm. ischiocrurales',
      name: t('Задни бедрени мускули', 'Hamstrings'),
      desc: t('Три мускула на задната страна на бедрото.', 'Three muscles on the back of the thigh.'),
      functions: L(['Сгъват крака в коляното', 'Bend the knee'], ['Изправят тазобедрената става', 'Extend the hip']),
      fact: t('Разтежението им е една от най-честите спортни травми при спринтьорите.', 'Hamstring strains are among the most common injuries in sprinters.')
    },
    {
      id: 'calf',
      latin: 'M. gastrocnemius',
      name: t('Мускули на прасеца', 'Calf muscles'),
      desc: t(
        'Двуглавият и камбаловидният мускул се свързват чрез Ахилесовото сухожилие с петната кост.',
        'The gastrocnemius and soleus join the heel bone through the Achilles tendon.'
      ),
      functions: L(['Повдигат петата – ходене на пръсти', 'Lift the heel – standing on tiptoe'], ['Оттласкване при ходене', 'Push-off when walking']),
      fact: t(
        'Прасецът е наричан „второто сърце“, защото при съкращение изпомпва венозната кръв нагоре.',
        'The calf is called the “second heart” because contracting it pumps venous blood upward.'
      )
    }
  ],
  shared: ['diaphragm'],
  diseases: [
    {
      id: 'muscle_strain',
      name: t('Мускулно разтежение', 'Muscle strain'),
      parts: ['hamstrings', 'calf', 'quadriceps'],
      desc: t('Пренапрягане или частично скъсване на мускулни влакна.', 'Overstretching or partial tearing of muscle fibres.'),
      symptoms: L(['Внезапна болка', 'Sudden pain'], ['Оток и синина', 'Swelling and bruising'], ['Слабост в мускула', 'Muscle weakness']),
      causes: t('Липса на загрявка, умора, рязко движение, претоварване.', 'No warm-up, fatigue, sudden movement, overload.'),
      prevention: t('Загрявка и разтягане, постепенно увеличаване на натоварването.', 'Warm-up and stretching, gradually increasing load.'),
      treatment: t('Почивка, лед, компресия, повдигане на крайника, после рехабилитация.', 'Rest, ice, compression, elevation, then rehabilitation.')
    },
    {
      id: 'muscular_dystrophy',
      name: t('Мускулна дистрофия', 'Muscular dystrophy'),
      parts: ['quadriceps', 'gluteus', 'calf', 'deltoid'],
      desc: t(
        'Група наследствени заболявания, при които мускулните влакна постепенно отслабват и се разрушават. Най-известна е дистрофията на Дюшен.',
        'A group of inherited diseases in which muscle fibres progressively weaken and break down. Duchenne dystrophy is the best known.'
      ),
      symptoms: L(['Чести падания', 'Frequent falls'], ['Трудно ставане и изкачване', 'Difficulty rising and climbing'], ['Уголемени прасци', 'Enlarged calves']),
      causes: t('Генетични мутации, напр. в гена за белтъка дистрофин.', 'Genetic mutations, e.g. in the gene for the protein dystrophin.'),
      prevention: t('Генетично консултиране при фамилна обремененост.', 'Genetic counselling when there is a family history.'),
      treatment: t(
        'Няма пълно излекуване; физиотерапия, кортикостероиди, поддържащи и нови генни терапии.',
        'No cure yet; physiotherapy, corticosteroids, supportive care and emerging gene therapies.'
      )
    },
    {
      id: 'myasthenia',
      name: t('Миастения гравис', 'Myasthenia gravis'),
      parts: ['sternocleidomastoid', 'deltoid', 'biceps'],
      desc: t(
        'Автоимунно заболяване, при което антитела блокират предаването на сигнала от нерва към мускула.',
        'An autoimmune disease in which antibodies block signal transmission from nerve to muscle.'
      ),
      symptoms: L(['Мускулна слабост, която се засилва при натоварване', 'Weakness that worsens with use'], ['Отпуснати клепачи, двойно виждане', 'Drooping eyelids, double vision'], ['Затруднено преглъщане', 'Difficulty swallowing']),
      causes: t('Автоимунна реакция срещу ацетилхолиновите рецептори; понякога свързана с тимуса.', 'Autoimmune attack on acetylcholine receptors, sometimes linked to the thymus.'),
      prevention: t('Няма специфична профилактика.', 'There is no specific prevention.'),
      treatment: t('Лекарства, подобряващи нервно-мускулното предаване, имуносупресори, понякога отстраняване на тимуса.', 'Medicines that improve nerve-muscle transmission, immunosuppressants, sometimes thymus removal.')
    }
  ]
}
