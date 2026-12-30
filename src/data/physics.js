import { t } from './helpers'

// ─────────────────────────────────────────────────────────────
// Radiation physics reference values used by the lab simulations and the
// physics quiz. Sources: ICRP Publication 103; EU Directive 2013/59/Euratom
// (occupational 20 mSv/yr, public 1 mSv/yr); standard medical physics texts
// (e.g. Khan, The Physics of Radiation Therapy; Bushberg, The Essential Physics
// of Medical Imaging). Values are rounded for teaching.
// ─────────────────────────────────────────────────────────────

export const LIMITS = { occupational: 20, public: 1 } // mSv per year

/** Gamma sources for the shielding lab: dose-rate constant (µSv·m²/(MBq·h), approx.) and lead HVL (cm). */
export const SOURCES = [
  { id: 'cs137', name: 'Cs-137', energy: '662 keV', gamma: 0.092, hvlPb: 0.65, halfLife: t('30,1 години', '30.1 years') },
  { id: 'co60', name: 'Co-60', energy: '1,17 + 1,33 MeV', gamma: 0.35, hvlPb: 1.2, halfLife: t('5,27 години', '5.27 years') },
  { id: 'tc99m', name: 'Tc-99m', energy: '140 keV', gamma: 0.019, hvlPb: 0.03, halfLife: t('6,0 часа', '6.0 hours') }
]

/** Penetration of radiation types through barriers (qualitative model for the animation). */
export const RADIATION_TYPES = [
  { id: 'alpha', color: '#ff6b6b', name: t('Алфа (α)', 'Alpha (α)'), wr: 20, stoppedBy: 'paper', note: t('Ядро на хелий: 2 протона + 2 неутрона. Силно йонизира, но се спира от лист хартия или от външния слой на кожата. Опасно е при вдишване или поглъщане.', 'A helium nucleus: 2 protons + 2 neutrons. Strongly ionising but stopped by a sheet of paper or the outer layer of skin; dangerous if inhaled or swallowed.') },
  { id: 'beta', color: '#5ec8ff', name: t('Бета (β⁻)', 'Beta (β⁻)'), wr: 1, stoppedBy: 'aluminium', note: t('Бързи електрони. Спират се от няколко милиметра алуминий или пластмаса. Леките материали дават по-малко спирачно лъчение, затова се предпочитат пред оловото.', 'Fast electrons, stopped by a few millimetres of aluminium or plastic. Light materials are preferred over lead because they produce less bremsstrahlung.') },
  { id: 'gamma', color: '#ffd166', name: t('Гама (γ) / рентген', 'Gamma (γ) / X-ray'), wr: 1, stoppedBy: 'lead', note: t('Фотони без заряд и маса. Не се спират напълно – отслабват експоненциално. Всеки слой с дебелина един HVL намалява интензитета наполовина. Оловото и бетонът са най-ефективни.', 'Photons with no charge or mass. They are never fully stopped – they are attenuated exponentially, each half-value layer halving the intensity. Lead and concrete work best.') },
  { id: 'neutron', color: '#86e07b', name: t('Неутрони (n)', 'Neutrons (n)'), wr: '2,5–20', stoppedBy: 'water', note: t('Неутрални частици. Минават през оловото, но се забавят от материали, богати на водород: вода, полиетилен, бетон. Тегловният фактор зависи от енергията.', 'Neutral particles that pass through lead but are slowed by hydrogen-rich materials such as water, polyethylene or concrete. Their weighting factor depends on energy.') }
]

export const BARRIERS = [
  { id: 'paper', name: t('Хартия', 'Paper'), color: '#f4f1ea', thick: 0.01 },
  { id: 'aluminium', name: t('Алуминий 5 мм', 'Aluminium 5 mm'), color: '#b8c4cf', thick: 0.04 },
  { id: 'lead', name: t('Олово 5 см', 'Lead 5 cm'), color: '#5d6672', thick: 0.12 },
  { id: 'water', name: t('Вода / бетон', 'Water / concrete'), color: '#3a8fd6', thick: 0.22 }
]

/** Approximate MRI relaxation times at 1.5 T (ms) and proton density (relative). */
export const TISSUES = [
  { id: 'fat', name: t('Мастна тъкан', 'Fat'), t1: 260, t2: 80, pd: 0.9, color: '#ffd166' },
  { id: 'wm', name: t('Бяло вещество', 'White matter'), t1: 650, t2: 75, pd: 0.7, color: '#e8eef6' },
  { id: 'gm', name: t('Сиво вещество', 'Grey matter'), t1: 1000, t2: 95, pd: 0.8, color: '#9aa7b8' },
  { id: 'csf', name: t('Ликвор (CSF)', 'Cerebrospinal fluid'), t1: 4000, t2: 2000, pd: 1.0, color: '#5ec8ff' }
]
export const GAMMA_MHZ_T = 42.58 // ¹H gyromagnetic ratio / 2π

/** CT numbers (Hounsfield units) for the phantom. */
export const HU = { air: -1000, lung: -800, fat: -100, water: 0, soft: 40, blood: 50, bone: 1000 }

/** Static question bank for the medical physics quiz. */
export const PHYSICS_QUESTIONS = [
  {
    q: t('Каква е единицата за погълната доза?', 'What is the unit of absorbed dose?'),
    o: [t('Грей (Gy)', 'Gray (Gy)'), t('Сиверт (Sv)', 'Sievert (Sv)'), t('Бекерел (Bq)', 'Becquerel (Bq)'), t('Кюри (Ci)', 'Curie (Ci)')],
    a: 0,
    e: t('1 Gy = 1 J погълната енергия на 1 kg вещество. Сивертът е за еквивалентна и ефективна доза, а бекерелът – за активност.', '1 Gy = 1 J absorbed per kg. The sievert is for equivalent and effective dose; the becquerel for activity.')
  },
  {
    q: t('Какъв е тегловният фактор на лъчението w_R за алфа частици (ICRP 103)?', 'What is the radiation weighting factor w_R for alpha particles (ICRP 103)?'),
    o: [t('20', '20'), t('1', '1'), t('2', '2'), t('5', '5')],
    a: 0,
    e: t('Фотони и електрони: 1; протони: 2; алфа частици и тежки йони: 20; неутрони: зависи от енергията.', 'Photons and electrons: 1; protons: 2; alpha particles and heavy ions: 20; neutrons: energy dependent.')
  },
  {
    q: t('Каква е границата на ефективната доза за професионално облъчване в ЕС?', 'What is the EU occupational effective dose limit?'),
    o: [t('20 mSv годишно', '20 mSv a year'), t('1 mSv годишно', '1 mSv a year'), t('100 mSv годишно', '100 mSv a year'), t('2 Gy на фракция', '2 Gy per fraction')],
    a: 0,
    e: t('Директива 2013/59/Евратом: 20 mSv за година за работещите и 1 mSv за година за населението. Медицинското облъчване на пациенти няма граница – то се обосновава и оптимизира.', 'Directive 2013/59/Euratom: 20 mSv a year for workers and 1 mSv a year for the public. Medical exposure of patients has no limit – it is justified and optimised.')
  },
  {
    q: t('Разстоянието до точков източник се удвоява. Как се променя мощността на дозата?', 'The distance to a point source doubles. How does the dose rate change?'),
    o: [t('Намалява 4 пъти', 'It falls to a quarter'), t('Намалява 2 пъти', 'It halves'), t('Не се променя', 'It does not change'), t('Намалява 8 пъти', 'It falls to an eighth')],
    a: 0,
    e: t('Законът за обратните квадрати: D ∝ 1/r². Двойно разстояние дава четири пъти по-малка доза.', 'The inverse square law: D ∝ 1/r². Double the distance gives a quarter of the dose.')
  },
  {
    q: t('Колко слоя на половин отслабване (HVL) намаляват гама лъчението до около 1/8?', 'How many half-value layers reduce gamma radiation to about 1/8?'),
    o: [t('3', '3'), t('8', '8'), t('2', '2'), t('4', '4')],
    a: 0,
    e: t('(1/2)³ = 1/8. Затихването е експоненциално: I = I₀·e^(−μx), а HVL = ln2/μ.', '(1/2)³ = 1/8. Attenuation is exponential: I = I₀·e^(−μx), with HVL = ln2/μ.')
  },
  {
    q: t('Какъв е периодът на полуразпад на ¹⁸F, използван в PET?', 'What is the half-life of ¹⁸F used in PET?'),
    o: [t('≈ 110 минути', '≈ 110 minutes'), t('≈ 6 часа', '≈ 6 hours'), t('≈ 8 дни', '≈ 8 days'), t('≈ 30 години', '≈ 30 years')],
    a: 0,
    e: t('¹⁸F има T½ ≈ 109,8 мин. Затова FDG се произвежда в циклотрон близо до PET центъра. ⁹⁹ᵐTc има 6 ч, ¹³¹I – 8 дни.', '¹⁸F has T½ ≈ 109.8 min, so FDG is produced in a cyclotron close to the PET centre. ⁹⁹ᵐTc has 6 h, ¹³¹I 8 days.')
  },
  {
    q: t('Каква енергия има всеки от двата фотона при анихилация на позитрон?', 'What energy does each of the two annihilation photons carry?'),
    o: [t('511 keV', '511 keV'), t('140 keV', '140 keV'), t('1,02 MeV', '1.02 MeV'), t('6 MeV', '6 MeV')],
    a: 0,
    e: t('Масата на покой на електрона е 511 keV/c². При анихилация възникват два фотона по 511 keV, разлетени почти на 180°.', 'The electron rest mass is 511 keV/c², so annihilation produces two 511 keV photons emitted almost 180° apart.')
  },
  {
    q: t('Каква е Ларморовата честота на протона при 1,5 T?', 'What is the proton Larmor frequency at 1.5 T?'),
    o: [t('≈ 64 MHz', '≈ 64 MHz'), t('≈ 128 MHz', '≈ 128 MHz'), t('≈ 42 MHz', '≈ 42 MHz'), t('≈ 1,5 GHz', '≈ 1.5 GHz')],
    a: 0,
    e: t('f = γ̄·B₀ = 42,58 MHz/T × 1,5 T ≈ 63,9 MHz. При 3 T е около 128 MHz.', 'f = γ̄·B₀ = 42.58 MHz/T × 1.5 T ≈ 63.9 MHz; at 3 T it is about 128 MHz.')
  },
  {
    q: t('Кой тип ЯМР образ прави ликвора (CSF) ярък?', 'Which MRI weighting makes cerebrospinal fluid bright?'),
    o: [t('T2 (дълго TR, дълго TE)', 'T2 (long TR, long TE)'), t('T1 (кратко TR, кратко TE)', 'T1 (short TR, short TE)'), t('Протонна плътност', 'Proton density'), t('Нито един', 'None')],
    a: 0,
    e: t('Ликворът има много дълго T2 и запазва сигнала си при дълго TE. При T1 изглежда тъмен, защото T1 също е дълго.', 'CSF has a very long T2 and keeps its signal at long TE; on T1 it looks dark because its T1 is long too.')
  },
  {
    q: t('Колко HU има водата по скалата на Хаунсфийлд?', 'What is water on the Hounsfield scale?'),
    o: [t('0 HU', '0 HU'), t('−1000 HU', '−1000 HU'), t('+1000 HU', '+1000 HU'), t('−100 HU', '−100 HU')],
    a: 0,
    e: t('HU = 1000·(μ − μ_вода)/μ_вода. Водата е 0, въздухът −1000, мазнината около −100, костта стотици до над +1000.', 'HU = 1000·(μ − μ_water)/μ_water. Water is 0, air −1000, fat about −100, bone several hundred to over +1000.')
  },
  {
    q: t('Защо при КТ се използва филтрирана обратна проекция, а не обикновена?', 'Why does CT use filtered back projection rather than plain back projection?'),
    o: [t('Обикновената размазва образа (1/r)', 'Plain back projection blurs the image (1/r)'), t('За да намали дозата', 'To lower the dose'), t('За да е по-бърза', 'To make it faster'), t('За да оцвети образа', 'To colour the image')],
    a: 0,
    e: t('Простото обратно проектиране дава размазване, пропорционално на 1/r. Рамповият филтър подсилва високите честоти и възстановява острите ръбове.', 'Simple back projection gives a 1/r blur; the ramp filter boosts high frequencies and restores sharp edges.')
  },
  {
    q: t('На каква дълбочина е максимумът на дозата (dmax) при фотонен сноп 6 MV?', 'At what depth is the dose maximum (dmax) for a 6 MV photon beam?'),
    o: [t('≈ 1,5 cm', '≈ 1.5 cm'), t('На кожата', 'At the skin'), t('≈ 10 cm', '≈ 10 cm'), t('≈ 0,5 mm', '≈ 0.5 mm')],
    a: 0,
    e: t('Вторичните електрони трябва да изминат известен път, преди дозата да достигне максимум. Това е зоната на натрупване (build-up), която щади кожата. При 6 MV dmax ≈ 1,5 cm, при ⁶⁰Co ≈ 0,5 cm.', 'Secondary electrons need some distance to build up the dose – the build-up region that spares the skin. At 6 MV dmax ≈ 1.5 cm, for ⁶⁰Co ≈ 0.5 cm.')
  },
  {
    q: t('Какво прави многолистовият колиматор (MLC) на линейния ускорител?', 'What does the multileaf collimator (MLC) of a linac do?'),
    o: [t('Оформя снопа по формата на тумора', 'Shapes the beam to the tumour'), t('Ускорява електроните', 'Accelerates the electrons'), t('Измерва дозата в пациента', 'Measures the dose in the patient'), t('Охлажда мишената', 'Cools the target')],
    a: 0,
    e: t('Десетки двойки волфрамови листа се движат независимо и следват контура на тумора. Така се щадят околните органи. Това е основата на IMRT и VMAT.', 'Dozens of pairs of tungsten leaves move independently to follow the tumour outline and spare nearby organs – the basis of IMRT and VMAT.')
  },
  {
    q: t('Защо лъчетерапията обикновено се дава на фракции (напр. 2 Gy дневно)?', 'Why is radiotherapy usually given in fractions (e.g. 2 Gy a day)?'),
    o: [t('Здравите тъкани се възстановяват между фракциите', 'Healthy tissue repairs between fractions'), t('Апаратът прегрява', 'The machine overheats'), t('Туморът расте по-бавно', 'The tumour grows slower'), t('Заради цената', 'Because of cost')],
    a: 0,
    e: t('Здравите клетки възстановяват сублеталните увреждания по-добре от туморните. Разделянето на дозата ползва тази разлика (4-те R на радиобиологията).', 'Healthy cells repair sub-lethal damage better than tumour cells; splitting the dose exploits this (the 4 Rs of radiobiology).')
  },
  {
    q: t('Кой принцип НЕ е от трите основни принципа на радиационната защита?', 'Which is NOT one of the three principles of radiation protection?'),
    o: [t('Максимизиране на дозата', 'Maximisation of dose'), t('Обосноваване', 'Justification'), t('Оптимизация (ALARA)', 'Optimisation (ALARA)'), t('Граници на дозата', 'Dose limits')],
    a: 0,
    e: t('Трите принципа на ICRP са обосноваване, оптимизация (ALARA – толкова ниско, колкото е разумно постижимо) и прилагане на граници на дозата.', 'ICRP’s three principles are justification, optimisation (ALARA – as low as reasonably achievable) and dose limits.')
  },
  {
    q: t('Кои са трите практически начина за намаляване на дозата от външен източник?', 'What are the three practical ways to reduce dose from an external source?'),
    o: [t('Време, разстояние, екраниране', 'Time, distance, shielding'), t('Вода, храна, сън', 'Water, food, sleep'), t('Филтър, обектив, сензор', 'Filter, lens, sensor'), t('Ток, напрежение, мощност', 'Current, voltage, power')],
    a: 0,
    e: t('По-кратко време → по-малка доза; по-голямо разстояние → 1/r²; екраниране → експоненциално отслабване.', 'Less time → less dose; more distance → 1/r²; shielding → exponential attenuation.')
  },
  {
    q: t('В какъв диапазон обикновено е напрежението на тръбата при мамография?', 'What is the usual tube voltage range in mammography?'),
    o: [t('≈ 24–32 kV', '≈ 24–32 kV'), t('≈ 70–90 kV', '≈ 70–90 kV'), t('≈ 120 kV', '≈ 120 kV'), t('6 MV', '6 MV')],
    a: 0,
    e: t('Ниската енергия засилва фотоелектричния ефект и подчертава малките разлики между мазнините, жлезистата тъкан и тумора.', 'Low energy boosts the photoelectric effect and brings out the small differences between fat, gland and tumour.')
  },
  {
    q: t('Защо гърдата се компресира при мамография?', 'Why is the breast compressed in mammography?'),
    o: [t('По-малко доза и разсейване, по-добро разделяне на тъканите', 'Less dose and scatter, better separation of tissues'), t('За да се загрее тъканта', 'To warm the tissue'), t('За да е по-голяма гърдата на образа', 'To make the breast look larger'), t('Само за удобство на пациентката', 'Only for patient comfort')],
    a: 0,
    e: t('По-тънката гърда отслабва по-малко лъчението, затова е нужна по-малко доза. Разсейването и размазването от движение също намаляват, а припокриващите се тъкани се раздалечават.', 'A thinner breast attenuates less, so less dose is needed; scatter and motion blur fall and overlapping tissues spread apart.')
  },
  {
    q: t('Каква е типичната средна жлезиста доза (MGD) за една мамографска проекция?', 'What is a typical mean glandular dose (MGD) for one mammographic view?'),
    o: [t('≈ 1–2 mGy', '≈ 1–2 mGy'), t('≈ 50 mGy', '≈ 50 mGy'), t('≈ 2 Gy', '≈ 2 Gy'), t('≈ 0,001 mGy', '≈ 0.001 mGy')],
    a: 0,
    e: t('Съвременната цифрова мамография дава около 1–2 mGy на проекция. Това е част от дозата в миналото.', 'Modern digital mammography gives about 1–2 mGy per view – a fraction of past doses.')
  },
  {
    q: t('Какво означава BI-RADS 4?', 'What does BI-RADS 4 mean?'),
    o: [t('Подозрителна находка – биопсия', 'Suspicious finding – biopsy'), t('Нормална мамография', 'Normal mammogram'), t('Доказан карцином', 'Proven cancer'), t('Доброкачествена находка', 'Benign finding')],
    a: 0,
    e: t('0 – непълна оценка, 1 – негативна, 2 – доброкачествена, 3 – вероятно доброкачествена, 4 – подозрителна, 5 – силно подозрителна, 6 – доказан карцином.', '0 incomplete, 1 negative, 2 benign, 3 probably benign, 4 suspicious, 5 highly suggestive of malignancy, 6 proven malignancy.')
  },
  {
    q: t('Кои два типа HPV причиняват около 70 % от рака на маточната шийка?', 'Which two HPV types cause about 70 % of cervical cancers?'),
    o: [t('16 и 18', '16 and 18'), t('6 и 11', '6 and 11'), t('1 и 2', '1 and 2'), t('31 и 33', '31 and 33')],
    a: 0,
    e: t('HPV 16 и 18 са най-онкогенните типове и всички HPV ваксини предпазват от тях. Типовете 6 и 11 причиняват генитални брадавици.', 'HPV 16 and 18 are the most oncogenic types, and every HPV vaccine protects against them; types 6 and 11 cause genital warts.')
  },
  {
    q: t('Кой изотоп се използва най-често при HDR брахитерапия на маточната шийка?', 'Which isotope is most often used for HDR cervical brachytherapy?'),
    o: [t('Ir-192', 'Ir-192'), t('F-18', 'F-18'), t('Tc-99m', 'Tc-99m'), t('I-131', 'I-131')],
    a: 0,
    e: t('Ir-192 (T½ ≈ 74 дни, γ ≈ 0,38 MeV средно) е малък и с висока специфична активност. Апаратът „afterloader“ го придвижва в апликатора по стъпки и с различно време на престой.', 'Ir-192 (T½ ≈ 74 days, mean γ ≈ 0.38 MeV) is small with a high specific activity; an afterloader steps it through the applicator with different dwell times.')
  },
  {
    q: t('Къде е точка A при брахитерапия на маточната шийка (Манчестърска система)?', 'Where is point A in cervical brachytherapy (Manchester system)?'),
    o: [t('2 cm над и 2 cm встрани от цервикалния канал', '2 cm above and 2 cm lateral to the cervical canal'), t('В центъра на пикочния мехур', 'In the centre of the bladder'), t('На кожата на корема', 'On the skin of the abdomen'), t('5 cm встрани от средната линия', '5 cm lateral to the midline')],
    a: 0,
    e: t('Точка A отговаря приблизително на мястото, където уретерът се кръстосва с маточната артерия. Точка B е на 5 cm от средната линия.', 'Point A roughly corresponds to where the ureter crosses the uterine artery; point B lies 5 cm from the midline.')
  },
  {
    q: t('Коя схема за облъчване на гърдата е доказано толкова ефективна, колкото 40 Gy в 15 фракции (FAST-Forward)?', 'Which whole-breast schedule was shown to be as effective as 40 Gy in 15 fractions (FAST-Forward)?'),
    o: [t('26 Gy в 5 фракции за 1 седмица', '26 Gy in 5 fractions over 1 week'), t('2 Gy еднократно', '2 Gy once'), t('80 Gy в 40 фракции', '80 Gy in 40 fractions'), t('10 Gy в 1 фракция', '10 Gy in 1 fraction')],
    a: 0,
    e: t('Хипофракционирането използва ниското α/β на гърдата и тумора. Пет фракции за една седмица са удобни за пациентките и спестяват време на апарата.', 'Hypofractionation exploits the low α/β of breast tissue and tumour; five fractions in one week are easier for patients and save machine time.')
  },
  {
    q: t('Защо при тангенциалните полета за гърда се използват клинове или „field-in-field“?', 'Why are wedges or field-in-field used with breast tangents?'),
    o: [t('Да изравнят дозата, защото гърдата изтънява към зърното', 'To even out the dose because the breast thins towards the nipple'), t('За да увеличат дозата в сърцето', 'To raise the heart dose'), t('За да ускорят електроните', 'To accelerate the electrons'), t('Заради магнитното поле', 'Because of the magnetic field')],
    a: 0,
    e: t('Без компенсация тънката предна част получава твърде много доза, а основата – по-малко. Клинът отслабва снопа повече откъм тънката страна.', 'Without compensation the thin front part gets too much dose and the base too little; the wedge attenuates the beam more on the thin side.')
  },
  {
    q: t('Какво измерва кермата (KERMA)?', 'What does kerma (KERMA) measure?'),
    o: [t('Кинетичната енергия, предадена на заредени частици в единица маса', 'Kinetic energy transferred to charged particles per unit mass'), t('Погълнатата енергия в единица маса', 'Energy absorbed per unit mass'), t('Заряда на йоните във въздух', 'Ion charge in air'), t('Броя частици на единица площ', 'Particles per unit area')],
    a: 0,
    e: t('Кермата се отчита в точката на взаимодействие на фотона. Дозата – там, където електроните оставят енергията си. Затова в зоната на натрупване D < K.', 'Kerma is counted where the photon interacts; dose where the electrons deposit their energy – hence D < K in the build-up region.')
  },
  {
    q: t('При равновесие на заредените частици (CPE) погълнатата доза е равна на…', 'Under charged-particle equilibrium (CPE) the absorbed dose equals…'),
    o: [t('колизионната керма Kcol', 'the collision kerma Kcol'), t('експозицията X', 'the exposure X'), t('радиационната керма Krad', 'the radiative kerma Krad'), t('ефективната доза E', 'the effective dose E')],
    a: 0,
    e: t('D = Kcol = Ψ·(μen/ρ). След dmax има само преходно равновесие: D = β·Kcol, β > 1.', 'D = Kcol = Ψ·(μen/ρ); beyond dmax there is only transient equilibrium: D = β·Kcol, β > 1.')
  },
  {
    q: t('На колко C/kg е равен 1 рентген (R)?', 'How many C/kg is 1 roentgen (R)?'),
    o: [t('2,58·10⁻⁴ C/kg', '2.58·10⁻⁴ C/kg'), t('1 C/kg', '1 C/kg'), t('0,01 C/kg', '0.01 C/kg'), t('3,7·10¹⁰ C/kg', '3.7·10¹⁰ C/kg')],
    a: 0,
    e: t('Експозицията е заряд на единица маса въздух. С W/e = 33,97 J/C 1 R отговаря на около 8,76 mGy въздушна керма.', 'Exposure is charge per unit mass of air; with W/e = 33.97 J/C, 1 R corresponds to about 8.76 mGy of air kerma.')
  },
  {
    q: t('В коя област на напрежението работи дозиметричната йонизационна камера?', 'In which voltage region does a dosimetric ionisation chamber operate?'),
    o: [t('Насищане (без газово усилване)', 'Saturation (no gas gain)'), t('Гайгер–Мюлер', 'Geiger–Müller'), t('Пропорционална', 'Proportional'), t('Рекомбинация', 'Recombination')],
    a: 0,
    e: t('В областта на насищане се събират всички първични йони. Сигналът е пропорционален на дозата и почти не зависи от напрежението.', 'In saturation all primary ions are collected; the signal is proportional to dose and nearly independent of voltage.')
  },
  {
    q: t('Защо Гайгер–Мюлеровият брояч не може да мери енергия?', 'Why can a Geiger–Müller counter not measure energy?'),
    o: [t('Всеки разряд е еднакъв, независимо от първичната йонизация', 'Every discharge is the same regardless of primary ionisation'), t('Няма газ', 'It has no gas'), t('Работи при ниско напрежение', 'It runs at low voltage'), t('Брои само неутрони', 'It counts only neutrons')],
    a: 0,
    e: t('Лавината се разпространява по целия анод, затова амплитудата е постоянна. Мъртвото време (~100 µs) губи импулси при високи скорости.', 'The avalanche spreads along the whole anode, so the amplitude is constant; dead time (~100 µs) loses counts at high rates.')
  },
  {
    q: t('Каква е формулата на Браг–Грей?', 'What is the Bragg–Gray relation?'),
    o: [t('D_med = D_gas·(S̄/ρ)_med,gas', 'D_med = D_gas·(S̄/ρ)_med,gas'), t('D = K·(1 − g)', 'D = K·(1 − g)'), t('E = Σ w_T·H_T', 'E = Σ w_T·H_T'), t('A = λN', 'A = λN')],
    a: 0,
    e: t('Малката газова кухина не смущава флуенса на електроните. Дозата в средата се получава от дозата в газа и отношението на спирателните способности.', 'A small gas cavity does not perturb the electron fluence; the medium dose follows from the gas dose and the stopping-power ratio.')
  },
  {
    q: t('Как се изчислява TPR20,10 от PDD по TRS-398?', 'How is TPR20,10 obtained from PDD per TRS-398?'),
    o: [t('1,2661·PDD20,10 − 0,0595', '1.2661·PDD20,10 − 0.0595'), t('PDD(10)/100', 'PDD(10)/100'), t('2,33·R50', '2.33·R50'), t('PDD(20) − PDD(10)', 'PDD(20) − PDD(10)')],
    a: 0,
    e: t('PDD20,10 = PDD(20)/PDD(10) за поле 10×10 cm при SSD 100 cm. TPR20,10 е индексът на качество на фотонния сноп, по който се взима k_Q.', 'PDD20,10 = PDD(20)/PDD(10) for a 10×10 cm field at SSD 100 cm; TPR20,10 is the photon beam-quality index used to look up k_Q.')
  },
  {
    q: t('Колко е средната енергия на електронен сноп с R50 = 3,0 cm?', 'What is the mean energy of an electron beam with R50 = 3.0 cm?'),
    o: [t('≈ 7 MeV', '≈ 7 MeV'), t('≈ 3 MeV', '≈ 3 MeV'), t('≈ 15 MeV', '≈ 15 MeV'), t('≈ 1,3 MeV', '≈ 1.3 MeV')],
    a: 0,
    e: t('E0 ≈ 2,33·R50 = 2,33 × 3,0 ≈ 7 MeV. Референтната дълбочина е z_ref = 0,6·R50 − 0,1 = 1,7 cm.', 'E0 ≈ 2.33·R50 = 2.33 × 3.0 ≈ 7 MeV; the reference depth is z_ref = 0.6·R50 − 0.1 = 1.7 cm.')
  },
  {
    q: t('Какво коригира k_TP при йонизационна камера?', 'What does k_TP correct for in an ionisation chamber?'),
    o: [t('Плътността на въздуха в кухината (T и P)', 'Air density in the cavity (T and P)'), t('Качеството на снопа', 'Beam quality'), t('Полярността', 'Polarity'), t('Рекомбинацията', 'Recombination')],
    a: 0,
    e: t('k_TP = (273,2 + T)/(273,2 + 20) · 101,325/P. По-топъл или по-разреден въздух означава по-малко маса в кухината и по-малък сигнал.', 'k_TP = (273.2 + T)/(273.2 + 20) · 101.325/P: warmer or thinner air means less mass in the cavity and less signal.')
  },
  {
    q: t('С колко се загрява водата при доза 1 Gy?', 'How much does 1 Gy warm water?'),
    o: [t('≈ 0,24 mK', '≈ 0.24 mK'), t('≈ 1 K', '≈ 1 K'), t('≈ 0,24 K', '≈ 0.24 K'), t('≈ 24 mK', '≈ 24 mK')],
    a: 0,
    e: t('ΔT = D/c = 1 J/kg ÷ 4186 J/(kg·K) ≈ 0,24 mK. Затова калориметрите са първични еталони, но са изключително трудни за изграждане.', 'ΔT = D/c = 1 J/kg ÷ 4186 J/(kg·K) ≈ 0.24 mK – which is why calorimeters are primary standards but extremely hard to build.')
  },
  {
    q: t('Коя операционна величина показва личният дозиметър за оценка на ефективната доза?', 'Which operational quantity does a personal dosimeter show to estimate effective dose?'),
    o: [t('Hp(10)', 'Hp(10)'), t('H*(10)', 'H*(10)'), t('Hp(0,07)', 'Hp(0.07)'), t('X', 'X')],
    a: 0,
    e: t('Hp(10) е на 10 mm дълбочина в тялото. Hp(0,07) е за кожата, Hp(3) – за лещата на окото, а H*(10) – за мониторинг на работните места.', 'Hp(10) is at 10 mm depth in the body; Hp(0.07) is for skin, Hp(3) for the eye lens and H*(10) for area monitoring.')
  },
  {
    q: t('Какъв е тегловният фактор w_T на гърдата по ICRP 103?', 'What is the tissue weighting factor w_T of the breast in ICRP 103?'),
    o: [t('0,12', '0.12'), t('0,05', '0.05'), t('0,01', '0.01'), t('0,20', '0.20')],
    a: 0,
    e: t('0,12 имат червеният костен мозък, дебелото черво, белият дроб, стомахът, гърдата и останалите тъкани. Гонадите са 0,08. Пикочният мехур, хранопроводът, черният дроб и щитовидната жлеза са 0,04. Костните повърхности, мозъкът, слюнчените жлези и кожата са 0,01.', '0.12 for red bone marrow, colon, lung, stomach, breast and remainder; 0.08 gonads; 0.04 bladder, oesophagus, liver, thyroid; 0.01 bone surface, brain, salivary glands, skin.')
  },
  {
    q: t('Как се променя дозата във вода зад слой белодробна тъкан при 6 MV?', 'How does the dose in water change behind a layer of lung tissue at 6 MV?'),
    o: [t('Повишава се – по-малко отслабване', 'It rises – less attenuation'), t('Намалява – повече отслабване', 'It falls – more attenuation'), t('Не се променя', 'It does not change'), t('Става нула', 'It becomes zero')],
    a: 0,
    e: t('Белият дроб има около 0,3 от електронната плътност на водата. Радиологичната дълбочина е по-малка, затова дозата зад него е по-висока. Затова плановете се смятат с CT плътности.', 'Lung has about 0.3 of water’s electron density, so the radiological depth is smaller and the dose behind it higher – why plans use CT densities.')
  }
]
