import { t, L } from '../helpers'

export default {
  id: 'sensory',
  color: '#ff7ad9',
  icon: 'sym_r_eye_tracking',
  name: t('Сетивни органи', 'Sense organs'),
  tagline: t('Прозорците към света', 'Windows to the world'),
  overview: t(
    'Сетивните органи съдържат рецептори, които превръщат светлина, звук, химични вещества, допир и движение в нервни импулси. Зрение, слух, равновесие, обоняние, вкус и осезание – всички те изпращат информация към специализирани области на мозъчната кора. Мозъкът сглобява тези сигнали в нашето усещане за света.',
    'Sense organs contain receptors that turn light, sound, chemicals, touch and motion into nerve impulses. Vision, hearing, balance, smell, taste and touch all send information to specialised areas of the cerebral cortex. The brain assembles these signals into our experience of the world.'
  ),
  stats: [
    { value: t('~126 млн.', '~126 million'), label: t('фоторецептора в окото', 'photoreceptors per eye') },
    { value: t('20–20 000 Hz', '20–20,000 Hz'), label: t('чуваем диапазон', 'hearing range') },
    { value: '~10 000', label: t('вкусови луковици', 'taste buds') }
  ],
  process: {
    title: t('Как виждаме', 'How we see'),
    steps: [
      {
        title: t('Пречупване', 'Focusing'),
        text: t('Роговицата и лещата пречупват светлината и образуват обърнат образ върху ретината.', 'The cornea and lens bend light to form an upside-down image on the retina.'),
        parts: ['eyes']
      },
      {
        title: t('Рецептори', 'Receptors'),
        text: t('Пръчиците реагират на слаба светлина, а колбичките – на цветове.', 'Rods respond to dim light and cones to colour.'),
        parts: ['eyes']
      },
      {
        title: t('Зрителен нерв', 'Optic nerve'),
        text: t('Сигналите пътуват по зрителния нерв към тилния дял на мозъка.', 'Signals travel along the optic nerve to the occipital lobe.'),
        parts: ['eyes', 'cerebrum']
      },
      {
        title: t('Слух и равновесие', 'Hearing and balance'),
        text: t(
          'Звукът раздвижва тъпанчето и костиците, а в охлюва космести клетки превръщат вибрацията в импулси. Полукръжните канали следят движението на главата.',
          'Sound moves the eardrum and ossicles; in the cochlea hair cells turn vibration into impulses. The semicircular canals track head movement.'
        ),
        parts: ['ears', 'cerebellum']
      },
      {
        title: t('Вкус и мирис', 'Taste and smell'),
        text: t('Вкусът и обонянието работят заедно – затова при хрема храната изглежда безвкусна.', 'Taste and smell work together – which is why food seems bland when you have a cold.'),
        parts: ['tongue', 'nose_olfactory']
      }
    ]
  },
  parts: [
    {
      id: 'eyes',
      latin: 'Oculi',
      name: t('Очи', 'Eyes'),
      desc: t(
        'Сферичен орган с диаметър около 2,4 см. Светлината преминава през роговицата, зеницата и лещата до ретината, където са фоторецепторите.',
        'A sphere about 2.4 cm across. Light passes through the cornea, pupil and lens to the retina, which holds the photoreceptors.'
      ),
      functions: L(['Зрение и възприемане на цветове', 'Vision and colour perception'], ['Акомодация – фокусиране на близо и далеч', 'Accommodation – focusing near and far']),
      fact: t('Сляпото петно е мястото, където излиза зрителният нерв – там няма рецептори.', 'The blind spot is where the optic nerve leaves – it has no receptors.')
    },
    {
      id: 'ears',
      latin: 'Auris',
      name: t('Уши', 'Ears'),
      desc: t(
        'Състоят се от външно ухо, средно ухо (тъпанче и три костици: чукче, наковалня, стреме) и вътрешно ухо (охлюв и вестибуларен апарат).',
        'Made up of the outer ear, the middle ear (eardrum and three ossicles: hammer, anvil, stirrup) and the inner ear (cochlea and vestibular apparatus).'
      ),
      functions: L(['Слух', 'Hearing'], ['Равновесие и ориентация в пространството', 'Balance and spatial orientation']),
      fact: t('Стремето е най-малката кост в тялото – около 3 мм.', 'The stirrup is the smallest bone in the body – about 3 mm.')
    },
    {
      id: 'nose_olfactory',
      latin: 'Regio olfactoria',
      name: t('Обоняние (нос)', 'Smell (nose)'),
      desc: t('Обонятелният епител в горната част на носната кухина съдържа милиони рецептори.', 'The olfactory epithelium at the top of the nasal cavity holds millions of receptors.'),
      functions: L(['Разпознаване на миризми', 'Detecting smells'], ['Предупреждение за опасност (дим, развалена храна)', 'Warning of danger (smoke, spoiled food)']),
      fact: t('Обонянието е единственото сетиво, което стига до кората, без да минава през таламуса.', 'Smell is the only sense that reaches the cortex without passing through the thalamus.')
    },
    {
      id: 'tongue',
      systems: ['sensory', 'digestive'],
      latin: 'Lingua',
      name: t('Език', 'Tongue'),
      desc: t('Мускулест орган, покрит с папили, в които са вкусовите луковици.', 'A muscular organ covered with papillae that hold the taste buds.'),
      functions: L(['Вкус: сладко, солено, кисело, горчиво, умами', 'Taste: sweet, salty, sour, bitter, umami'], ['Придвижва храната при дъвчене и гълтане', 'Moves food when chewing and swallowing'], ['Артикулация на речта', 'Articulates speech']),
      fact: t('„Картата на вкусовете“ е мит – всички вкусове се усещат по целия език.', 'The “tongue map” is a myth – all tastes are sensed across the whole tongue.')
    }
  ],
  shared: ['skin'],
  diseases: [
    {
      id: 'myopia',
      name: t('Късогледство (миопия)', 'Myopia'),
      parts: ['eyes'],
      desc: t('Образът се фокусира пред ретината, затова далечните предмети изглеждат размазани.', 'The image focuses in front of the retina, so distant objects look blurry.'),
      symptoms: L(['Размазано виждане надалеч', 'Blurred distance vision'], ['Присвиване на очите', 'Squinting'], ['Главоболие', 'Headaches']),
      causes: t('Удължена очна ябълка, наследственост, много работа отблизо, малко време навън.', 'An elongated eyeball, heredity, lots of close work, little time outdoors.'),
      prevention: t('Поне 2 часа на открито дневно за децата, почивки от екрана (правило 20-20-20).', 'At least 2 hours outdoors daily for children, screen breaks (20-20-20 rule).'),
      treatment: t('Очила, контактни лещи, лазерна корекция.', 'Glasses, contact lenses, laser correction.')
    },
    {
      id: 'cataract',
      name: t('Катаракта (перде)', 'Cataract'),
      parts: ['eyes'],
      desc: t('Помътняване на лещата на окото, най-често свързано с възрастта.', 'Clouding of the eye’s lens, usually age-related.'),
      symptoms: L(['Мътно, замъглено зрение', 'Cloudy, hazy vision'], ['Заслепяване от фарове', 'Glare from headlights'], ['Избледнели цветове', 'Faded colours']),
      causes: t('Възраст, UV лъчи, диабет, тютюн, кортикостероиди.', 'Age, UV light, diabetes, smoking, corticosteroids.'),
      prevention: t('Слънчеви очила с UV филтър, без тютюн, контрол на диабета.', 'UV-blocking sunglasses, no smoking, diabetes control.'),
      treatment: t('Операция с поставяне на изкуствена леща – една от най-успешните операции.', 'Surgery with an artificial lens – one of the most successful operations.')
    },
    {
      id: 'glaucoma',
      name: t('Глаукома', 'Glaucoma'),
      parts: ['eyes'],
      desc: t('Увреждане на зрителния нерв, често при повишено вътреочно налягане.', 'Damage to the optic nerve, often from raised eye pressure.'),
      symptoms: L(['Бавно стесняване на зрителното поле', 'Slow narrowing of the visual field'], ['Често безсимптомна до късен стадий', 'Often silent until late']),
      causes: t('Възраст, наследственост, високо вътреочно налягане.', 'Age, heredity, high eye pressure.'),
      prevention: t('Редовно измерване на очното налягане след 40-годишна възраст.', 'Regular eye pressure checks after age 40.'),
      treatment: t('Капки, лазер или операция – загубеното зрение не се възстановява.', 'Drops, laser or surgery – lost vision cannot be restored.')
    },
    {
      id: 'hearing_loss',
      name: t('Загуба на слуха', 'Hearing loss'),
      parts: ['ears'],
      desc: t('Намалена способност за чуване, проводна или сензоневрална.', 'Reduced ability to hear, conductive or sensorineural.'),
      symptoms: L(['Трудно разбиране на говор', 'Difficulty following speech'], ['Шум в ушите', 'Ringing in the ears'], ['Усилване на звука на телевизора', 'Turning up the TV']),
      causes: t('Шум (слушалки, концерти), възраст, инфекции, ушна кал.', 'Noise (headphones, concerts), age, infections, earwax.'),
      prevention: t('Правило 60/60: до 60% сила и до 60 минути със слушалки; тапи при силен шум.', 'The 60/60 rule: up to 60% volume for up to 60 minutes with headphones; earplugs in loud places.'),
      treatment: t('Слухови апарати, кохлеарни импланти, лечение на причината.', 'Hearing aids, cochlear implants, treating the cause.')
    },
    {
      id: 'otitis',
      name: t('Отит (възпаление на средното ухо)', 'Otitis media (middle ear infection)'),
      parts: ['ears'],
      desc: t('Възпаление зад тъпанчето, често след хрема. Особено често при малки деца, защото евстахиевата им тръба е къса.', 'Inflammation behind the eardrum, often after a cold. Especially common in young children because their Eustachian tube is short.'),
      symptoms: L(['Болка в ухото', 'Earache'], ['Температура', 'Fever'], ['Намален слух', 'Reduced hearing'], ['Изтичане от ухото при пробиване на тъпанчето', 'Discharge if the eardrum perforates']),
      causes: t('Вируси и бактерии от носа и гърлото, които достигат средното ухо.', 'Viruses and bacteria from the nose and throat reaching the middle ear.'),
      prevention: t('Ваксини, без тютюнев дим около децата, лечение на хремата.', 'Vaccinations, no tobacco smoke around children, treating colds.'),
      treatment: t('Обезболяващи; антибиотик, ако лекарят прецени.', 'Pain relief; antibiotics if the doctor decides they are needed.')
    }
  ]
}
