import { t } from './helpers'

// Peptides – chemistry, natural peptides, peptide drugs (BG/EN).

/** Amino acids: one-letter code → name, property class. */
export const AA = {
  A: ['Ala', t('Аланин', 'Alanine'), 'hydrophobic'],
  R: ['Arg', t('Аргинин', 'Arginine'), 'positive'],
  N: ['Asn', t('Аспарагин', 'Asparagine'), 'polar'],
  D: ['Asp', t('Аспарагинова к-на', 'Aspartic acid'), 'negative'],
  C: ['Cys', t('Цистеин', 'Cysteine'), 'special'],
  Q: ['Gln', t('Глутамин', 'Glutamine'), 'polar'],
  E: ['Glu', t('Глутаминова к-на', 'Glutamic acid'), 'negative'],
  G: ['Gly', t('Глицин', 'Glycine'), 'special'],
  H: ['His', t('Хистидин', 'Histidine'), 'positive'],
  I: ['Ile', t('Изолевцин', 'Isoleucine'), 'hydrophobic'],
  L: ['Leu', t('Левцин', 'Leucine'), 'hydrophobic'],
  K: ['Lys', t('Лизин', 'Lysine'), 'positive'],
  M: ['Met', t('Метионин', 'Methionine'), 'hydrophobic'],
  F: ['Phe', t('Фенилаланин', 'Phenylalanine'), 'hydrophobic'],
  P: ['Pro', t('Пролин', 'Proline'), 'special'],
  S: ['Ser', t('Серин', 'Serine'), 'polar'],
  T: ['Thr', t('Треонин', 'Threonine'), 'polar'],
  W: ['Trp', t('Триптофан', 'Tryptophan'), 'hydrophobic'],
  Y: ['Tyr', t('Тирозин', 'Tyrosine'), 'polar'],
  V: ['Val', t('Валин', 'Valine'), 'hydrophobic']
}

export const AA_CLASSES = {
  hydrophobic: { color: '#ffd166', name: t('Хидрофобни', 'Hydrophobic') },
  polar: { color: '#5ec8ff', name: t('Полярни', 'Polar') },
  positive: { color: '#7c8cff', name: t('Положителни (+)', 'Positive (+)') },
  negative: { color: '#ff6b81', name: t('Отрицателни (−)', 'Negative (−)') },
  special: { color: '#3fd9b8', name: t('Gly, Pro, Cys', 'Gly, Pro, Cys') }
}

/**
 * Peptides for the 3D chain viewer. Sequences are the human forms unless noted.
 * ss: disulfide bonds as [[chain, pos], [chain, pos]] with 1-based positions.
 * fold: 'helix' | 'coil' – a schematic hint, not a solved structure.
 */
export const VIEWER = [
  { id: 'oxytocin', name: t('Окситоцин', 'Oxytocin'), chains: [{ seq: 'CYIQNCPLG', fold: 'coil' }], cterm: 'NH₂', ss: [[[0, 1], [0, 6]]], note: t('9 аминокиселини. Дисулфиден мост 1–6 затваря пръстен от 6 остатъка. Първият синтезиран пептиден хормон (дю Виньо, Нобелова награда 1955).', '9 amino acids; a 1–6 disulfide closes a six-residue ring. The first peptide hormone synthesised (du Vigneaud, Nobel Prize 1955).') },
  { id: 'vasopressin', name: t('Вазопресин (ADH)', 'Vasopressin (ADH)'), chains: [{ seq: 'CYFQNCPRG', fold: 'coil' }], cterm: 'NH₂', ss: [[[0, 1], [0, 6]]], note: t('Различава се от окситоцина само по две аминокиселини (позиции 3 и 8), а действието е съвсем различно – задържане на вода и съдосвиване.', 'Differs from oxytocin at only two positions (3 and 8), yet acts quite differently – water retention and vasoconstriction.') },
  { id: 'trh', name: 'TRH', chains: [{ seq: 'EHP', fold: 'coil' }], nterm: 'pGlu', cterm: 'NH₂', note: t('Трипептид: пироглутамил-хистидил-пролинамид. Двата края са блокирани, което го пази от екзопептидази.', 'A tripeptide: pyroglutamyl-histidyl-prolinamide; both ends are capped, protecting it from exopeptidases.') },
  { id: 'enkephalin', name: t('Мет-енкефалин', 'Met-enkephalin'), chains: [{ seq: 'YGGFM', fold: 'coil' }], note: t('Ендогенен опиоид от 5 аминокиселини. Тирозинът в началото е ключов за свързването с опиоидния рецептор, както при морфина.', 'An endogenous opioid of 5 amino acids; the N-terminal tyrosine is key to opioid receptor binding, as in morphine.') },
  { id: 'angiotensin', name: t('Ангиотензин II', 'Angiotensin II'), chains: [{ seq: 'DRVYIHPF', fold: 'coil' }], note: t('8 аминокиселини. Получава се от ангиотензин I (10 аминокиселини), когато АСЕ отреже последните две.', '8 amino acids, made from angiotensin I (10 amino acids) when ACE removes the last two.') },
  { id: 'bradykinin', name: t('Брадикинин', 'Bradykinin'), chains: [{ seq: 'RPPGFSPFR', fold: 'coil' }], note: t('Разширява съдовете. Разгражда се от АСЕ – затова АСЕ инхибиторите го натрупват и предизвикват кашлица и ангиоедем.', 'Dilates vessels; broken down by ACE – which is why ACE inhibitors let it build up, causing cough and angioedema.') },
  { id: 'substanceP', name: t('Субстанция P', 'Substance P'), chains: [{ seq: 'RPKPQQFFGLM', fold: 'coil' }], cterm: 'NH₂', note: t('Невропептид от 11 аминокиселини, който пренася сигнали за болка и гадене. Апрепитант блокира рецептора му (NK1) при повръщане от химиотерапия.', 'An 11-residue neuropeptide carrying pain and nausea signals; aprepitant blocks its NK1 receptor in chemotherapy-induced vomiting.') },
  { id: 'gnrh', name: 'GnRH', chains: [{ seq: 'EHWSYGLRPG', fold: 'coil' }], nterm: 'pGlu', cterm: 'NH₂', note: t('Декапептид. Агонистите (леупрорелин, гозерелин) заменят Gly6 с D-аминокиселина и стават по-устойчиви.', 'A decapeptide; agonists (leuprorelin, goserelin) replace Gly6 with a D-amino acid and become more stable.') },
  { id: 'somatostatin', name: t('Соматостатин-14', 'Somatostatin-14'), chains: [{ seq: 'AGCKNFFWKTFTSC', fold: 'coil' }], ss: [[[0, 3], [0, 14]]], note: t('Цикличен чрез мост 3–14. Полуживот 1–3 мин. Октреотидът (8 аминокиселини) запазва активния завой Phe-Trp-Lys-Thr и действа часове.', 'Cyclic through a 3–14 bridge, half-life 1–3 min; octreotide (8 amino acids) keeps the active Phe-Trp-Lys-Thr turn and lasts hours.') },
  { id: 'glucagon', name: t('Глюкагон', 'Glucagon'), chains: [{ seq: 'HSQGTFTSDYSKYLDSRRAQDFVQWLMNT', fold: 'helix' }], note: t('29 аминокиселини. При свързване с рецептора голяма част от веригата образува α-спирала.', '29 amino acids; much of the chain forms an α-helix when bound to its receptor.') },
  { id: 'glp1', name: 'GLP-1 (7–36)', chains: [{ seq: 'HAEGTFTSDVSSYLEGQAAKEFIAWLVKGR', fold: 'helix' }], cterm: 'NH₂', note: t('DPP-4 отрязва първите две аминокиселини (His-Ala) за около 2 минути. При семаглутида Ala8 е заменен с Aib, а към Lys26 е прикачена мастна киселина – полуживотът става около 1 седмица.', 'DPP-4 clips the first two residues (His-Ala) within about 2 minutes. In semaglutide Ala8 is replaced by Aib and a fatty acid is attached to Lys26 – the half-life becomes about one week.') },
  { id: 'exenatide', name: t('Ексенатид (ексендин-4)', 'Exenatide (exendin-4)'), chains: [{ seq: 'HGEGTFTSDLSKQMEEEAVRLFIEWLKNGGPSSGAPPPS', fold: 'helix' }], cterm: 'NH₂', note: t('39 аминокиселини от слюнката на гущера Gila monster. Gly2 го прави устойчив на DPP-4. Първият GLP-1 агонист (2005).', '39 amino acids from Gila monster saliva; Gly2 makes it DPP-4 resistant. The first GLP-1 agonist (2005).') },
  { id: 'calcitonin', name: t('Калцитонин', 'Calcitonin'), chains: [{ seq: 'CGNLSTCMLGTYTQDFNKFHTFPQTAIGVGAP', fold: 'helix' }], cterm: 'NH₂', ss: [[[0, 1], [0, 7]]], note: t('32 аминокиселини с пръстен 1–7. Като лекарство дълго се е използвал сьомгов калцитонин – той е по-активен от човешкия.', '32 amino acids with a 1–7 ring; salmon calcitonin, more potent than human, was long used as the drug.') },
  { id: 'll37', name: 'LL-37', chains: [{ seq: 'LLGDFFRKSKEKIGKEFKRIVQRIKDFLRNLVPRTES', fold: 'helix' }], note: t('Единственият човешки кателицидин (37 аминокиселини). Амфипатична спирала с много положителни заряди, която пробива бактериалната мембрана.', 'The only human cathelicidin (37 amino acids): an amphipathic, positively charged helix that punctures bacterial membranes.') },
  { id: 'insulin', name: t('Инсулин', 'Insulin'), chains: [{ seq: 'GIVEQCCTSICSLYQLENYCN', fold: 'coil', label: 'A' }, { seq: 'FVNQHLCGSHLVEALYLVCGERGFFYTPKT', fold: 'helix', label: 'B' }], ss: [[[0, 6], [0, 11]], [[0, 7], [1, 7]], [[0, 20], [1, 19]]], note: t('51 аминокиселини в две вериги (A – 21, B – 30), свързани с два дисулфидни моста. Трети мост има вътре в A-веригата. Синтезира се като проинсулин, от който се изрязва C-пептидът.', '51 amino acids in two chains (A 21, B 30) joined by two disulfides, with a third inside chain A. Made as proinsulin, from which the C-peptide is cut out.') }
]

export const PEPTIDES = {
  sections: [
    {
      id: 'chem',
      name: t('Химия', 'Chemistry'),
      items: [
        { id: 'bond', title: t('Пептидна връзка', 'The peptide bond'), text: t('Амидна връзка между карбоксилната група на една аминокиселина и аминогрупата на следващата. При образуването ѝ се отделя вода (кондензация). Връзката е частично двойна, затова е плоска и не се върти. Веригата има N-край (свободна NH₂) и C-край (свободна COOH). Последователността се записва от N към C.', 'An amide bond between the carboxyl of one amino acid and the amino group of the next, formed with loss of water (condensation). It is partly double, so it is flat and does not rotate. A chain has an N-terminus (free NH₂) and a C-terminus (free COOH); sequences are written N → C.') },
        { id: 'size', title: t('Пептид или белтък?', 'Peptide or protein?'), text: t('Дипептид – 2 аминокиселини, олигопептид – до около 10–20, полипептид – по-дълга верига. Обикновено до около 50 аминокиселини се говори за пептид, а над това – за белтък. Границата е условна: инсулинът (51) често се нарича пептиден хормон.', 'Dipeptide – 2 amino acids, oligopeptide – up to about 10–20, polypeptide – a longer chain. Usually up to about 50 amino acids is called a peptide and beyond that a protein; the line is arbitrary – insulin (51) is often called a peptide hormone.') },
        { id: 'synthesis', title: t('Как се образуват в тялото', 'How the body makes them'), text: t('Повечето пептидни хормони се синтезират на рибозомите като дълъг неактивен прекурсор (препрохормон). Ензими (прохормон конвертази) го нарязват. Така от POMC се получават ACTH, MSH и β-ендорфин, а от проинсулина – инсулин и C-пептид. Някои микробни пептиди (циклоспорин, ванкомицин) се правят без рибозома, от ензимни „конвейери“.', 'Most peptide hormones are made on ribosomes as a long inactive precursor (pre-prohormone) that enzymes (prohormone convertases) cut up: POMC yields ACTH, MSH and β-endorphin; proinsulin yields insulin and C-peptide. Some microbial peptides (ciclosporin, vancomycin) are built without ribosomes, by enzyme “assembly lines”.') },
        { id: 'ptm', title: t('Модификации', 'Modifications'), text: t('Амидиран C-край (окситоцин, GLP-1), пироглутамат в N-края (TRH, GnRH), дисулфидни мостове между цистеини (инсулин), ацилиране (грелинът има октаноил на Ser3 и без него не действа), гликозилиране, фосфорилиране. Модификациите определят активността и устойчивостта.', 'Amidated C-terminus (oxytocin, GLP-1), N-terminal pyroglutamate (TRH, GnRH), disulfide bridges between cysteines (insulin), acylation (ghrelin carries an octanoyl on Ser3 and is inactive without it), glycosylation, phosphorylation. Modifications set activity and stability.') },
        { id: 'small', title: t('Малки пептиди в ежедневието', 'Small peptides in everyday life'), text: t('Глутатионът (γ-Glu-Cys-Gly) е основният вътреклетъчен антиоксидант и обезврежда метаболита на парацетамола. Карнозинът (β-аланил-хистидин) буферира киселината в мускулите. Аспартамът е дипептиден метилов естер (Asp-Phe). При фенилкетонурия се избягва.', 'Glutathione (γ-Glu-Cys-Gly) is the main intracellular antioxidant and detoxifies the paracetamol metabolite. Carnosine (β-alanyl-histidine) buffers acid in muscle. Aspartame is a dipeptide methyl ester (Asp-Phe) – avoided in phenylketonuria.') },
        { id: 'history', title: t('Ключови дати', 'Milestones'), text: t('1902 – секретин, първият хормон. 1921–22 – Бантинг и Бест изолират инсулина, първият пациент е лекуван през 1922 г. 1955 – Сангър завършва последователността на инсулина (Нобел 1958). 1953 – синтез на окситоцин (дю Виньо). 1963 – твърдофазен синтез (Мерифийлд, Нобел 1984). 1982 – рекомбинантен човешки инсулин, първото генно-инженерно лекарство.', '1902 – secretin, the first hormone. 1921–22 – Banting and Best isolate insulin; the first patient is treated in 1922. 1955 – Sanger completes insulin’s sequence (Nobel 1958). 1953 – oxytocin synthesised (du Vigneaud). 1963 – solid-phase synthesis (Merrifield, Nobel 1984). 1982 – recombinant human insulin, the first genetically engineered drug.') }
      ]
    },
    {
      id: 'natural',
      name: t('Пептиди в тялото', 'Peptides in the body'),
      table: true,
      items: [
        { id: 'n-trh', title: 'TRH', len: 3, text: t('Хипоталамус → стимулира TSH', 'Hypothalamus → stimulates TSH') },
        { id: 'n-enk', title: t('Енкефалини', 'Enkephalins'), len: 5, text: t('Ендогенни опиоиди, болка', 'Endogenous opioids, pain') },
        { id: 'n-ang', title: t('Ангиотензин II', 'Angiotensin II'), len: 8, text: t('Свива съдовете, отделя алдостерон', 'Constricts vessels, releases aldosterone') },
        { id: 'n-oxy', title: t('Окситоцин / вазопресин', 'Oxytocin / vasopressin'), len: 9, text: t('Раждане и кърмене / задържане на вода', 'Labour and milk ejection / water retention') },
        { id: 'n-brady', title: t('Брадикинин', 'Bradykinin'), len: 9, text: t('Разширява съдовете, болка, оток', 'Dilates vessels, pain, swelling') },
        { id: 'n-gnrh', title: 'GnRH', len: 10, text: t('Пулсово стимулира LH и FSH', 'Pulsatile drive of LH and FSH') },
        { id: 'n-subp', title: t('Субстанция P', 'Substance P'), len: 11, text: t('Болка, възпаление, гадене', 'Pain, inflammation, nausea') },
        { id: 'n-sst', title: t('Соматостатин', 'Somatostatin'), len: 14, text: t('Потиска GH, инсулин, глюкагон', 'Inhibits GH, insulin, glucagon') },
        { id: 'n-et1', title: t('Ендотелин-1', 'Endothelin-1'), len: 21, text: t('Най-силният съдосвиващ пептид', 'The most potent vasoconstrictor peptide') },
        { id: 'n-secretin', title: t('Секретин', 'Secretin'), len: 27, text: t('Бикарбонат от панкреаса', 'Pancreatic bicarbonate') },
        { id: 'n-ghrelin', title: t('Грелин', 'Ghrelin'), len: 28, text: t('Глад, GH', 'Hunger, GH') },
        { id: 'n-anp', title: 'ANP', len: 28, text: t('От предсърдията, изхвърля натрий', 'From the atria, excretes sodium') },
        { id: 'n-glucagon', title: t('Глюкагон', 'Glucagon'), len: 29, text: t('Повишава глюкозата', 'Raises glucose') },
        { id: 'n-glp1', title: 'GLP-1', len: 30, text: t('Инкретин, засищане', 'Incretin, satiety') },
        { id: 'n-endorphin', title: t('β-ендорфин', 'β-endorphin'), len: 31, text: t('Опиоид от POMC', 'Opioid from POMC') },
        { id: 'n-bnp', title: 'BNP', len: 32, text: t('От камерите, маркер за сърдечна недостатъчност', 'From the ventricles, heart failure marker') },
        { id: 'n-calcitonin', title: t('Калцитонин', 'Calcitonin'), len: 32, text: t('Понижава калция', 'Lowers calcium') },
        { id: 'n-orexin', title: t('Орексин-A', 'Orexin-A'), len: 33, text: t('Будност; липсва при нарколепсия тип 1', 'Wakefulness; lost in type 1 narcolepsy') },
        { id: 'n-npy', title: t('Невропептид Y', 'Neuropeptide Y'), len: 36, text: t('Апетит, стрес', 'Appetite, stress') },
        { id: 'n-amylin', title: t('Амилин', 'Amylin'), len: 37, text: t('Отделя се с инсулина, засища', 'Co-secreted with insulin, satiety') },
        { id: 'n-acth', title: 'ACTH', len: 39, text: t('Стимулира кортизола', 'Drives cortisol') },
        { id: 'n-insulin', title: t('Инсулин', 'Insulin'), len: 51, text: t('Понижава глюкозата (A 21 + B 30)', 'Lowers glucose (A 21 + B 30)') },
        { id: 'n-pth', title: t('Паратхормон', 'Parathyroid hormone'), len: 84, text: t('Повишава калция', 'Raises calcium') }
      ]
    },
    {
      id: 'defence',
      name: t('Антимикробни пептиди', 'Antimicrobial peptides'),
      items: [
        { id: 'amp', title: t('Как действат', 'How they work'), text: t('Обикновено са къси (12–50 аминокиселини), положително заредени и амфипатични. Привличат се от отрицателно заредената бактериална мембрана и я пробиват. Част са от вродения имунитет на всички живи организми.', 'Usually short (12–50 amino acids), positively charged and amphipathic: attracted to the negatively charged bacterial membrane, which they puncture. Part of innate immunity in all living organisms.') },
        { id: 'defensins', title: t('Дефензини и LL-37', 'Defensins and LL-37'), text: t('Дефензините имат три дисулфидни моста и β-листова структура. Има ги в неутрофилите, кожата и червата (клетките на Панет). LL-37 е единственият човешки кателицидин. Ниските му нива в кожата се свързват с чести инфекции, а при розацея е в излишък.', 'Defensins have three disulfide bridges and a β-sheet fold; found in neutrophils, skin and gut (Paneth cells). LL-37 is the only human cathelicidin; low skin levels are linked to frequent infections, and it is in excess in rosacea.') },
        { id: 'antibiotics', title: t('Пептидни антибиотици', 'Peptide antibiotics'), text: t('Ванкомицин (гликопептид) – срещу MRSA и C. difficile. Даптомицин (цикличен липопептид) – Грам-положителни. Полимиксин B и колистин – последна линия срещу мултирезистентни Грам-отрицателни, но увреждат бъбреците. Низин (E234) е консервант в храни.', 'Vancomycin (a glycopeptide) – MRSA and C. difficile; daptomycin (a cyclic lipopeptide) – Gram-positives; polymyxin B and colistin – last-line against multidrug-resistant Gram-negatives, but toxic to the kidneys. Nisin (E234) is a food preservative.') },
        { id: 'venoms', title: t('Отрови като лекарства', 'Venoms as medicines'), text: t('Каптоприл, първият АСЕ инхибитор, е създаден по модел на пептид от отровата на бразилската змия жарарака. Ексенатидът идва от гущера Gila monster. Зиконотидът (25 аминокиселини) е от морски конус – блокира калциеви канали и се дава интратекално при тежка болка.', 'Captopril, the first ACE inhibitor, was modelled on a peptide from the venom of the Brazilian jararaca viper. Exenatide comes from the Gila monster; ziconotide (25 amino acids) from a cone snail – it blocks calcium channels and is given intrathecally for severe pain.') }
      ]
    },
    {
      id: 'drugs',
      name: t('Пептидни лекарства', 'Peptide drugs'),
      items: [
        { id: 'whypep', title: t('Плюсове и минуси', 'Pros and cons'), text: t('Плюсове: много са избирателни и силни, а при разграждане дават аминокиселини с малко токсични метаболити. Минуси: в стомаха се смилат от протеази, бързо се изчистват от бъбреците и се разграждат от пептидази в кръвта. Затова повечето се инжектират.', 'Pros: highly selective and potent; they break down into amino acids with few toxic metabolites. Cons: stomach proteases digest them, the kidneys clear them fast and blood peptidases degrade them – so most are injected.') },
        { id: 'stability', title: t('Как се удължава действието', 'Making them last longer'), text: t('D-аминокиселини и неестествени аминокиселини (Aib). Циклизиране. Блокиране на краищата. Прикачване на мастна киселина, която свързва лекарството с албумина (лираглутид, семаглутид, детемир, деглудек). PEG-илиране. Депо форми (имплант, микросфери). Пероралният семаглутид се приема с абсорбционен усилвател (SNAC) на гладно.', 'D-amino acids and unnatural residues (Aib); cyclisation; capping the ends; a fatty acid that binds albumin (liraglutide, semaglutide, detemir, degludec); PEGylation; depot forms (implants, microspheres). Oral semaglutide is taken fasting with an absorption enhancer (SNAC).') },
        { id: 'insulins', title: t('Инсулинови аналози', 'Insulin analogues'), text: t('Бързодействащите (лиспро – размяна на Pro/Lys в B28–29; аспарт – Asp в B28) не образуват хексамери и действат за 10–15 мин. Гларгин утаява в подкожието и се освобождава около 24 ч. Детемир и деглудек носят мастна киселина. Деглудек действа повече от 42 ч.', 'Rapid-acting analogues (lispro – Pro/Lys swapped at B28–29; aspart – Asp at B28) do not form hexamers and act within 10–15 min. Glargine precipitates under the skin and releases over about 24 h; detemir and degludec carry a fatty acid, degludec lasting over 42 h.') },
        { id: 'incretins', title: t('Инкретинови миметици', 'Incretin mimetics'), text: t('GLP-1 агонисти: ексенатид, лираглутид (дневно), дулаглутид и семаглутид (седмично). Тирзепатидът (39 аминокиселини) е двоен агонист на GIP и GLP-1 рецепторите. Понижават HbA1c и теглото, а някои доказано намаляват сърдечно-съдовите събития. Чести нежелани ефекти: гадене и забавено изпразване на стомаха.', 'GLP-1 agonists: exenatide, liraglutide (daily), dulaglutide and semaglutide (weekly). Tirzepatide (39 amino acids) is a dual GIP/GLP-1 receptor agonist. They lower HbA1c and weight, and some have proven cardiovascular benefit; nausea and slowed gastric emptying are common.') },
        { id: 'hormonal', title: t('Хормонални аналози', 'Hormone analogues'), text: t('Октреотид и ланреотид (соматостатин) – при акромегалия и невроендокринни тумори. Леупрорелин и гозерелин (GnRH агонисти) и дегареликс (антагонист) – при рак на простатата. Терипаратид (PTH 1–34) изгражда кост при тежка остеопороза. Десмопресин (селективен V2) – при безвкусен диабет и нощно напикаване. Окситоцин – за стимулиране на раждането.', 'Octreotide and lanreotide (somatostatin) – acromegaly and neuroendocrine tumours; leuprorelin and goserelin (GnRH agonists) and degarelix (an antagonist) – prostate cancer; teriparatide (PTH 1–34) builds bone in severe osteoporosis; desmopressin (selective V2) – diabetes insipidus and bedwetting; oxytocin – labour induction.') },
        { id: 'others', title: t('Други', 'Others'), text: t('Бивалирудин (20 аминокиселини) директно потиска тромбина. Енфувиртид (36) спира сливането на HIV с клетката. Циклоспорин (цикличен, 11) е имуносупресор – потиска калциневрина. Бортезомиб е дипептиден инхибитор на протеазомата при мултиплен миелом.', 'Bivalirudin (20 amino acids) directly inhibits thrombin; enfuvirtide (36) blocks HIV fusion with the cell; ciclosporin (cyclic, 11) is an immunosuppressant inhibiting calcineurin; bortezomib is a dipeptide proteasome inhibitor for multiple myeloma.') }
      ]
    },
    {
      id: 'diagnostics',
      name: t('Диагностика', 'Diagnostics'),
      items: [
        { id: 'cpep', title: t('C-пептид', 'C-peptide'), text: t('Отделя се в равни количества с инсулина, но не се съдържа в инсулиновите препарати. Нисък C-пептид означава собствените β-клетки не работят (диабет тип 1). Висок инсулин с нисък C-пептид означава външно приложен инсулин.', 'Released in equal amounts with insulin but absent from insulin products. Low C-peptide means the patient’s own β cells have failed (type 1 diabetes); high insulin with low C-peptide means injected insulin.') },
        { id: 'bnp', title: 'BNP / NT-proBNP', text: t('Отделят се при разтягане на камерите. Нормалната стойност практически изключва сърдечна недостатъчност като причина за задух. NT-proBNP (76 аминокиселини) е по-стабилен в пробата. Сакубитрил повишава BNP, затова при него се следи NT-proBNP.', 'Released when the ventricles stretch; a normal value practically rules out heart failure as the cause of breathlessness. NT-proBNP (76 amino acids) is more stable in the sample. Sacubitril raises BNP, so NT-proBNP is followed instead.') },
        { id: 'troponin', title: t('Тропонин', 'Troponin'), text: t('Белтък от сърдечния мускул (не пептиден хормон). Високочувствителният тропонин е основният маркер за инфаркт – повишава се и се променя при серийни измервания.', 'A heart-muscle protein (not a peptide hormone); high-sensitivity troponin is the key marker of myocardial infarction – raised and changing on serial tests.') },
        { id: 'theranostics', title: t('Пептидни радиофармацевтици', 'Peptide radiopharmaceuticals'), text: t('Аналози на соматостатина, белязани с изотоп, търсят рецепторите на невроендокринните тумори. ⁶⁸Ga-DOTATATE ги показва на PET, а ¹⁷⁷Lu-DOTATATE ги облъчва отвътре. Това е тераностика: една и съща мишена за диагноза и лечение.', 'Radiolabelled somatostatin analogues seek the receptors of neuroendocrine tumours: ⁶⁸Ga-DOTATATE shows them on PET, ¹⁷⁷Lu-DOTATATE irradiates them from inside – theranostics, one target for diagnosis and treatment.') }
      ]
    },
    {
      id: 'myths',
      name: t('Митове и безопасност', 'Myths and safety'),
      items: [
        { id: 'collagen', title: t('Колагенови пептиди', 'Collagen peptides'), text: t('В червата се разграждат до аминокиселини и къси ди- и трипептиди. Не стигат до кожата като „готов колаген“. Някои проучвания показват скромен ефект върху кожата и ставите, но доказателствата са ограничени.', 'In the gut they are broken down into amino acids and short di- and tripeptides – they do not reach the skin as “ready collagen”. Some studies show a modest effect on skin and joints, but the evidence is limited.') },
        { id: 'research', title: t('„Изследователски пептиди“', '“Research peptides”'), text: t('Продукти като BPC-157, които се продават онлайн „не за хора“, не са одобрени лекарства. Чистотата, дозата и стерилността им не се контролират, а ефектът при хора не е доказан. Неодобрените копия на GLP-1 агонисти също са рискови.', 'Products such as BPC-157 sold online “not for human use” are not approved medicines: purity, dose and sterility are uncontrolled and human benefit is unproven. Unapproved copies of GLP-1 agonists are risky too.') },
        { id: 'doping', title: t('Допинг', 'Doping'), text: t('Списъкът на WADA (клас S2) забранява пептидни хормони, растежни фактори и техни миметици: EPO, растежен хормон, освобождаващи GH пептиди, hCG и LH при мъже, инсулин-подобни фактори. Злоупотребата с EPO сгъстява кръвта и води до тромбози.', 'The WADA list (class S2) bans peptide hormones, growth factors and their mimetics: EPO, growth hormone, GH-releasing peptides, hCG and LH in men, insulin-like factors. EPO abuse thickens the blood and causes thromboses.') },
        { id: 'glp1safety', title: t('GLP-1 агонисти – какво да се знае', 'GLP-1 agonists – what to know'), text: t('Дозата се покачва постепенно заради гаденето. Сред противопоказанията са медуларен карцином на щитовидната жлеза и MEN2 (по данни от гризачи). При спиране теглото често се връща. Отслабването включва и загуба на мускулна маса, затова се препоръчват белтъчини и силови упражнения.', 'The dose is raised gradually because of nausea. Contraindications include medullary thyroid cancer and MEN2 (based on rodent data). Weight often returns on stopping. Weight loss includes muscle loss, so protein and strength training are advised.') }
      ]
    }
  ]
}

export const PEPTIDES_QUIZ = [
  { q: t('Какво се отделя при образуване на пептидна връзка?', 'What is released when a peptide bond forms?'), o: [t('Вода', 'Water'), 'CO₂', t('Амоняк', 'Ammonia'), t('Кислород', 'Oxygen')], a: 0, e: t('Кондензация: −OH от карбоксила и −H от аминогрупата.', 'Condensation: −OH from the carboxyl and −H from the amino group.') },
  { q: t('Колко аминокиселини има инсулинът?', 'How many amino acids does insulin have?'), o: ['51', '29', '84', '9'], a: 0, e: t('A-верига 21 + B-верига 30, свързани с дисулфидни мостове.', 'A chain 21 + B chain 30, joined by disulfides.') },
  { q: t('Какво показва нисък C-пептид при висок инсулин?', 'What does low C-peptide with high insulin indicate?'), o: [t('Външно приложен инсулин', 'Injected insulin'), t('Инсулином', 'Insulinoma'), t('Нормално хранене', 'A normal meal'), t('Диабет тип 2', 'Type 2 diabetes')], a: 0, e: t('Препаратите не съдържат C-пептид, а собственият инсулин винаги идва заедно с него.', 'Insulin products have no C-peptide, while the body’s own insulin always comes with it.') },
  { q: t('Кой ензим разгражда GLP-1 за минути?', 'Which enzyme degrades GLP-1 within minutes?'), o: ['DPP-4', 'ACE', t('Пепсин', 'Pepsin'), 'COX-2'], a: 0, e: t('Глиптините блокират DPP-4. Семаглутидът е устойчив на него.', 'Gliptins block DPP-4; semaglutide resists it.') },
  { q: t('Каква е разликата между окситоцин и вазопресин?', 'How do oxytocin and vasopressin differ?'), o: [t('Две аминокиселини', 'Two amino acids'), t('Цяла верига', 'A whole chain'), t('Нямат нищо общо', 'Nothing in common'), t('Само C-краят', 'Only the C-terminus')], a: 0, e: t('И двата са нонапептиди с мост 1–6 и се различават в позиции 3 и 8.', 'Both are nonapeptides with a 1–6 bridge, differing at positions 3 and 8.') },
  { q: t('Защо повечето пептидни лекарства се инжектират?', 'Why are most peptide drugs injected?'), o: [t('Смилат се от протеазите в стомаха', 'Stomach proteases digest them'), t('Имат лош вкус', 'They taste bad'), t('Твърде са евтини', 'They are too cheap'), t('Не се разтварят', 'They do not dissolve')], a: 0, e: t('Бионаличността при перорален прием обикновено е под 1–2 %.', 'Oral bioavailability is usually below 1–2 %.') },
  { q: t('На какво е двоен агонист тирзепатидът?', 'Tirzepatide is a dual agonist of which receptors?'), o: ['GIP + GLP-1', t('Инсулин + глюкагон', 'Insulin + glucagon'), 'GnRH + LH', 'ACE + ARB'], a: 0, e: t('Пептид от 39 аминокиселини, прилага се веднъж седмично.', 'A 39-amino-acid peptide given once weekly.') },
  { q: t('От коя отрова произхожда идеята за каптоприла?', 'Which venom inspired captopril?'), o: [t('Змията жарарака', 'The jararaca viper'), t('Морски конус', 'Cone snail'), t('Скорпион', 'Scorpion'), t('Пчела', 'Bee')], a: 0, e: t('Пептидите от тази отрова потискат АСЕ и засилват брадикинина.', 'Peptides from this venom inhibit ACE and potentiate bradykinin.') },
  { q: t('Кой учен разработи твърдофазния синтез на пептиди?', 'Who developed solid-phase peptide synthesis?'), o: [t('Мерифийлд', 'Merrifield'), t('Сангър', 'Sanger'), t('Бантинг', 'Banting'), t('Старлинг', 'Starling')], a: 0, e: t('Нобелова награда за химия през 1984 г.', 'Nobel Prize in Chemistry, 1984.') },
  { q: t('Кой пептид е маркер за сърдечна недостатъчност?', 'Which peptide marks heart failure?'), o: ['NT-proBNP', t('Грелин', 'Ghrelin'), t('Секретин', 'Secretin'), 'TRH'], a: 0, e: t('Отделя се при разтягане на камерите. Нормалната стойност практически изключва сърдечна недостатъчност.', 'Released when the ventricles stretch; a normal value practically excludes heart failure.') },
  { q: t('Какво прави ¹⁷⁷Lu-DOTATATE?', 'What does ¹⁷⁷Lu-DOTATATE do?'), o: [t('Облъчва невроендокринни тумори отвътре', 'Irradiates neuroendocrine tumours from inside'), t('Лекува диабет', 'Treats diabetes'), t('Е антибиотик', 'It is an antibiotic'), t('Е ваксина', 'It is a vaccine')], a: 0, e: t('Соматостатинов аналог, белязан с β-излъчвател.', 'A somatostatin analogue labelled with a β emitter.') },
  { q: t('Какво прави бързодействащите инсулинови аналози бързи?', 'What makes rapid-acting insulin analogues fast?'), o: [t('Не образуват хексамери', 'They do not form hexamers'), t('По-голяма молекула', 'A larger molecule'), t('Мастна киселина', 'A fatty acid'), t('Утаяват в кожата', 'They precipitate in the skin')], a: 0, e: t('Мономерите се резорбират по-бързо от подкожието.', 'Monomers are absorbed faster from under the skin.') },
  { q: t('Кое е вярно за колагеновите пептиди, приети през устата?', 'What is true of oral collagen peptides?'), o: [t('Разграждат се до аминокиселини и къси пептиди', 'They are broken down into amino acids and short peptides'), t('Стигат непроменени до кожата', 'They reach the skin unchanged'), t('Са одобрено лекарство', 'They are an approved medicine'), t('Действат като инсулин', 'They act like insulin')], a: 0, e: t('Доказателствата за ефект са скромни.', 'The evidence of benefit is modest.') },
  { q: t('Какво е глутатионът?', 'What is glutathione?'), o: [t('Трипептид – антиоксидант', 'A tripeptide antioxidant'), t('Хормон на щитовидната жлеза', 'A thyroid hormone'), t('Антибиотик', 'An antibiotic'), t('Ензим', 'An enzyme')], a: 0, e: t('γ-Glu-Cys-Gly. Изчерпва се при предозиране с парацетамол.', 'γ-Glu-Cys-Gly; depleted in paracetamol overdose.') }
]

// average residue masses (Da) inside a chain
const RES_MASS = { A: 71.0788, R: 156.1875, N: 114.1038, D: 115.0886, C: 103.1388, E: 129.1155, Q: 128.1307, G: 57.0519, H: 137.1411, I: 113.1594, L: 113.1594, K: 128.1741, M: 131.1926, F: 147.1766, P: 97.1167, S: 87.0782, T: 101.1051, W: 186.2132, Y: 163.176, V: 99.1326 }

/**
 * Length, average molecular mass and approximate net charge at pH 7.4
 * (Lys/Arg +1, Asp/Glu −1, His ≈ 0, free N-terminus +1, free C-terminus −1).
 */
export function peptideStats(pep) {
  let length = 0
  let mass = 0
  let charge = 0
  pep.chains.forEach((ch, ci) => {
    length += ch.seq.length
    mass += 18.0153
    for (const c of ch.seq) {
      mass += RES_MASS[c]
      if (c === 'K' || c === 'R') charge += 1
      if (c === 'D' || c === 'E') charge -= 1
    }
    const pGlu = ci === 0 && pep.nterm === 'pGlu'
    if (pGlu) mass -= 18.0153 // Glu → pyroglutamate (loses water); the cyclised N-terminus carries no charge
    else charge += 1
    const amide = ci === pep.chains.length - 1 && pep.cterm === 'NH₂'
    if (amide) mass -= 0.9848
    else charge -= 1
    // the side-chain carboxyl of Glu1 is used up in pyroglutamate
    if (pGlu && ch.seq[0] === 'E') charge += 1
  })
  mass -= (pep.ss || []).length * 2.0159
  return { length, mass, charge }
}
