import { t, L } from '../helpers'

export default {
  id: 'skeletal',
  color: '#eadfc8',
  icon: 'sym_r_skeleton',
  name: t('Скелетна система', 'Skeletal system'),
  tagline: t('Опората, бронята и фабриката за кръв', 'Support, armour and a blood factory'),
  overview: t(
    'Скелетът на възрастния човек се състои от около 206 кости, свързани чрез стави, връзки и хрущяли. Той дава форма и опора на тялото, пази вътрешните органи, служи като лостове за мускулите, съхранява калций и фосфор, а в червения костен мозък се образуват кръвните клетки.',
    'The adult skeleton has about 206 bones joined by joints, ligaments and cartilage. It shapes and supports the body, protects internal organs, acts as levers for the muscles, stores calcium and phosphorus, and its red bone marrow produces blood cells.'
  ),
  stats: [
    { value: '206', label: t('кости при възрастен', 'bones in an adult') },
    { value: '~300', label: t('кости при новородено', 'bones at birth') },
    { value: '15%', label: t('от телесното тегло', 'of body weight') }
  ],
  process: {
    title: t('Как костта расте и се обновява', 'How bone grows and renews itself'),
    steps: [
      {
        title: t('Опора', 'Support'),
        text: t(
          'Гръбначният стълб носи тежестта на главата и торса и я предава към таза и краката.',
          'The spine carries the weight of the head and trunk and passes it down to the pelvis and legs.'
        ),
        parts: ['spine', 'pelvis', 'leg_bones']
      },
      {
        title: t('Защита', 'Protection'),
        text: t(
          'Черепът обвива мозъка, а гръдният кош – сърцето и белите дробове.',
          'The skull encloses the brain, and the rib cage shields the heart and lungs.'
        ),
        parts: ['skull', 'ribcage']
      },
      {
        title: t('Движение', 'Movement'),
        text: t(
          'Мускулите се закрепват за костите чрез сухожилия. Ставите позволяват костите да се движат като лостове.',
          'Muscles attach to bones through tendons. Joints let the bones work as levers.'
        ),
        parts: ['arm_bones', 'shoulder_girdle', 'leg_bones']
      },
      {
        title: t('Кръвотворене', 'Making blood'),
        text: t(
          'В червения костен мозък на плоските кости и краищата на дългите кости всяка секунда се образуват милиони кръвни клетки.',
          'Red marrow in flat bones and the ends of long bones produces millions of blood cells every second.'
        ),
        parts: ['pelvis', 'ribcage', 'leg_bones']
      },
      {
        title: t('Ремоделиране', 'Remodelling'),
        text: t(
          'Остеокластите разграждат стара костна тъкан, а остеобластите изграждат нова. Така скелетът се обновява изцяло за около 10 години.',
          'Osteoclasts break down old bone and osteoblasts build new bone, so the skeleton renews itself roughly every 10 years.'
        ),
        parts: ['arm_bones', 'leg_bones', 'spine']
      }
    ]
  },
  parts: [
    {
      id: 'skull',
      latin: 'Cranium',
      name: t('Череп', 'Skull'),
      desc: t(
        'Черепът е изграден от 22 кости: 8 на мозъчния череп и 14 на лицевия. Освен долната челюст, всички са свързани с неподвижни шевове.',
        'The skull is made of 22 bones: 8 cranial and 14 facial. Apart from the lower jaw, they are joined by immovable sutures.'
      ),
      functions: L(
        ['Пази главния мозък и сетивните органи', 'Protects the brain and sense organs'],
        ['Оформя лицето и носи зъбите', 'Shapes the face and holds the teeth'],
        ['Долната челюст позволява дъвчене и говор', 'The lower jaw enables chewing and speech']
      ),
      fact: t(
        'При новородените между костите има меки „фонтанели“, които се затварят до около 2-годишна възраст.',
        'Newborns have soft “fontanelles” between skull bones that close by about age two.'
      )
    },
    {
      id: 'spine',
      latin: 'Columna vertebralis',
      name: t('Гръбначен стълб', 'Spine'),
      desc: t(
        'Състои се от 33–34 прешлена: 7 шийни, 12 гръдни, 5 поясни, кръстцова и опашна кост. Между прешлените има междупрешленни дискове, които поемат натоварването.',
        'It has 33–34 vertebrae: 7 cervical, 12 thoracic, 5 lumbar, plus the sacrum and coccyx. Intervertebral discs between them absorb load.'
      ),
      functions: L(
        ['Главна опора на тялото', 'Main support of the body'],
        ['Пази гръбначния мозък в гръбначния канал', 'Protects the spinal cord in the vertebral canal'],
        ['S-образните извивки омекотяват ударите при ходене', 'Its S-shaped curves cushion shocks when walking']
      ),
      fact: t(
        'Жирафът и човекът имат еднакъв брой шийни прешлени – по седем.',
        'Giraffes and humans have the same number of neck vertebrae: seven.'
      )
    },
    {
      id: 'ribcage',
      latin: 'Thorax osseus',
      name: t('Гръден кош', 'Rib cage'),
      desc: t(
        'Образуван от 12 чифта ребра, гръдната кост и гръдните прешлени. Първите 7 чифта са „истински“ ребра, следващите 3 – „неистински“, а последните 2 са свободни.',
        'Formed by 12 pairs of ribs, the sternum and the thoracic vertebrae. The first 7 pairs are “true” ribs, the next 3 “false”, and the last 2 are floating.'
      ),
      functions: L(
        ['Пази сърцето, белите дробове и големите съдове', 'Protects the heart, lungs and great vessels'],
        ['Разширява се при вдишване', 'Expands during inhalation'],
        ['Гръдната кост съдържа червен костен мозък', 'The sternum contains red bone marrow']
      ),
      fact: t(
        'Хрущялите, свързващи ребрата с гръдната кост, правят гръдния кош еластичен.',
        'The cartilage linking ribs to the sternum makes the rib cage springy.'
      )
    },
    {
      id: 'shoulder_girdle',
      latin: 'Cingulum membri superioris',
      name: t('Раменен пояс', 'Shoulder girdle'),
      desc: t(
        'Включва ключиците и лопатките. Свързва ръцете с торса и осигурява огромната подвижност на раменната става.',
        'Made up of the clavicles and scapulae. It connects the arms to the trunk and gives the shoulder its huge range of motion.'
      ),
      functions: L(
        ['Закрепва горните крайници към скелета', 'Anchors the upper limbs to the skeleton'],
        ['Дава опора на много мускули на гърба и гърдите', 'Provides attachment for many back and chest muscles']
      ),
      fact: t(
        'Ключицата е една от най-често счупваните кости, особено при падане върху протегната ръка.',
        'The clavicle is one of the most commonly broken bones, often from falling on an outstretched hand.'
      )
    },
    {
      id: 'arm_bones',
      latin: 'Ossa membri superioris',
      name: t('Кости на ръката', 'Arm bones'),
      desc: t(
        'Раменната кост (humerus) е в мишницата, а в предмишницата са лъчевата и лакътната кост. Лакътната става свързва трите кости.',
        'The humerus is in the upper arm, while the radius and ulna form the forearm. The elbow joins all three.'
      ),
      functions: L(
        ['Лостове за повдигане и бутане', 'Levers for lifting and pushing'],
        ['Въртене на предмишницата (пронация и супинация)', 'Rotating the forearm (pronation and supination)']
      ),
      fact: t(
        '„Смешното коте“ на лакътя всъщност е лакътният нерв, който минава точно до костта.',
        'The “funny bone” in the elbow is actually the ulnar nerve running right next to the bone.'
      )
    },
    {
      id: 'hand_bones',
      latin: 'Ossa manus',
      name: t('Кости на китката и дланта', 'Hand bones'),
      desc: t(
        'Всяка ръка има 27 кости: 8 китковни, 5 дланни и 14 фаланги на пръстите. Тази сложност позволява фини движения.',
        'Each hand has 27 bones: 8 carpals, 5 metacarpals and 14 phalanges. This complexity allows fine movements.'
      ),
      functions: L(
        ['Хващане и фина моторика', 'Gripping and fine motor control'],
        ['Противопоставен палец', 'Opposable thumb']
      ),
      fact: t(
        'Двете ръце заедно съдържат над една четвърт от всички кости в тялото.',
        'Together the hands hold more than a quarter of all the bones in the body.'
      )
    },
    {
      id: 'pelvis',
      latin: 'Pelvis',
      name: t('Таз', 'Pelvis'),
      desc: t(
        'Тазът е образуван от двете тазови кости, кръстцовата и опашната кост. При жените е по-широк и по-нисък, което улеснява раждането.',
        'The pelvis is formed by the two hip bones, the sacrum and the coccyx. In women it is wider and shallower, which helps childbirth.'
      ),
      functions: L(
        ['Предава тежестта на тялото към краката', 'Transfers body weight to the legs'],
        ['Пази пикочния мехур и половите органи', 'Protects the bladder and reproductive organs'],
        ['Тазобедрените стави са сред най-натоварените в тялото', 'The hip joints are among the most loaded in the body']
      ),
      fact: t(
        'Илиачната (хълбочна) кост е честото място за вземане на проба от костен мозък.',
        'The iliac crest is the usual site for taking a bone marrow sample.'
      )
    },
    {
      id: 'leg_bones',
      latin: 'Ossa membri inferioris',
      name: t('Кости на крака', 'Leg bones'),
      desc: t(
        'Бедрената кост е най-дългата и здрава кост в тялото. Под коляното са голямият и малкият пищял, а коленното капаче (патела) пази коленната става.',
        'The femur is the longest and strongest bone. Below the knee are the tibia and fibula, and the kneecap (patella) shields the knee joint.'
      ),
      functions: L(
        ['Носят цялата тежест при стоене и ходене', 'Carry the whole body weight when standing and walking'],
        ['Бедрената кост съдържа много червен костен мозък', 'The femur contains a lot of red marrow']
      ),
      fact: t(
        'Бедрената кост издържа натоварване, многократно по-голямо от теглото на тялото.',
        'The femur can withstand loads many times the body’s weight.'
      )
    },
    {
      id: 'foot_bones',
      latin: 'Ossa pedis',
      name: t('Кости на стъпалото', 'Foot bones'),
      desc: t(
        'Стъпалото има 26 кости, подредени в сводове, които действат като пружина при ходене и бягане.',
        'The foot has 26 bones arranged into arches that act as springs when walking and running.'
      ),
      functions: L(
        ['Поемат и разпределят тежестта', 'Absorb and distribute weight'],
        ['Осигуряват равновесие и оттласкване', 'Provide balance and push-off']
      ),
      fact: t(
        'Петната кост е най-голямата кост на стъпалото.',
        'The heel bone (calcaneus) is the largest bone in the foot.'
      )
    }
  ],
  diseases: [
    {
      id: 'osteoporosis',
      name: t('Остеопороза', 'Osteoporosis'),
      parts: ['spine', 'pelvis', 'leg_bones', 'arm_bones'],
      desc: t(
        'Заболяване, при което костите губят плътност и стават порьозни и чупливи. Често протича безсимптомно до първата фрактура.',
        'A condition in which bones lose density and become porous and brittle. It is often silent until the first fracture.'
      ),
      symptoms: L(
        ['Фрактури при леко падане', 'Fractures after minor falls'],
        ['Намаляване на ръста', 'Loss of height'],
        ['Прегърбване и болки в гърба', 'Stooped posture and back pain']
      ),
      causes: t(
        'Възраст, менопауза (спад на естрогена), недостиг на калций и витамин D, заседнал начин на живот, тютюнопушене, някои лекарства.',
        'Ageing, menopause (falling oestrogen), low calcium and vitamin D, inactivity, smoking and some medicines.'
      ),
      prevention: t(
        'Достатъчно калций и витамин D, упражнения с натоварване (ходене, силови), без тютюн и прекомерен алкохол.',
        'Enough calcium and vitamin D, weight-bearing exercise (walking, strength training), no smoking and limited alcohol.'
      ),
      treatment: t(
        'Лекарства, които забавят разграждането на костта или стимулират изграждането ѝ, добавки, профилактика на паданията.',
        'Medicines that slow bone loss or stimulate bone formation, supplements and fall prevention.'
      )
    },
    {
      id: 'fracture',
      name: t('Фрактура (счупване)', 'Fracture'),
      parts: ['arm_bones', 'leg_bones', 'shoulder_girdle', 'hand_bones'],
      desc: t(
        'Нарушаване на целостта на костта вследствие на травма или отслабена кост. Може да бъде закрита или открита.',
        'A break in the continuity of a bone caused by injury or weakened bone. It can be closed or open.'
      ),
      symptoms: L(
        ['Силна болка и оток', 'Severe pain and swelling'],
        ['Деформация на крайника', 'Deformity of the limb'],
        ['Невъзможност за движение', 'Inability to move it']
      ),
      causes: t('Падания, удари, спортни травми, остеопороза.', 'Falls, impacts, sports injuries, osteoporosis.'),
      prevention: t(
        'Предпазни средства при спорт, здрави кости, безопасна среда в дома.',
        'Protective gear in sport, healthy bones and a safe home environment.'
      ),
      treatment: t(
        'Обездвижване с гипс или шина, при нужда – операция с пирони и плаки. Костта зараства за 6–12 седмици.',
        'Immobilisation with a cast or splint, surgery with pins or plates when needed. Bone heals in 6–12 weeks.'
      )
    },
    {
      id: 'scoliosis',
      name: t('Сколиоза', 'Scoliosis'),
      parts: ['spine', 'ribcage'],
      desc: t(
        'Странично изкривяване на гръбначния стълб, най-често откривано в детска и юношеска възраст.',
        'A sideways curvature of the spine, most often found in childhood and adolescence.'
      ),
      symptoms: L(
        ['Неравни рамене или хълбоци', 'Uneven shoulders or hips'],
        ['Изпъкнала лопатка', 'A prominent shoulder blade'],
        ['Болки в гърба при по-тежки форми', 'Back pain in more severe cases']
      ),
      causes: t(
        'Най-често причината е неизвестна (идиопатична); може да е вродена или следствие от нервно-мускулни заболявания.',
        'Usually the cause is unknown (idiopathic); it can also be congenital or due to neuromuscular disease.'
      ),
      prevention: t(
        'Ранно откриване при профилактични прегледи, правилна стойка и укрепване на мускулите на гърба.',
        'Early detection at check-ups, good posture and strengthening back muscles.'
      ),
      treatment: t(
        'Наблюдение и лечебна гимнастика, корсет при растящи деца, операция при тежки изкривявания.',
        'Monitoring and physiotherapy, bracing in growing children, surgery for severe curves.'
      )
    },
    {
      id: 'osteoarthritis',
      name: t('Остеоартрит', 'Osteoarthritis'),
      parts: ['leg_bones', 'pelvis', 'hand_bones'],
      desc: t(
        'Дегенеративно заболяване на ставите, при което ставният хрущял изтънява и костите започват да се търкат.',
        'A degenerative joint disease in which joint cartilage thins and bones begin to rub together.'
      ),
      symptoms: L(
        ['Болка при движение', 'Pain on movement'],
        ['Сутрешна скованост', 'Morning stiffness'],
        ['Хрущене и ограничена подвижност', 'Grinding and reduced mobility']
      ),
      causes: t(
        'Възраст, наднормено тегло, стари травми, претоварване на ставите, наследственост.',
        'Age, excess weight, old injuries, joint overuse, heredity.'
      ),
      prevention: t(
        'Нормално тегло, умерена редовна физическа активност, укрепване на мускулите около ставите.',
        'Healthy weight, regular moderate exercise, strengthening muscles around the joints.'
      ),
      treatment: t(
        'Физиотерапия, обезболяващи и противовъзпалителни средства, при тежки случаи – смяна на ставата с протеза.',
        'Physiotherapy, pain relief and anti-inflammatories, joint replacement in severe cases.'
      )
    }
  ]
}
