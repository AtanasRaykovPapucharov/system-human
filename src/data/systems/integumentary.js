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
    { value: t('~4–6 седм.', '~4–6 weeks'), label: t('обновяване на епидермиса', 'epidermis turnover') }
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
        parts: ['skin', 'hair']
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
    },
    {
      id: 'hair',
      latin: 'Pili',
      name: t('Коса и косми', 'Hair'),
      desc: t(
        'Космите са нишки от мъртви клетки, изпълнени с белтъка кератин. Растат от космени фоликули в дермата, до които има мастна жлеза и малък мускул, който изправя косъма.',
        'Hairs are strands of dead cells packed with the protein keratin. They grow from hair follicles in the dermis, each with an oil gland and a tiny muscle that makes the hair stand up.'
      ),
      functions: L(
        ['Пази скалпа от слънце и студ', 'Protects the scalp from sun and cold'],
        ['Миглите и веждите пазят очите от прах и пот', 'Eyelashes and eyebrows keep dust and sweat out of the eyes'],
        ['Космите по кожата усилват усещането за допир', 'Body hairs make the sense of touch more sensitive']
      ),
      fact: t(
        'На главата растат около 100 000 косъма, като всеки расте с около 1 см на месец.',
        'About 100,000 hairs grow on the head, each one roughly 1 cm a month.'
      )
    },
    {
      id: 'nails',
      latin: 'Ungues',
      name: t('Нокти', 'Nails'),
      desc: t(
        'Твърди пластинки от кератин на върховете на пръстите. Растат от нокътната матрица под кожичката, а светлият полумесец (лунула) е видимата ѝ част.',
        'Hard plates of keratin on the fingertips and toes. They grow from the nail matrix under the cuticle; the pale half-moon (lunula) is its visible part.'
      ),
      functions: L(
        ['Пазят върховете на пръстите', 'Protect the fingertips'],
        ['Помагат при хващане на малки предмети', 'Help pick up small objects'],
        ['Подобряват чувствителността на върховете на пръстите', 'Improve fingertip sensitivity']
      ),
      fact: t(
        'Ноктите на ръцете растат около 3 мм на месец – почти два пъти по-бързо от тези на краката.',
        'Fingernails grow about 3 mm a month – nearly twice as fast as toenails.'
      )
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
    },
    {
      id: 'alopecia',
      name: t('Алопеция (косопад)', 'Alopecia (hair loss)'),
      parts: ['hair', 'skin'],
      desc: t(
        'Загуба на коса – на петна (алопеция ареата, автоимунна), постепенно изтъняване (андрогенна) или временно след стрес и болест.',
        'Hair loss – in patches (alopecia areata, autoimmune), gradual thinning (androgenetic) or temporarily after stress or illness.'
      ),
      symptoms: L(['Кръгли участъци без коса', 'Round bald patches'], ['Изтъняване на темето или челото', 'Thinning at the crown or hairline'], ['Обилен косопад при миене', 'Heavy shedding when washing']),
      causes: t('Наследственост, хормони, автоимунни процеси, стрес, недостиг на желязо, щитовидни заболявания.', 'Heredity, hormones, autoimmune processes, stress, iron deficiency, thyroid disease.'),
      prevention: t('Балансирано хранене, внимание с тесни прически и агресивни процедури, лечение на причината.', 'Balanced diet, care with tight hairstyles and harsh treatments, treating the cause.'),
      treatment: t('Зависи от вида: локални средства, кортикостероиди, лечение на недостига на желязо или на хормоналния проблем.', 'Depends on the type: topical treatments, corticosteroids, correcting iron deficiency or the hormonal problem.')
    },
    {
      id: 'onychomycosis',
      name: t('Гъбична инфекция на ноктите', 'Fungal nail infection'),
      parts: ['nails'],
      desc: t('Инфекция на нокътната плочка с гъбички, по-често на краката.', 'A fungal infection of the nail plate, more common on the toes.'),
      symptoms: L(['Пожълтяване или побеляване на нокътя', 'Yellow or white discoloration'], ['Удебелен, ронлив нокът', 'Thick, crumbly nail'], ['Отделяне на нокътя от ложето', 'Nail lifting from its bed']),
      causes: t('Влажна среда, обществени басейни и съблекални, тесни обувки, диабет.', 'Damp conditions, public pools and changing rooms, tight shoes, diabetes.'),
      prevention: t('Сухи крака, чехли на обществени места, лични кърпи и ножички.', 'Dry feet, flip-flops in public places, your own towel and nail clippers.'),
      treatment: t('Противогъбични лакове или таблетки по лекарско предписание; лечението продължава месеци.', 'Antifungal lacquers or tablets prescribed by a doctor; treatment takes months.')
    }
  ]
}
