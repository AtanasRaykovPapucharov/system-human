import { t } from './helpers'

// ─────────────────────────────────────────────────────────────
// Dosimetry reference data for the three dosimetry labs.
// Sources: ICRU Reports 85/95, ICRP Publication 103, IAEA TRS-398,
// IAEA "Radiation Oncology Physics" handbook; values rounded for teaching.
// ─────────────────────────────────────────────────────────────

export const GROUPS = [
  { id: 'source', name: t('Източник', 'Source') },
  { id: 'field', name: t('Лъчево поле', 'Radiation field') },
  { id: 'interaction', name: t('Взаимодействие', 'Interaction') },
  { id: 'dose', name: t('Дозиметрични величини', 'Dosimetric quantities') },
  { id: 'protection', name: t('Защитни величини', 'Protection quantities') },
  { id: 'operational', name: t('Операционни величини', 'Operational quantities') },
  { id: 'theory', name: t('Теория на кухините', 'Cavity theory') }
]

/** Every quantity: symbol, definition, formula, SI unit, old unit / conversion. */
export const QUANTITIES = [
  {
    id: 'activity',
    group: 'source',
    symbol: 'A',
    name: t('Активност', 'Activity'),
    def: t('Брой ядрени разпадания за единица време.', 'The number of nuclear decays per unit time.'),
    formula: 'A = dN/dt = λN,  T½ = ln2/λ',
    unit: 'Bq = s⁻¹',
    old: '1 Ci = 3.7·10¹⁰ Bq'
  },
  {
    id: 'gammaConst',
    group: 'source',
    symbol: 'Γδ',
    name: t('Константа на мощността на въздушната керма', 'Air-kerma rate constant'),
    def: t('Мощността на въздушната керма на 1 m от точков източник с активност 1 Bq.', 'The air-kerma rate at 1 m from a point source of activity 1 Bq.'),
    formula: 'K̇ = Γδ·A / r²',
    unit: 'Gy·m²·Bq⁻¹·s⁻¹',
    old: t('напр. Co-60 ≈ 0,31 µGy·m²/(MBq·h)', 'e.g. Co-60 ≈ 0.31 µGy·m²/(MBq·h)')
  },
  {
    id: 'fluence',
    group: 'field',
    symbol: 'Φ',
    name: t('Флуенс на частиците', 'Particle fluence'),
    def: t('Брой частици, които преминават през сфера с напречно сечение da.', 'The number of particles crossing a sphere of cross-section da.'),
    formula: 'Φ = dN/da',
    unit: 'm⁻²',
    old: '—'
  },
  {
    id: 'fluenceRate',
    group: 'field',
    symbol: 'φ',
    name: t('Мощност на флуенса', 'Fluence rate'),
    def: t('Флуенс за единица време.', 'Fluence per unit time.'),
    formula: 'φ = dΦ/dt',
    unit: 'm⁻²·s⁻¹',
    old: '—'
  },
  {
    id: 'energyFluence',
    group: 'field',
    symbol: 'Ψ',
    name: t('Енергиен флуенс', 'Energy fluence'),
    def: t('Сумарна енергия на частиците (без масата на покой), преминали през сфера с напречно сечение da.', 'The radiant energy (excluding rest mass) crossing a sphere of cross-section da.'),
    formula: 'Ψ = dR/da;  Ψ = Φ·E (mono-E)',
    unit: 'J·m⁻²',
    old: '—'
  },
  {
    id: 'mu',
    group: 'interaction',
    symbol: 'μ, μ/ρ',
    name: t('Линеен и масов коефициент на отслабване', 'Linear and mass attenuation coefficient'),
    def: t('Вероятност фотон да взаимодейства на единица път (или на единица масова дебелина). Сума от фотоефект, Комптън, образуване на двойки и кохерентно разсейване.', 'The probability that a photon interacts per unit path (or mass thickness): the sum of photoelectric, Compton, pair production and coherent scattering.'),
    formula: 'I = I₀·e^(−μx),  HVL = ln2/μ',
    unit: 'm⁻¹;  m²·kg⁻¹',
    old: 'cm⁻¹;  cm²/g'
  },
  {
    id: 'muTr',
    group: 'interaction',
    symbol: 'μtr/ρ, μen/ρ',
    name: t('Масов коефициент на пренос и на поглъщане на енергия', 'Mass energy-transfer and energy-absorption coefficients'),
    def: t('Каква част от енергията на фотоните се предава на заредени частици (μtr) и каква остава локално, след като се извади спирачното лъчение (μen).', 'The fraction of photon energy transferred to charged particles (μtr), and the part kept locally once bremsstrahlung is removed (μen).'),
    formula: 'μen/ρ = (μtr/ρ)·(1 − g)',
    unit: 'm²·kg⁻¹',
    old: 'cm²/g'
  },
  {
    id: 'stopping',
    group: 'interaction',
    symbol: 'S/ρ',
    name: t('Масова спирателна способност', 'Mass stopping power'),
    def: t('Загуба на енергия на заредена частица на единица масова дебелина: колизионна (йонизация, възбуждане) и радиационна (спирачно лъчение).', 'The energy loss of a charged particle per unit mass thickness: collisional (ionisation, excitation) plus radiative (bremsstrahlung).'),
    formula: 'S/ρ = (1/ρ)·dE/dl = Scol/ρ + Srad/ρ',
    unit: 'J·m²·kg⁻¹',
    old: 'MeV·cm²/g'
  },
  {
    id: 'let',
    group: 'interaction',
    symbol: 'LΔ (LET)',
    name: t('Линейно предаване на енергия', 'Linear energy transfer'),
    def: t('Локално оставена енергия на единица дължина на трека. Ниско LET: фотони и електрони. Високо LET: α частици, неутрони, тежки йони. От LET зависи биологичният ефект (RBE).', 'Energy deposited locally per unit track length. Low LET: photons, electrons; high LET: α particles, neutrons, heavy ions. LET drives the biological effect (RBE).'),
    formula: 'LΔ = dEΔ/dl',
    unit: 'keV/µm',
    old: '—'
  },
  {
    id: 'w',
    group: 'interaction',
    symbol: 'W',
    name: t('Средна енергия за образуване на йонна двойка', 'Mean energy per ion pair'),
    def: t('Средната енергия, нужна за образуване на една йонна двойка в газ. За сух въздух е около 33,97 eV, затова W/e = 33,97 J/C.', 'The mean energy spent to create one ion pair in a gas; about 33.97 eV in dry air, so W/e = 33.97 J/C.'),
    formula: 'W_air/e = 33.97 J/C',
    unit: 'eV;  J/C',
    old: '—'
  },
  {
    id: 'kerma',
    group: 'dose',
    symbol: 'K',
    name: t('Керма (KERMA)', 'Kerma (KERMA)'),
    def: t('Kinetic Energy Released per unit MAss: кинетичната енергия, предадена от незаредени частици (фотони, неутрони) на заредени в единица маса. Мери се в точката на взаимодействие, а не там, където енергията се поглъща.', 'Kinetic Energy Released per unit MAss: the kinetic energy transferred from uncharged particles (photons, neutrons) to charged particles in a unit mass – counted where the interaction happens, not where the energy is absorbed.'),
    formula: 'K = dĒtr/dm = Ψ·(μtr/ρ) = Kcol + Krad',
    unit: 'Gy = J/kg',
    old: '1 rad = 0,01 Gy'
  },
  {
    id: 'kcol',
    group: 'dose',
    symbol: 'Kcol',
    name: t('Колизионна керма', 'Collision kerma'),
    def: t('Частта от кермата, изразходвана за йонизация и възбуждане. Не включва енергията, отнесена от спирачното лъчение (дял g).', 'The part of kerma spent on ionisation and excitation, without the energy carried away by bremsstrahlung (fraction g).'),
    formula: 'Kcol = Ψ·(μen/ρ) = K·(1 − g)',
    unit: 'Gy',
    old: t('g ≈ 0,003 за Co-60 във въздух', 'g ≈ 0.003 for Co-60 in air')
  },
  {
    id: 'exposure',
    group: 'dose',
    symbol: 'X',
    name: t('Експозиция (експозиционна доза)', 'Exposure'),
    def: t('Заряд на йоните с един знак, образувани във въздух на единица маса, когато всички освободени електрони се спрат във въздуха. Определена е само за фотони във въздух.', 'The charge of ions of one sign produced in air per unit mass when all liberated electrons stop in air. Defined only for photons in air.'),
    formula: 'X = dQ/dm = Kcol,air·(e/W_air)',
    unit: 'C/kg',
    old: t('1 R = 2,58·10⁻⁴ C/kg ≈ 8,76 mGy въздушна керма', '1 R = 2.58·10⁻⁴ C/kg ≈ 8.76 mGy air kerma')
  },
  {
    id: 'dose',
    group: 'dose',
    symbol: 'D',
    name: t('Погълната доза', 'Absorbed dose'),
    def: t('Средна енергия, предадена от йонизиращото лъчение на веществото в единица маса. Основната физична величина в лъчетерапията.', 'The mean energy imparted by ionising radiation to matter per unit mass – the key physical quantity in radiotherapy.'),
    formula: 'D = dε̄/dm',
    unit: 'Gy = J/kg',
    old: '1 rad = 0,01 Gy'
  },
  {
    id: 'doseRate',
    group: 'dose',
    symbol: 'Ḋ',
    name: t('Мощност на дозата', 'Dose rate'),
    def: t('Погълната доза за единица време. Линейните ускорители работят с около 6–24 Gy/min, а в радиационната защита се използва µSv/h.', 'Absorbed dose per unit time. Linacs run at about 6–24 Gy/min; radiation protection uses µSv/h.'),
    formula: 'Ḋ = dD/dt',
    unit: 'Gy/s',
    old: 'Gy/min, cGy/MU, µSv/h'
  },
  {
    id: 'cema',
    group: 'dose',
    symbol: 'C',
    name: t('Цема (CEMA)', 'Cema (CEMA)'),
    def: t('Converted Energy per unit MAss: аналог на кермата за заредени частици. Енергията, загубена от тях при сблъсъци в единица маса (без вторичните електрони).', 'Converted Energy per unit MAss: the kerma analogue for charged particles – energy they lose in collisions per unit mass (excluding secondary electrons).'),
    formula: 'C = dEc/dm = Φ·(Sel/ρ)',
    unit: 'Gy',
    old: '—'
  },
  {
    id: 'cpe',
    group: 'dose',
    symbol: 'CPE',
    name: t('Равновесие на заредените частици', 'Charged particle equilibrium'),
    def: t('Когато всеки електрон, който напуска малък обем, се заменя от еднакъв електрон, който влиза. Тогава D = Kcol. При мегаволтови снопове CPE се постига след зоната на натрупване (dmax). По-дълбоко има само преходно равновесие: D = β·Kcol, β > 1.', 'When every electron leaving a small volume is replaced by an identical one entering it, D = Kcol. In megavoltage beams CPE is reached after the build-up region (dmax); deeper there is only transient equilibrium: D = β·Kcol, β > 1.'),
    formula: 'CPE: D = Kcol;  TCPE: D = β·Kcol',
    unit: '—',
    old: '—'
  },
  {
    id: 'equivalent',
    group: 'protection',
    symbol: 'H_T',
    name: t('Еквивалентна доза', 'Equivalent dose'),
    def: t('Средната погълната доза в орган или тъкан, умножена по тегловния фактор на лъчението w_R. Отчита, че α частиците и неутроните увреждат повече от фотоните.', 'The mean absorbed dose in an organ or tissue multiplied by the radiation weighting factor w_R – α particles and neutrons do more harm than photons.'),
    formula: 'H_T = Σ_R w_R·D_T,R',
    unit: 'Sv = J/kg',
    old: '1 rem = 0,01 Sv'
  },
  {
    id: 'effective',
    group: 'protection',
    symbol: 'E',
    name: t('Ефективна доза', 'Effective dose'),
    def: t('Сума от еквивалентните дози в органите, умножени по тегловните им фактори w_T. Мери общия стохастичен риск за „референтен човек“. Не е за отделен пациент.', 'The sum of organ equivalent doses times their tissue weighting factors w_T – an overall stochastic-risk measure for a reference person, not for an individual patient.'),
    formula: 'E = Σ_T w_T·H_T,  Σ w_T = 1',
    unit: 'Sv',
    old: '1 rem = 0,01 Sv'
  },
  {
    id: 'committed',
    group: 'protection',
    symbol: 'E(50), H_T(50)',
    name: t('Очаквана (ангажирана) доза', 'Committed dose'),
    def: t('Дозата, която тялото ще получи от инкорпориран радионуклид: за 50 години при възрастни и до 70-годишна възраст при деца.', 'The dose the body will receive from an incorporated radionuclide – over 50 years for adults and up to age 70 for children.'),
    formula: 'E(τ) = ∫ Ė(t) dt  (t₀ → t₀ + τ)',
    unit: 'Sv',
    old: '—'
  },
  {
    id: 'collective',
    group: 'protection',
    symbol: 'S',
    name: t('Колективна ефективна доза', 'Collective effective dose'),
    def: t('Сума от ефективните дози на всички облъчени хора. Използва се за сравняване и оптимизиране на практики, не за оценка на риска.', 'The sum of the effective doses of everyone exposed – used to compare and optimise practices, not to estimate risk.'),
    formula: 'S = Σ Eᵢ·Nᵢ',
    unit: 'man·Sv',
    old: '—'
  },
  {
    id: 'doseEquivalent',
    group: 'operational',
    symbol: 'H = Q·D',
    name: t('Дозов еквивалент', 'Dose equivalent'),
    def: t('Погълната доза в точка, умножена по качествения фактор Q(L). Q зависи от LET. Основа на операционните величини.', 'Absorbed dose at a point times the quality factor Q(L), which depends on LET – the basis of the operational quantities.'),
    formula: 'H = Q·D',
    unit: 'Sv',
    old: '—'
  },
  {
    id: 'ambient',
    group: 'operational',
    symbol: 'H*(10)',
    name: t('Амбиентен дозов еквивалент', 'Ambient dose equivalent'),
    def: t('Измерва се с уреди за мониторинг на работните места: дозовият еквивалент на 10 mm дълбочина в сферата на ICRU. Консервативна оценка на ефективната доза.', 'Used for area monitoring: the dose equivalent at 10 mm depth in the ICRU sphere – a conservative estimate of effective dose.'),
    formula: 'H*(10)',
    unit: 'Sv',
    old: '—'
  },
  {
    id: 'personal',
    group: 'operational',
    symbol: 'Hp(10), Hp(0,07), Hp(3)',
    name: t('Индивидуален дозов еквивалент', 'Personal dose equivalent'),
    def: t('Мери се с личния дозиметър на тялото. Hp(10) е на 10 mm дълбочина и оценява ефективната доза. Hp(0,07) е за кожата, а Hp(3) – за лещата на окото.', 'Measured by a personal dosimeter worn on the body: Hp(10) at 10 mm depth estimates effective dose, Hp(0.07) is for skin and Hp(3) for the eye lens.'),
    formula: 'Hp(d)',
    unit: 'Sv',
    old: '—'
  },
  {
    id: 'braggGray',
    group: 'theory',
    symbol: 'Bragg–Gray',
    name: t('Теория на Браг–Грей', 'Bragg–Gray cavity theory'),
    def: t('Малка газова кухина в среда не нарушава флуенса на електроните. Тогава дозата в средата е равна на дозата в газа, умножена по отношението на масовите спирателни способности.', 'A small gas cavity does not disturb the electron fluence in the medium, so the medium dose equals the gas dose times the ratio of mass stopping powers.'),
    formula: 'D_med = (Q/m)·(W/e)·(S̄/ρ)_med,gas',
    unit: 'Gy',
    old: t('s_w,air ≈ 1,13 за Co-60', 's_w,air ≈ 1.13 for Co-60')
  },
  {
    id: 'trs398',
    group: 'theory',
    symbol: 'D_w,Q',
    name: t('Доза във вода по TRS-398', 'Dose to water per TRS-398'),
    def: t('Референтна дозиметрия с йонизационна камера, калибрирана в доза във вода. Показанието се коригира за температура и налягане, полярност и рекомбинация, както и за разликата между качеството на снопа и Co-60.', 'Reference dosimetry with an ionisation chamber calibrated in dose to water: the reading is corrected for temperature and pressure, polarity and recombination, and the difference between the beam quality and Co-60.'),
    formula: 'D_w,Q = M_Q·N_D,w,Q₀·k_Q,Q₀',
    unit: 'Gy',
    old: 'k_TP = (273.2 + T)/(273.2 + 20) · 101.325/P'
  }
]
export const quantityById = Object.fromEntries(QUANTITIES.map((q) => [q.id, q]))

/** The chain from source to risk (for the interactive flow). */
export const CHAIN = ['activity', 'fluence', 'kerma', 'dose', 'equivalent', 'effective']

/** Radiation weighting factors (ICRP 103). */
export const WR = [
  { id: 'photons', name: t('Фотони (рентген, γ)', 'Photons (X, γ)'), w: 1 },
  { id: 'electrons', name: t('Електрони, мюони (β)', 'Electrons, muons (β)'), w: 1 },
  { id: 'protons', name: t('Протони, заредени пиони', 'Protons, charged pions'), w: 2 },
  { id: 'alpha', name: t('α частици, тежки йони, фрагменти', 'α particles, heavy ions, fragments'), w: 20 },
  { id: 'neutrons', name: t('Неутрони (зависи от енергията)', 'Neutrons (energy-dependent)'), w: 'f(Eₙ): 2,5–20' }
]

/** Tissue weighting factors (ICRP 103). */
export const WT = [
  { id: 'marrow', name: t('Червен костен мозък', 'Red bone marrow'), w: 0.12 },
  { id: 'colon', name: t('Дебело черво', 'Colon'), w: 0.12 },
  { id: 'lung', name: t('Бял дроб', 'Lung'), w: 0.12 },
  { id: 'stomach', name: t('Стомах', 'Stomach'), w: 0.12 },
  { id: 'breast', name: t('Гърда', 'Breast'), w: 0.12 },
  { id: 'remainder', name: t('Останали тъкани (13)', 'Remainder tissues (13)'), w: 0.12 },
  { id: 'gonads', name: t('Гонади', 'Gonads'), w: 0.08 },
  { id: 'bladder', name: t('Пикочен мехур', 'Bladder'), w: 0.04 },
  { id: 'oesophagus', name: t('Хранопровод', 'Oesophagus'), w: 0.04 },
  { id: 'liver', name: t('Черен дроб', 'Liver'), w: 0.04 },
  { id: 'thyroid', name: t('Щитовидна жлеза', 'Thyroid'), w: 0.04 },
  { id: 'boneSurface', name: t('Костни повърхности', 'Bone surface'), w: 0.01 },
  { id: 'brain', name: t('Мозък', 'Brain'), w: 0.01 },
  { id: 'salivary', name: t('Слюнчени жлези', 'Salivary glands'), w: 0.01 },
  { id: 'skin', name: t('Кожа', 'Skin'), w: 0.01 }
]
export const wtById = Object.fromEntries(WT.map((x) => [x.id, x.w]))

/** Unit relations used by the converter. */
export const R_TO_CKG = 2.58e-4
export const W_AIR = 33.97 // J/C
export const AIRKERMA_PER_R = R_TO_CKG * W_AIR // Gy (≈ 8.76 mGy)
export const CI_TO_BQ = 3.7e10

// ─────────────────────────────────────────────────────────────
// Instruments
// ─────────────────────────────────────────────────────────────
export const DETECTOR_GROUPS = [
  { id: 'gas', name: t('Газонапълнени', 'Gas-filled') },
  { id: 'solid', name: t('Твърдотелни', 'Solid-state') },
  { id: 'passive', name: t('Пасивни (интегриращи)', 'Passive (integrating)') },
  { id: 'absolute', name: t('Абсолютни (първични)', 'Absolute (primary)') }
]

export const DETECTORS = [
  {
    id: 'freeAir',
    group: 'gas',
    model: 'gas',
    name: t('Йонизационна камера със свободен въздух', 'Free-air ionisation chamber'),
    principle: t('Сноп рентгенови лъчи минава между две плочи във въздух. Събира се зарядът от точно определен обем. Не зависи от материала на стените, защото няма стени в снопа.', 'An X-ray beam passes between two plates in air and the charge from a precisely defined volume is collected; there are no walls in the beam, so wall material does not matter.'),
    use: t('Първичен еталон за експозиция и въздушна керма за рентгенови лъчи до около 300 kV', 'Primary standard for exposure and air kerma of X-rays up to about 300 kV'),
    pros: t('Абсолютно измерване', 'Absolute measurement'),
    cons: t('Голяма е и не става за мегаволтови снопове', 'Large; unusable for megavoltage beams')
  },
  {
    id: 'farmer',
    group: 'gas',
    model: 'gas',
    name: t('Цилиндрична (Farmer) йонизационна камера 0,6 cm³', 'Cylindrical (Farmer) ionisation chamber, 0.6 cm³'),
    principle: t('Въздушна кухина с графитна стена и централен електрод. Работи в областта на насищане: събира всички йони без газово усилване. Показанието е заряд в nC.', 'An air cavity with a graphite wall and a central electrode, run in the saturation region: all ions are collected with no gas gain. The reading is charge in nC.'),
    use: t('Референтна (абсолютна) дозиметрия на фотонни снопове по TRS-398', 'Reference (absolute) dosimetry of photon beams per TRS-398'),
    pros: t('Стабилна, точна (±0,5 %), калибрира се в доза във вода', 'Stable, accurate (±0.5 %), calibrated in dose to water'),
    cons: t('Нужни са корекции k_TP, k_pol, k_s. Голяма е за малки полета', 'Needs k_TP, k_pol, k_s corrections; too big for small fields')
  },
  {
    id: 'parallel',
    group: 'gas',
    model: 'gas',
    name: t('Плоско-паралелна камера (Roos, Markus)', 'Plane-parallel chamber (Roos, Markus)'),
    principle: t('Тънка въздушна междина между два плоски електрода с тънък входен прозорец.', 'A thin air gap between two flat electrodes with a thin entrance window.'),
    use: t('Електронни снопове, повърхностна доза и зона на натрупване', 'Electron beams, surface dose and the build-up region'),
    pros: t('Точно ефективно място на измерване, малко смущение', 'Well-defined point of measurement, little perturbation'),
    cons: t('Чувствителна е към полярност', 'Sensitive to polarity')
  },
  {
    id: 'well',
    group: 'gas',
    model: 'gas',
    name: t('Кладенчова камера / калибратор на активност', 'Well chamber / activity calibrator'),
    principle: t('Йонизационна камера с форма на кладенец, която почти изцяло обгражда източника.', 'A re-entrant ionisation chamber that almost completely surrounds the source.'),
    use: t('Активност на радиофармацевтици (нуклеарна медицина), сила на източници за брахитерапия (Ir-192)', 'Activity of radiopharmaceuticals (nuclear medicine), brachytherapy source strength (Ir-192)'),
    pros: t('Почти 4π геометрия, бърза и повторяема', 'Nearly 4π geometry, quick and repeatable'),
    cons: t('Зависи от геометрията на флакона или спринцовката', 'Depends on vial or syringe geometry')
  },
  {
    id: 'proportional',
    group: 'gas',
    model: 'gas',
    name: t('Пропорционален брояч', 'Proportional counter'),
    principle: t('При по-високо напрежение близо до тънкия анод се развива лавина (газово усилване 10–10⁴). Импулсът е пропорционален на първоначалната йонизация.', 'At higher voltage an avalanche forms near the thin anode (gas gain 10–10⁴); the pulse is proportional to the initial ionisation.'),
    use: t('Разграничаване на α от β, мониторинг на замърсяване, неутрони (BF₃, ³He)', 'Telling α from β, contamination monitoring, neutrons (BF₃, ³He)'),
    pros: t('Дава информация за енергията и типа частица', 'Gives energy and particle-type information'),
    cons: t('Нужно е много стабилно високо напрежение', 'Needs a very stable high voltage')
  },
  {
    id: 'gm',
    group: 'gas',
    model: 'gas',
    name: t('Гайгер–Мюлеров брояч', 'Geiger–Müller counter'),
    principle: t('Всяка частица, създала дори една йонна двойка, предизвиква разряд по цялата дължина на анода. Импулсът е еднакъв за всички частици. Гасящ газ прекратява разряда. Мъртво време около 100 µs.', 'Any particle that makes even one ion pair triggers a discharge along the whole anode; every pulse is the same size. A quench gas stops the discharge; dead time is about 100 µs.'),
    use: t('Търсене на замърсяване, ръчни радиометри, аварийни уреди', 'Contamination surveys, hand-held survey meters, emergency instruments'),
    pros: t('Много чувствителен, евтин, голям сигнал', 'Very sensitive, cheap, large signal'),
    cons: t('Не мери енергия. Мъртвото време изкривява високите скорости на броене. Не е точен дозиметър', 'No energy information; dead time distorts high count rates; not an accurate dosimeter')
  },
  {
    id: 'nai',
    group: 'solid',
    model: 'scint',
    name: t('Сцинтилационен детектор NaI(Tl) + ФЕУ', 'NaI(Tl) scintillation detector + PMT'),
    principle: t('Гама квантът поражда светлинна светкавица в кристала. Фотоелектронният умножител (ФЕУ) я превръща в електрони и ги умножава по динодите (≈ 10⁶ пъти). Амплитудата е пропорционална на енергията.', 'A gamma ray makes a light flash in the crystal; the photomultiplier (PMT) turns it into electrons and multiplies them along the dynodes (≈ 10⁶ times). The amplitude is proportional to energy.'),
    use: t('Гама спектрометрия, гама камери, PET (LSO/BGO), радиометри', 'Gamma spectrometry, gamma cameras, PET (LSO/BGO), survey meters'),
    pros: t('Висока ефективност за γ, дава спектър', 'High γ efficiency, gives a spectrum'),
    cons: t('Умерена енергийна разделителна способност (≈ 7 % при 662 keV)', 'Moderate energy resolution (≈ 7 % at 662 keV)')
  },
  {
    id: 'plastic',
    group: 'solid',
    model: 'scint',
    name: t('Пластмасов сцинтилатор (сцинтилационно влакно)', 'Plastic scintillator (scintillation fibre)'),
    principle: t('Пластмасата е почти тъканно-еквивалентна и свети при облъчване. Светлината се отвежда по оптично влакно.', 'Nearly tissue-equivalent plastic glows under irradiation; the light is carried away by an optical fibre.'),
    use: t('Дозиметрия на малки полета, in vivo', 'Small-field dosimetry, in vivo'),
    pros: t('Водно-еквивалентен, малък, независим от енергията', 'Water-equivalent, small, energy-independent'),
    cons: t('Черенковото лъчение в кабела трябва да се коригира', 'Cherenkov light in the cable must be corrected')
  },
  {
    id: 'diode',
    group: 'solid',
    model: 'semi',
    name: t('Силициев диод', 'Silicon diode'),
    principle: t('Лъчението създава двойки електрон–дупка в обеднения p–n слой (≈ 3,6 eV на двойка, десет пъти по-малко от газ). Затова е около 18 000 пъти по-чувствителен от камера със същия обем.', 'Radiation creates electron–hole pairs in the depleted p–n layer (≈ 3.6 eV per pair, ten times less than a gas), so it is about 18 000 times more sensitive than a chamber of the same volume.'),
    use: t('Профили и малки полета, in vivo дозиметрия на пациента', 'Profiles and small fields, in vivo patient dosimetry'),
    pros: t('Малък, бърз, чувствителен, без захранващо напрежение', 'Small, fast, sensitive, no bias voltage'),
    cons: t('Зависи от енергията, температурата и мощността на дозата. Уврежда се с натрупаната доза', 'Depends on energy, temperature and dose rate; degrades with accumulated dose')
  },
  {
    id: 'hpge',
    group: 'solid',
    model: 'semi',
    name: t('Германиев детектор с висока чистота (HPGe)', 'High-purity germanium detector (HPGe)'),
    principle: t('Полупроводник с много малка ширина на забранената зона. Трябва да се охлажда с течен азот, за да няма термичен шум.', 'A semiconductor with a very narrow band gap; it must be cooled with liquid nitrogen to suppress thermal noise.'),
    use: t('Спектрометрия с висока разделителна способност, идентификация на радионуклиди', 'High-resolution spectrometry, identifying radionuclides'),
    pros: t('Отлична енергийна разделителна способност (≈ 0,2 % при 1,33 MeV)', 'Excellent energy resolution (≈ 0.2 % at 1.33 MeV)'),
    cons: t('Скъп, изисква охлаждане', 'Expensive, needs cooling')
  },
  {
    id: 'diamond',
    group: 'solid',
    model: 'semi',
    name: t('Диамантен детектор / MOSFET', 'Diamond detector / MOSFET'),
    principle: t('Синтетичният диамант (Z = 6) е почти тъканно-еквивалентен и има много малък чувствителен обем. MOSFET мери промяната на праговото напрежение на транзистора.', 'Synthetic diamond (Z = 6) is nearly tissue-equivalent with a tiny sensitive volume; a MOSFET measures the shift in the transistor threshold voltage.'),
    use: t('Малки полета (стереотаксия), in vivo', 'Small fields (stereotaxy), in vivo'),
    pros: t('Висока пространствена разделителна способност', 'High spatial resolution'),
    cons: t('Цена (диамант), ограничен живот (MOSFET)', 'Cost (diamond), limited lifetime (MOSFET)')
  },
  {
    id: 'tld',
    group: 'passive',
    model: 'tld',
    name: t('Термолуминесцентен дозиметър (TLD, LiF:Mg,Ti)', 'Thermoluminescent dosimeter (TLD, LiF:Mg,Ti)'),
    principle: t('Лъчението вкарва електрони в „капани“ в кристала. При нагряване те се освобождават и кристалът излъчва светлина. Площта под кривата на светене е пропорционална на дозата. След отгряване се използва отново.', 'Radiation traps electrons in the crystal; on heating they are released and the crystal emits light. The area under the glow curve is proportional to dose; after annealing it is reused.'),
    use: t('Лична дозиметрия (Hp(10), Hp(0,07)), одити на дозата, in vivo', 'Personal dosimetry (Hp(10), Hp(0.07)), dose audits, in vivo'),
    pros: t('Малък, без кабели, почти тъканно-еквивалентен (Zeff ≈ 8,2)', 'Small, wireless, nearly tissue-equivalent (Zeff ≈ 8.2)'),
    cons: t('Отчитането го нулира, резултатът не е веднага', 'Readout erases it; results are not immediate')
  },
  {
    id: 'osl',
    group: 'passive',
    model: 'tld',
    name: t('Оптически стимулирана луминесценция (OSL, Al₂O₃:C)', 'Optically stimulated luminescence (OSL, Al₂O₃:C)'),
    principle: t('Като TLD, но капаните се изпразват със светлина (зелен лазер или светодиод) вместо с нагряване.', 'Like TLD, but the traps are emptied by light (a green laser or LED) instead of heat.'),
    use: t('Лична дозиметрия (InLight, nanoDot), in vivo', 'Personal dosimetry (InLight, nanoDot), in vivo'),
    pros: t('Може да се отчита многократно, много чувствителен', 'Can be re-read; very sensitive'),
    cons: t('Чувствителен е към светлина преди отчитането', 'Sensitive to light before readout')
  },
  {
    id: 'film',
    group: 'passive',
    model: 'film',
    name: t('Радиохромен филм (EBT3/EBT4)', 'Radiochromic film (EBT3/EBT4)'),
    principle: t('Мономер в активния слой полимеризира при облъчване и филмът потъмнява без проявяване. Оптичната плътност се сканира и превръща в доза.', 'A monomer in the active layer polymerises under irradiation and the film darkens without processing; the optical density is scanned and converted to dose.'),
    use: t('Двумерни дозови разпределения, проверка на IMRT/VMAT планове, малки полета', '2D dose distributions, IMRT/VMAT plan verification, small fields'),
    pros: t('Под-милиметрова разделителна способност, почти тъканно-еквивалентен', 'Sub-millimetre resolution, nearly tissue-equivalent'),
    cons: t('Изисква калибровъчна крива и внимателно сканиране', 'Needs a calibration curve and careful scanning')
  },
  {
    id: 'epd',
    group: 'passive',
    model: 'semi',
    name: t('Електронен личен дозиметър (EPD)', 'Electronic personal dosimeter (EPD)'),
    principle: t('Малък полупроводников детектор с микропроцесор. Показва Hp(10) и мощността на дозата в реално време и подава аларма при праг.', 'A small semiconductor detector with a microprocessor that shows Hp(10) and dose rate in real time and alarms at a threshold.'),
    use: t('Работа в контролирана зона, интервенционална рентгенология, аварии', 'Work in controlled areas, interventional radiology, emergencies'),
    pros: t('Веднага показва дозата, има аларми', 'Immediate reading, alarms'),
    cons: t('Обикновено не е официален дозиметър за отчет', 'Usually not the dosimeter of record')
  },
  {
    id: 'calorimeter',
    group: 'absolute',
    model: 'calo',
    name: t('Калориметър (воден или графитен)', 'Calorimeter (water or graphite)'),
    principle: t('Мери повишаването на температурата: 1 Gy загрява водата само с около 0,24 mK (D = c·ΔT). Нужни са термистори и отлична термична изолация.', 'Measures the temperature rise: 1 Gy warms water by only about 0.24 mK (D = c·ΔT); it needs thermistors and excellent thermal insulation.'),
    use: t('Първичен еталон за погълната доза във вода в националните лаборатории', 'Primary standard of absorbed dose to water in national laboratories'),
    pros: t('Най-пряко измерване на енергията', 'The most direct measurement of energy'),
    cons: t('Сложен и бавен. Нужна е корекция за топлинния дефект', 'Complex, slow; needs a heat-defect correction')
  },
  {
    id: 'fricke',
    group: 'absolute',
    model: 'calo',
    name: t('Химичен дозиметър на Фрике', 'Fricke chemical dosimeter'),
    principle: t('Лъчението окислява Fe²⁺ до Fe³⁺ в разтвор на железен сулфат. Количеството Fe³⁺ се мери спектрофотометрично (G-стойност ≈ 1,6 µmol/J).', 'Radiation oxidises Fe²⁺ to Fe³⁺ in ferrous sulphate solution; Fe³⁺ is measured spectrophotometrically (G-value ≈ 1.6 µmol/J).'),
    use: t('Еталонна дозиметрия, сравнения', 'Reference dosimetry, intercomparisons'),
    pros: t('Воден разтвор – почти водно-еквивалентен', 'Aqueous – nearly water-equivalent'),
    cons: t('Нужни са високи дози (> 5 Gy) и чисти химикали', 'Needs high doses (> 5 Gy) and pure chemicals')
  }
]
export const detectorById = Object.fromEntries(DETECTORS.map((d) => [d.id, d]))

/** Matching challenge: task → best instrument. */
export const DETECTOR_TASKS = [
  { q: t('Абсолютно калибриране на 6 MV фотонен сноп във воден фантом', 'Absolute calibration of a 6 MV photon beam in a water phantom'), a: 'farmer' },
  { q: t('Търсене на радиоактивно замърсяване по работна маса', 'Searching a bench for radioactive contamination'), a: 'gm' },
  { q: t('Идентифициране на неизвестен радионуклид по линиите в γ-спектъра', 'Identifying an unknown radionuclide by its γ-spectrum lines'), a: 'hpge' },
  { q: t('Месечен официален отчет на дозата на рентгенов лаборант', 'The monthly dose-of-record of a radiographer'), a: 'tld' },
  { q: t('Двумерна проверка на IMRT план с под-милиметрова разделителна способност', 'A 2D IMRT plan check with sub-millimetre resolution'), a: 'film' },
  { q: t('Измерване на активността на ¹⁸F-FDG в спринцовка преди инжектиране', 'Measuring the ¹⁸F-FDG activity in a syringe before injection'), a: 'well' },
  { q: t('Дълбочинна доза на 9 MeV електронен сноп', 'The depth dose of a 9 MeV electron beam'), a: 'parallel' },
  { q: t('Първичен национален еталон за погълната доза във вода', 'The national primary standard of absorbed dose to water'), a: 'calorimeter' },
  { q: t('Профил на стереотаксично поле 1 × 1 cm', 'The profile of a 1 × 1 cm stereotactic field'), a: 'diamond' },
  { q: t('Аларма за мощността на дозата по време на интервенционална процедура', 'A dose-rate alarm during an interventional procedure'), a: 'epd' }
]

// ─────────────────────────────────────────────────────────────
// Phantom materials (approximate, for teaching)
// ─────────────────────────────────────────────────────────────
export const MATERIALS = [
  { id: 'water', name: t('Вода', 'Water'), rho: 1.0, rhoE: 1.0, zeff: 7.4, color: '#3a8fd6', note: t('Референтната среда по TRS-398. Евтина и универсална.', 'The TRS-398 reference medium; cheap and universal.') },
  { id: 'solidWater', name: t('Твърда вода (RW3, Plastic Water)', 'Solid water (RW3, Plastic Water)'), rho: 1.045, rhoE: 1.01, zeff: 7.5, color: '#e8dcc0', note: t('Пластмасови плочи, еквивалентни на вода в мегаволтови снопове. Удобни за филм и камера.', 'Plastic slabs equivalent to water in megavoltage beams; handy for film and chamber.') },
  { id: 'pmma', name: t('PMMA (плексиглас)', 'PMMA (Perspex)'), rho: 1.19, rhoE: 1.16, zeff: 6.5, color: '#bfe6ec', note: t('Прозрачен и евтин, но по-плътен от водата. Нужно е мащабиране на дълбочината.', 'Transparent and cheap but denser than water; depths must be scaled.') },
  { id: 'polystyrene', name: t('Полистирен', 'Polystyrene'), rho: 1.05, rhoE: 1.02, zeff: 5.7, color: '#f4f1ea', note: t('Близък до водата в мегаволтовия диапазон.', 'Close to water in the megavoltage range.') },
  { id: 'lung', name: t('Белодробен еквивалент (LN-300, корк)', 'Lung equivalent (LN-300, cork)'), rho: 0.3, rhoE: 0.29, zeff: 7.5, color: '#ffc6d3', note: t('Ниска плътност – по-малко отслабване, но и загуба на електронно равновесие при високи енергии.', 'Low density – less attenuation, but loss of electronic equilibrium at high energies.') },
  { id: 'bone', name: t('Костен еквивалент (SB3)', 'Bone equivalent (SB3)'), rho: 1.82, rhoE: 1.69, zeff: 12.3, color: '#f2e6c9', note: t('Висока плътност – повече отслабване и сянка зад костта.', 'High density – more attenuation and a shadow behind the bone.') }
]
export const materialById = Object.fromEntries(MATERIALS.map((m) => [m.id, m]))

export const PHANTOM_TYPES = [
  { id: 'tank', name: t('Воден фантом със сканираща система', 'Scanning water phantom'), text: t('Резервоар ≈ 60 × 50 × 50 cm с моторизирана система, която движи камерата в 3D. Снима PDD, профили, изходни фактори.', 'A ≈ 60 × 50 × 50 cm tank with a motorised system that moves the chamber in 3D: PDDs, profiles, output factors.') },
  { id: 'slab', name: t('Плочков фантом', 'Slab phantom'), text: t('Пластини от твърда вода с гнездо за камера или филм. Бърз ежедневен контрол на дозата.', 'Solid-water slabs with a chamber or film slot – quick daily output checks.') },
  { id: 'anthro', name: t('Антропоморфен фантом (Alderson RANDO, CIRS)', 'Anthropomorphic phantom (Alderson RANDO, CIRS)'), text: t('Изрязано на срезове „тяло“ с истински скелет и белодробна тъкан. В отворите се поставят TLD или филм за проверка на цялостно лечение.', 'A sliced “body” with a real skeleton and lung tissue; TLDs or film go into its holes to verify a whole treatment.') },
  { id: 'qa', name: t('QA фантоми (решетка от детектори, цилиндрични)', 'QA phantoms (detector arrays, cylindrical)'), text: t('Масиви от камери или диоди (2D/3D) за проверка на индивидуалните планове на пациентите преди лечение.', 'Arrays of chambers or diodes (2D/3D) to verify individual patient plans before treatment.') }
]
