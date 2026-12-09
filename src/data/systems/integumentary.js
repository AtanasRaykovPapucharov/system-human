import { t, L } from '../helpers'

export default {
  id: 'integumentary',
  color: '#f4b89c',
  icon: 'sym_r_dermatology',
  name: t('Покривна система', 'Integumentary system'),
  tagline: t('Кожата – най-големият орган', 'Skin – the largest organ'),
  overview: t(
    'Покривната система включва кожата, косата, ноктите, потните и мастните жлези. Кожата има три слоя: епидермис (външен, непрекъснато обновяващ се), дерма (с кръвоносни съдове, нерви, космени фоликули и жлези) и подкожна мастна тъкан. Тя пази от микроби, ултравиолетова светлина и загуба на вода, регулира температурата и ни позволява да усещаме допир, натиск, топло, студено и болка.',
    'The integumentary system includes skin, hair, nails, and sweat and oil glands. Skin has three layers: the epidermis (outer, constantly renewing), the dermis (with blood vessels, nerves, hair follicles and glands) and the subcutaneous fat. It protects against microbes, ultraviolet light and water loss, regulates temperature and lets us feel touch, pressure, heat, cold and pain.'
  ),
  stats: [
    { value: t('~2 м²', '~2 m²'), label: t('площ при възрастен', 'surface in an adult') },
    { value: t('~4 кг', '~4 kg'), label: t('тегло', 'weight') },
    { value: t('~28 дни', '~28 days'), label: t('обновяване на епидермиса', 'epidermis turnover') }
  ],
  process: {
    title: t('Как кожата пази температурата', 'How skin controls temperature'),
    steps: [
      {
        title: t('Сензори', 'Sensors'),
        text: t('Терморецепторите в кожата съобщават на хипоталамуса, че е горещо.', 'Thermoreceptors in the skin tell the hypothalamus it is hot.'),
        parts: ['skin', 'hypothalamus']
      },
      {
        title: t('Изпотяване', 'Sweating'),
        text: t('Потните жлези отделят пот, чието изпарение охлажда кожата.', 'Sweat glands release sweat, and its evaporation cools the skin.'),
        parts: ['skin']
      },
      {
        title: t('Разширени съдове', 'Wider vessels'),
        text: t('Капилярите в дермата се разширяват и отдават топлина – затова се зачервяваме.', 'Capillaries in the dermis widen and release heat – that is why we flush.'),
        parts: ['skin', 'arteries']
      },
      {
        title: t('При студ', 'In the cold'),
        text: t('Съдовете се свиват, космите се изправят („настръхване“), а мускулите треперят, за да произведат топлина.', 'Vessels narrow, hairs stand up (“goosebumps”) and muscles shiver to make heat.'),
        parts: ['skin']
      }
    ]
  },
  parts: [
    {
      id: 'skin',
      systems: ['integumentary', 'sensory'],
      latin: 'Cutis',
      name: t('Кожа', 'Skin'),
      desc: t(
        'Най-големият орган на тялото. Дебелината ѝ варира от 0,5 мм по клепачите до 4 мм по петите. Меланинът в епидермиса определя цвета ѝ и пази от UV лъчи.',
        'The largest organ of the body. It ranges from 0.5 mm thick on the eyelids to 4 mm on the heels. Melanin in the epidermis gives its colour and protects against UV.'
      ),
      functions: L(
        ['Бариера срещу микроби, вода и UV лъчи', 'Barrier against microbes, water loss and UV'],
        ['Терморегулация чрез пот и кръвоносни съдове', 'Temperature control by sweat and blood vessels'],
        ['Осезание – допир, натиск, болка, температура', 'Touch – contact, pressure, pain, temperature'],
        ['Синтез на витамин D под действие на слънцето', 'Makes vitamin D in sunlight']
      ),
      fact: t('Всяка минута губим около 30 000–40 000 мъртви кожни клетки.', 'We shed about 30,000–40,000 dead skin cells every minute.')
    }
  ],
  diseases: [
    {
      id: 'melanoma',
      name: t('Меланом', 'Melanoma'),
      parts: ['skin'],
      desc: t('Най-опасният рак на кожата, развиващ се от пигментните клетки (меланоцити).', 'The most dangerous skin cancer, arising from pigment cells (melanocytes).'),
      symptoms: L(
        ['Бенка с неправилна форма или ръб', 'A mole with an irregular shape or border'],
        ['Няколко цвята в една бенка', 'Several colours in one mole'],
        ['Бенка, която расте или се променя', 'A mole that grows or changes']
      ),
      causes: t('Ултравиолетова радиация (слънце, солариуми), светла кожа, много бенки, наследственост.', 'Ultraviolet radiation (sun, sunbeds), fair skin, many moles, heredity.'),
      prevention: t('Слънцезащита SPF 30+, сянка в обедните часове, без солариум, самопреглед по правилото ABCDE.', 'SPF 30+ sunscreen, shade at midday, no sunbeds, self-checks using the ABCDE rule.'),
      treatment: t('Хирургично отстраняване; при напреднал стадий – имуно- и таргетна терапия.', 'Surgical removal; immunotherapy and targeted therapy when advanced.')
    },
    {
      id: 'acne',
      name: t('Акне', 'Acne'),
      parts: ['skin'],
      desc: t('Възпаление на космено-мастните фоликули, най-често в пубертета.', 'Inflammation of hair follicles and oil glands, most often in puberty.'),
      symptoms: L(['Черни и бели точки', 'Blackheads and whiteheads'], ['Възпалени пъпки', 'Inflamed spots'], ['Белези при тежки форми', 'Scarring in severe forms']),
      causes: t('Хормони, повишено отделяне на себум, бактерии, наследственост.', 'Hormones, excess sebum, bacteria, heredity.'),
      prevention: t('Нежно почистване, без стискане на пъпките, некомедогенна козметика.', 'Gentle cleansing, no squeezing, non-comedogenic cosmetics.'),
      treatment: t('Локални средства (ретиноиди, бензоил пероксид), антибиотици, изотретиноин.', 'Topical treatments (retinoids, benzoyl peroxide), antibiotics, isotretinoin.')
    },
    {
      id: 'psoriasis',
      name: t('Псориазис', 'Psoriasis'),
      parts: ['skin'],
      desc: t('Хронично автоимунно заболяване, при което кожните клетки се обновяват твърде бързо.', 'A chronic autoimmune disease in which skin cells renew too quickly.'),
      symptoms: L(['Зачервени плаки със сребристи люспи', 'Red plaques with silvery scales'], ['Сърбеж', 'Itching'], ['Промени в ноктите, болки в ставите', 'Nail changes, joint pain']),
      causes: t('Генетична предразположеност; отключва се от стрес, инфекции, травми.', 'Genetic tendency; triggered by stress, infections, injuries.'),
      prevention: t('Не е заразен. Избягване на отключващите фактори.', 'It is not contagious. Avoid triggers.'),
      treatment: t('Кремове, светлолечение, биологични лекарства.', 'Creams, light therapy, biologic medicines.')
    },
    {
      id: 'burns',
      name: t('Изгаряния', 'Burns'),
      parts: ['skin'],
      desc: t('Увреждане на кожата от топлина, химикали, ток или радиация; степен I–IV според дълбочината.', 'Skin damage from heat, chemicals, electricity or radiation; graded I–IV by depth.'),
      symptoms: L(['Зачервяване и болка (I ст.)', 'Redness and pain (1st degree)'], ['Мехури (II ст.)', 'Blisters (2nd degree)'], ['Бяла или овъглена кожа без болка (III ст.)', 'White or charred painless skin (3rd degree)']),
      causes: t('Гореща течност, огън, слънце, химикали, електричество.', 'Hot liquid, fire, sun, chemicals, electricity.'),
      prevention: t('Внимание в кухнята, слънцезащита, безопасно съхранение на химикали.', 'Care in the kitchen, sun protection, safe storage of chemicals.'),
      treatment: t('Охлаждане с хладка течаща вода 20 минути, стерилна превръзка; при големи изгаряния – 112.', 'Cool under lukewarm running water for 20 minutes, cover with a sterile dressing; call 112 for large burns.')
    }
  ]
}
