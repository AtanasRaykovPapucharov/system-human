import { t, L } from '../helpers'

export default {
  id: 'lymphatic',
  color: '#86e07b',
  icon: 'sym_r_immunology',
  name: t('Лимфна и имунна система', 'Lymphatic & immune system'),
  tagline: t('Отбраната на организма', 'The body’s defence force'),
  overview: t(
    'Лимфната система е мрежа от съдове и органи, която връща тъканната течност (лимфа) в кръвта, пренася мазнините от червата и – най-важното – участва в имунната защита. Лимфоцитите узряват в костния мозък и тимуса, а в лимфните възли и далака се срещат с микробите. Имунитетът бива вроден (бърз, неспецифичен) и придобит (специфичен, с памет – на него се основават ваксините).',
    'The lymphatic system is a network of vessels and organs that returns tissue fluid (lymph) to the blood, carries fats from the gut and, above all, takes part in immune defence. Lymphocytes mature in the bone marrow and thymus and meet microbes in the lymph nodes and spleen. Immunity can be innate (fast, non-specific) or adaptive (specific, with memory – the basis of vaccines).'
  ),
  stats: [
    { value: '500–700', label: t('лимфни възела', 'lymph nodes') },
    { value: t('~2 трлн.', '~2 trillion'), label: t('лимфоцита', 'lymphocytes') },
    { value: t('~3 л', '~3 L'), label: t('лимфа на ден се връща в кръвта', 'lymph returned to blood daily') }
  ],
  process: {
    title: t('Имунният отговор срещу инфекция', 'The immune response to infection'),
    steps: [
      {
        title: t('Първа бариера', 'First barrier'),
        text: t(
          'Кожата, лигавиците и сливиците спират повечето микроби още на входа.',
          'Skin, mucous membranes and the tonsils stop most microbes at the door.'
        ),
        parts: ['tonsils', 'skin']
      },
      {
        title: t('Вроден имунитет', 'Innate immunity'),
        text: t(
          'Фагоцитите поглъщат нашествениците и предизвикват възпаление – зачервяване, оток, температура.',
          'Phagocytes engulf invaders and trigger inflammation – redness, swelling, fever.'
        ),
        parts: ['lymph_vessels']
      },
      {
        title: t('Лимфни възли', 'Lymph nodes'),
        text: t(
          'Лимфата отнася антигените до възлите, където те се представят на Т- и В-лимфоцитите. Затова възлите се подуват при инфекция.',
          'Lymph carries antigens to the nodes, where they are shown to T and B lymphocytes. That is why nodes swell during infection.'
        ),
        parts: ['lymph_nodes', 'lymph_vessels']
      },
      {
        title: t('Специфичен отговор', 'Specific response'),
        text: t(
          'В-лимфоцитите произвеждат антитела, а Т-убийците унищожават заразените клетки. Т-клетките са „обучени“ в тимуса.',
          'B cells produce antibodies and killer T cells destroy infected cells. T cells are “trained” in the thymus.'
        ),
        parts: ['thymus', 'lymph_nodes', 'spleen']
      },
      {
        title: t('Имунна памет', 'Immune memory'),
        text: t(
          'Остават клетки-памет, които при повторна среща реагират бързо. Ваксините създават такава памет без болест.',
          'Memory cells remain and react fast at the next encounter. Vaccines create this memory without the disease.'
        ),
        parts: ['spleen', 'lymph_nodes']
      }
    ]
  },
  parts: [
    {
      id: 'lymph_nodes',
      latin: 'Nodi lymphatici',
      name: t('Лимфни възли', 'Lymph nodes'),
      desc: t(
        'Малки бобовидни образувания, групирани в шията, подмишниците, слабините и корема.',
        'Small bean-shaped structures clustered in the neck, armpits, groin and abdomen.'
      ),
      functions: L(['Филтрират лимфата', 'Filter lymph'], ['Място за активиране на лимфоцитите', 'Site where lymphocytes are activated']),
      fact: t('Подутите възли на шията при настинка са знак, че имунитетът работи.', 'Swollen neck glands during a cold show the immune system at work.')
    },
    {
      id: 'lymph_vessels',
      latin: 'Vasa lymphatica',
      name: t('Лимфни съдове и гръден канал', 'Lymph vessels & thoracic duct'),
      desc: t(
        'Мрежа от тънки съдове с клапи. Най-големият, гръдният канал, се влива в лявата подключична вена.',
        'A network of thin vessels with valves. The largest, the thoracic duct, drains into the left subclavian vein.'
      ),
      functions: L(['Връщат тъканната течност в кръвта', 'Return tissue fluid to the blood'], ['Пренасят мазнините от червата', 'Carry fats from the gut']),
      fact: t('Лимфната система няма собствена помпа – лимфата се движи от мускулните съкращения.', 'The lymphatic system has no pump – muscle contractions move the lymph.')
    },
    {
      id: 'spleen',
      latin: 'Lien',
      name: t('Далак', 'Spleen'),
      desc: t('Орган с размер на юмрук в горната лява част на корема, зад стомаха.', 'A fist-sized organ in the upper left abdomen, behind the stomach.'),
      functions: L(['Разгражда старите еритроцити', 'Breaks down old red blood cells'], ['Филтрира кръвта от микроби', 'Filters microbes from the blood'], ['Резервоар на тромбоцити', 'Stores platelets']),
      fact: t('Може да се живее без далак, но рискът от някои инфекции се повишава.', 'You can live without a spleen, but the risk of some infections rises.')
    },
    {
      id: 'thymus',
      systems: ['lymphatic', 'endocrine'],
      latin: 'Thymus',
      name: t('Тимус (гръдна жлеза)', 'Thymus'),
      desc: t(
        'Разположен зад гръдната кост. Най-голям е в детството, а след пубертета постепенно се замества от мастна тъкан.',
        'Located behind the sternum. It is largest in childhood and is gradually replaced by fat after puberty.'
      ),
      functions: L(['Обучава Т-лимфоцитите', 'Trains T lymphocytes'], ['Отделя хормона тимозин', 'Secretes the hormone thymosin']),
      fact: t('Буквата „Т“ в Т-лимфоцитите идва от тимус.', 'The “T” in T cells stands for thymus.')
    },
    {
      id: 'tonsils',
      latin: 'Tonsillae',
      name: t('Сливици', 'Tonsils'),
      desc: t('Струпвания от лимфна тъкан в гърлото, образуващи „пръстен“ около входа на дихателните и храносмилателните пътища.', 'Clusters of lymphoid tissue in the throat forming a ring around the entrance to the airways and gut.'),
      functions: L(['Първа линия на имунната защита', 'First line of immune defence']),
      fact: t('Ангината е възпаление на небните сливици.', 'Tonsillitis is inflammation of the palatine tonsils.')
    }
  ],
  diseases: [
    {
      id: 'allergy',
      name: t('Алергия', 'Allergy'),
      parts: ['lymph_nodes', 'nasal_cavity', 'skin'],
      desc: t('Прекомерна реакция на имунната система към безвредни вещества – полени, прах, храни.', 'An exaggerated immune reaction to harmless substances – pollen, dust, foods.'),
      symptoms: L(['Кихане, хрема, сълзене', 'Sneezing, runny nose, watery eyes'], ['Сърбеж и обрив', 'Itching and rash'], ['Анафилаксия – спешно състояние', 'Anaphylaxis – an emergency']),
      causes: t('Наследствена предразположеност и излагане на алергени.', 'Inherited tendency and allergen exposure.'),
      prevention: t('Избягване на известните алергени.', 'Avoiding known allergens.'),
      treatment: t('Антихистамини, имунотерапия; при анафилаксия – адреналин и 112.', 'Antihistamines, immunotherapy; for anaphylaxis – adrenaline and call 112.')
    },
    {
      id: 'lymphoma',
      name: t('Лимфом', 'Lymphoma'),
      parts: ['lymph_nodes', 'spleen'],
      desc: t('Злокачествено заболяване на лимфоцитите – Ходжкинов и неходжкинов лимфом.', 'A cancer of lymphocytes – Hodgkin and non-Hodgkin lymphoma.'),
      symptoms: L(['Безболезнено увеличени възли', 'Painless swollen nodes'], ['Нощно изпотяване', 'Night sweats'], ['Отслабване, температура', 'Weight loss, fever']),
      causes: t('Не е напълно изяснено; рискови фактори са имунни нарушения и някои вируси.', 'Not fully understood; risk factors include immune disorders and some viruses.'),
      prevention: t('Няма специфична профилактика.', 'There is no specific prevention.'),
      treatment: t('Химио-, лъче- и имунотерапия; много форми са лечими.', 'Chemotherapy, radiotherapy and immunotherapy; many forms are curable.')
    },
    {
      id: 'tonsillitis',
      name: t('Тонзилит (ангина)', 'Tonsillitis'),
      parts: ['tonsils', 'lymph_nodes'],
      desc: t('Възпаление на сливиците, вирусно или бактериално (стрептококово).', 'Inflammation of the tonsils, viral or bacterial (strep).'),
      symptoms: L(['Болки в гърлото и при преглъщане', 'Sore throat and painful swallowing'], ['Температура', 'Fever'], ['Подути шийни възли', 'Swollen neck nodes']),
      causes: t('Вируси или стрептококи, предавани по въздушно-капков път.', 'Viruses or streptococci spread by droplets.'),
      prevention: t('Миене на ръцете, без общи прибори.', 'Hand washing, not sharing utensils.'),
      treatment: t('При бактериална – антибиотик; течности, почивка.', 'Antibiotics if bacterial; fluids and rest.')
    },
    {
      id: 'hiv',
      name: t('ХИВ/СПИН', 'HIV/AIDS'),
      parts: ['lymph_nodes', 'thymus'],
      desc: t('Вирусът HIV унищожава CD4 Т-лимфоцитите и отслабва имунитета; без лечение води до СПИН.', 'HIV destroys CD4 T cells and weakens immunity; untreated it leads to AIDS.'),
      symptoms: L(['Грипоподобно начало', 'Flu-like onset'], ['Години без симптоми', 'Years without symptoms'], ['Опортюнистични инфекции', 'Opportunistic infections']),
      causes: t('Пренос чрез кръв, незащитен полов контакт, от майка на дете.', 'Spread through blood, unprotected sex, mother to child.'),
      prevention: t('Презервативи, стерилни игли, тестване, PrEP.', 'Condoms, sterile needles, testing, PrEP.'),
      treatment: t('Антиретровирусната терапия позволява нормална продължителност на живота.', 'Antiretroviral therapy allows a normal life expectancy.')
    },
    {
      id: 'mononucleosis',
      name: t('Инфекциозна мононуклеоза', 'Infectious mononucleosis'),
      parts: ['lymph_nodes', 'spleen', 'tonsils'],
      desc: t('Вирусна инфекция (вирус на Епщайн–Бар), честа при тийнейджъри. Наричат я „болестта на целувката“.', 'A viral infection (Epstein–Barr virus) common in teenagers, nicknamed the “kissing disease”.'),
      symptoms: L(['Температура и силна умора', 'Fever and severe tiredness'], ['Болно гърло с налепи по сливиците', 'Sore throat with coated tonsils'], ['Подути шийни възли', 'Swollen neck nodes'], ['Уголемен далак', 'Enlarged spleen']),
      causes: t('Вирусът на Епщайн–Бар, предаван чрез слюнка.', 'The Epstein–Barr virus, spread through saliva.'),
      prevention: t('Без общи чаши, прибори и целувки с болен човек.', 'Do not share cups or cutlery with, or kiss, someone who is ill.'),
      treatment: t('Почивка, течности, средства срещу температурата. Без контактни спортове около месец – далакът може да се разкъса.', 'Rest, fluids, fever relief. No contact sports for about a month – the spleen can rupture.')
    }
  ]
}
