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
  }
]
