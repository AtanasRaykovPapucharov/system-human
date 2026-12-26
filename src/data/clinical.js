import { t, L } from './helpers'

// ─────────────────────────────────────────────────────────────
// Diagnostic tests and imaging physics.
// Typical adult effective doses (mSv) follow the ACR/RSNA RadiologyInfo
// dose tables and the MSD Manual; natural background ≈ 3 mSv a year.
// ─────────────────────────────────────────────────────────────
export const BACKGROUND_MSV_YEAR = 3

export const tests = [
  {
    id: 'xray',
    kind: 'imaging',
    icon: 'sym_r_radiology',
    name: t('Рентгенография', 'X-ray radiography'),
    ionizing: true,
    dose: { value: 0.1, label: t('гръден кош ≈ 0,1 mSv (≈ 10 дни естествен фон); крайник ≈ 0,001 mSv', 'chest ≈ 0.1 mSv (≈ 10 days of background); limb ≈ 0.001 mSv') },
    principle: t(
      'Рентгеновите лъчи са йонизиращо електромагнитно лъчение. Различните тъкани ги поглъщат различно: костите, с висок атомен номер и плътност, поглъщат много и изглеждат бели, а въздухът почти нищо и изглежда черен.',
      'X-rays are ionising electromagnetic radiation. Tissues absorb them differently: bone, dense and with a high atomic number, absorbs a lot and looks white, while air absorbs almost nothing and looks black.'
    ),
    uses: L(['Счупвания и стави', 'Fractures and joints'], ['Белите дробове – пневмония', 'Lungs – pneumonia'], ['Гръбначен стълб – сколиоза', 'Spine – scoliosis'])
  },
  {
    id: 'ct',
    kind: 'imaging',
    icon: 'sym_r_view_in_ar',
    name: t('Компютърна томография (КТ)', 'Computed tomography (CT)'),
    ionizing: true,
    dose: { value: 7, label: t('глава ≈ 2 mSv; гръден кош ≈ 6–7 mSv; корем и таз ≈ 8–10 mSv', 'head ≈ 2 mSv; chest ≈ 6–7 mSv; abdomen and pelvis ≈ 8–10 mSv') },
    principle: t(
      'Рентгенова тръба и детектори се въртят около тялото. Компютър реконструира напречни срезове от стотици проекции. Плътността се измерва в единици на Хаунсфийлд: водата е 0 HU, въздухът −1000 HU.',
      'An X-ray tube and detectors rotate around the body and a computer reconstructs cross-sections from hundreds of projections. Density is measured in Hounsfield units: water is 0 HU, air −1000 HU.'
    ),
    uses: L(['Мозъчен инсулт – изключване на кръвоизлив', 'Stroke – ruling out a bleed'], ['Травми', 'Trauma'], ['Бъбречни камъни', 'Kidney stones'], ['Стадиране на тумори', 'Cancer staging'])
  },
  {
    id: 'mri',
    kind: 'imaging',
    icon: 'sym_r_neurology',
    name: t('Магнитен резонанс (ЯМР)', 'Magnetic resonance imaging (MRI)'),
    ionizing: false,
    dose: { value: 0, label: t('0 mSv – без йонизиращо лъчение', '0 mSv – no ionising radiation') },
    principle: t(
      'Силно магнитно поле (обикновено 1,5–3 T) подрежда протоните на водорода. Радиовълни ги извеждат от равновесие и при връщането си те излъчват сигнал. Времената на релаксация T1 и T2 са различни за всяка тъкан и създават контраста.',
      'A strong magnetic field (usually 1.5–3 T) aligns hydrogen protons. Radio waves knock them out of equilibrium and they emit a signal as they relax; the T1 and T2 relaxation times differ between tissues and create the contrast.'
    ),
    uses: L(['Главен и гръбначен мозък', 'Brain and spinal cord'], ['Множествена склероза', 'Multiple sclerosis'], ['Меки тъкани и стави', 'Soft tissue and joints']),
    caution: t('Внимание с метални импланти и някои пейсмейкъри.', 'Caution with metal implants and some pacemakers.')
  },
  {
    id: 'us',
    kind: 'imaging',
    icon: 'sym_r_graphic_eq',
    name: t('Ехография (ултразвук)', 'Ultrasound'),
    ionizing: false,
    dose: { value: 0, label: t('0 mSv – механични звукови вълни', '0 mSv – mechanical sound waves') },
    principle: t(
      'Пиезоелектричен трансдюсер изпраща звук с честота около 2–15 MHz и улавя ехото от границите между тъканите. Доплеровият ефект показва скоростта на кръвта. Въздухът и костите спират звука.',
      'A piezoelectric transducer sends sound at about 2–15 MHz and catches echoes from tissue boundaries; the Doppler effect shows blood speed. Air and bone block the sound.'
    ),
    uses: L(['Жлъчни камъни', 'Gallstones'], ['Бременност', 'Pregnancy'], ['Щитовидна жлеза, вени (Доплер)', 'Thyroid, veins (Doppler)'])
  },
  {
    id: 'pet',
    kind: 'imaging',
    icon: 'sym_r_blur_on',
    name: t('PET/CT', 'PET/CT'),
    ionizing: true,
    dose: { value: 25, label: t('≈ 25 mSv за цяло тяло (≈ 8 години фон)', '≈ 25 mSv whole body (≈ 8 years of background)') },
    principle: t(
      'Инжектира се позитронен излъчвател, най-често ¹⁸F-FDG (белязана глюкоза). Позитронът анихилира с електрон и излъчва два гама фотона по 511 keV в противоположни посоки. Детекторите ги регистрират едновременно. Туморите поемат повече глюкоза и светят.',
      'A positron emitter is injected, most often ¹⁸F-FDG (labelled glucose). The positron annihilates with an electron, giving two 511 keV gamma photons in opposite directions that detectors record in coincidence. Tumours take up more glucose and light up.'
    ),
    uses: L(['Стадиране на рак и лимфоми', 'Staging cancer and lymphoma'], ['Оценка на лечението', 'Checking response to treatment'])
  },
  {
    id: 'dexa',
    kind: 'imaging',
    icon: 'sym_r_skeleton',
    name: t('Костна денситометрия (DEXA)', 'Bone densitometry (DEXA)'),
    ionizing: true,
    dose: { value: 0.001, label: t('≈ 0,001 mSv – една от най-ниските дози', '≈ 0.001 mSv – one of the lowest doses') },
    principle: t(
      'Два рентгенови снопа с различна енергия минават през костта. От разликата в поглъщането се изчислява минералната плътност (T-score).',
      'Two X-ray beams of different energies pass through bone; the difference in absorption gives the mineral density (T-score).'
    ),
    uses: L(['Остеопороза', 'Osteoporosis'])
  },
  {
    id: 'mammo',
    kind: 'imaging',
    icon: 'sym_r_woman',
    name: t('Мамография', 'Mammography'),
    ionizing: true,
    dose: { value: 0.4, label: t('≈ 2 mGy средна жлезиста доза на проекция; ≈ 0,4 mSv ефективна доза за изследване (2 проекции на гърда)', '≈ 2 mGy mean glandular dose per view; ≈ 0.4 mSv effective dose per exam (2 views per breast)') },
    principle: t(
      'Рентгенография с ниско напрежение (около 24–32 kV) и аноди от молибден, родий или волфрам. Меките тъкани на гърдата се различават слабо и ниската енергия засилва фотоелектричния ефект и контраста. Компресията изтънява гърдата: намалява дозата и разсейването и разделя припокриващите се тъкани. Стандартните проекции са CC и MLO. Томосинтезата (DBT) прави псевдо-3D образ.',
      'X-ray imaging at low voltage (about 24–32 kV) with molybdenum, rhodium or tungsten anodes. Breast soft tissues differ only slightly, and the low energy boosts the photoelectric effect and the contrast. Compression thins the breast, lowering dose and scatter and separating overlapping tissue. Standard views are CC and MLO; tomosynthesis (DBT) gives a pseudo-3D image.'
    ),
    uses: L(['Скрининг за рак на гърдата', 'Breast cancer screening'], ['Микрокалцификати при DCIS', 'Microcalcifications in DCIS'], ['Оценка по BI-RADS 0–6', 'BI-RADS 0–6 assessment'])
  },
  {
    id: 'ecg',
    kind: 'test',
    icon: 'sym_r_ecg_heart',
    name: t('ЕКГ', 'ECG'),
    ionizing: false,
    principle: t(
      'Електроди по кожата записват електрическите потенциали, които сърцето създава при всеки удар: P вълна за предсърдията, QRS комплекс за камерите, T вълна за реполяризацията.',
      'Skin electrodes record the electrical potentials the heart creates with each beat: the P wave for the atria, the QRS complex for the ventricles, the T wave for repolarisation.'
    ),
    uses: L(['Инфаркт', 'Heart attack'], ['Аритмии', 'Arrhythmias'])
  },
  {
    id: 'eeg',
    kind: 'test',
    icon: 'sym_r_psychology',
    name: t('ЕЕГ', 'EEG'),
    ionizing: false,
    principle: t('Електроди по скалпа записват електрическата активност на мозъчната кора.', 'Scalp electrodes record the electrical activity of the cerebral cortex.'),
    uses: L(['Епилепсия', 'Epilepsy'], ['Нарушения на съня', 'Sleep disorders'])
  },
  {
    id: 'spirometry',
    kind: 'test',
    icon: 'sym_r_pulmonology',
    name: t('Спирометрия', 'Spirometry'),
    ionizing: false,
    principle: t('Пациентът издишва силно в апарат, който мери обема и скоростта на въздуха (FEV1, FVC).', 'The patient blows hard into a device that measures air volume and flow (FEV1, FVC).'),
    uses: L(['Астма', 'Asthma'], ['ХОББ', 'COPD'])
  },
  {
    id: 'labs',
    kind: 'test',
    icon: 'sym_r_labs',
    name: t('Кръвни и уринни изследвания', 'Blood and urine tests'),
    ionizing: false,
    principle: t('ПКК, биохимия, хормони, антитела и урина показват какво се случва в организма на молекулно ниво.', 'Full blood count, chemistry, hormones, antibodies and urine show what happens in the body at a molecular level.'),
    uses: L(['Диабет, щитовидна жлеза', 'Diabetes, thyroid'], ['Анемия', 'Anaemia'], ['Инфекции', 'Infections'])
  },
  {
    id: 'endoscopy',
    kind: 'test',
    icon: 'sym_r_gastroenterology',
    name: t('Ендоскопия / колоноскопия', 'Endoscopy / colonoscopy'),
    ionizing: false,
    principle: t('Гъвкава тръба с камера и светлина оглежда лигавицата отвътре и позволява вземане на биопсия.', 'A flexible tube with a camera and light looks at the lining from inside and allows a biopsy.'),
    uses: L(['Язва', 'Ulcer'], ['Колоректален рак', 'Colorectal cancer'])
  },
  {
    id: 'biopsy',
    kind: 'test',
    icon: 'sym_r_biotech',
    name: t('Биопсия / цитология', 'Biopsy / cytology'),
    ionizing: false,
    principle: t('Взема се малко тъкан или клетки и патолог ги изследва под микроскоп – окончателната диагноза за рак.', 'A small sample of tissue or cells is examined by a pathologist under a microscope – the definitive test for cancer.'),
    uses: L(['Меланом', 'Melanoma'], ['Рак на маточната шийка', 'Cervical cancer'], ['Рак на гърдата – core биопсия под ехографски контрол', 'Breast cancer – ultrasound-guided core biopsy'])
  },
  {
    id: 'hpv',
    kind: 'test',
    icon: 'sym_r_microbiology',
    name: t('HPV тест и цитонамазка', 'HPV test and smear (Pap) test'),
    ionizing: false,
    principle: t(
      'Взема се проба от маточната шийка. HPV ДНК тестът търси високорискови типове на вируса и СЗО го препоръчва като първи избор. Цитологията (тест на Папаниколау) търси абнормни клетки. При положителен резултат следва колпоскопия.',
      'A sample is taken from the cervix. The HPV DNA test looks for high-risk virus types and is WHO’s first-choice screening test; cytology (the Pap test) looks for abnormal cells. A positive result leads to colposcopy.'
    ),
    uses: L(['Скрининг за рак на маточната шийка', 'Cervical cancer screening'], ['Откриване на CIN', 'Detecting CIN'])
  },
  {
    id: 'colposcopy',
    kind: 'test',
    icon: 'sym_r_zoom_in',
    name: t('Колпоскопия', 'Colposcopy'),
    ionizing: false,
    principle: t(
      'Шийката се оглежда под увеличение след нанасяне на оцетна киселина. Абнормният епител побелява (ацетобял) и от него се взема прицелна биопсия.',
      'The cervix is examined under magnification after applying acetic acid; abnormal epithelium turns white (acetowhite) and a targeted biopsy is taken.'
    ),
    uses: L(['Оценка след положителен HPV тест', 'Work-up after a positive HPV test'], ['CIN и ранен рак', 'CIN and early cancer'])
  },
  {
    id: 'eye',
    kind: 'test',
    icon: 'sym_r_ophthalmology',
    name: t('Офталмологичен преглед', 'Eye examination'),
    ionizing: false,
    principle: t('Зрителна острота, очно дъно, измерване на вътреочното налягане (тонометрия).', 'Visual acuity, fundus examination, eye pressure measurement (tonometry).'),
    uses: L(['Късогледство', 'Myopia'], ['Катаракта, глаукома', 'Cataract, glaucoma'])
  },
  {
    id: 'audiometry',
    kind: 'test',
    icon: 'sym_r_hearing',
    name: t('Аудиометрия', 'Audiometry'),
    ionizing: false,
    principle: t('Тонове с различна честота и сила определят прага на чуване за всяко ухо.', 'Tones of different pitch and loudness find the hearing threshold of each ear.'),
    uses: L(['Загуба на слуха', 'Hearing loss'])
  },
  {
    id: 'exam',
    kind: 'test',
    icon: 'sym_r_stethoscope',
    name: t('Клиничен преглед', 'Clinical examination'),
    ionizing: false,
    principle: t('Анамнеза, оглед, палпация, аускултация, измерване на кръвното. Много диагнози се поставят точно така.', 'History, inspection, palpation, auscultation, blood pressure. Many diagnoses are made exactly this way.'),
    uses: L(['Мигрена, акне, тонзилит', 'Migraine, acne, tonsillitis'], ['Артериална хипертония', 'Hypertension'])
  }
]
export const testsById = Object.fromEntries(tests.map((x) => [x.id, x]))

// ─────────────────────────────────────────────────────────────
// Case parameters for the ER game: best first tests, vital-sign
// deviations, typical age and sex. Simplified for teaching.
// vitals keys: hr (/min), sys/dia (mmHg), spo2 (%), temp (°C), rr (/min), glu (mmol/L)
// ─────────────────────────────────────────────────────────────
export const cases = {
  osteoporosis: { tests: ['dexa'], age: [62, 84] },
  fracture: { tests: ['xray'], age: [12, 80], vitals: { hr: 96 } },
  scoliosis: { tests: ['xray'], age: [11, 16] },
  osteoarthritis: { tests: ['xray'], age: [55, 82] },
  muscle_strain: { tests: ['exam'], age: [17, 35] },
  muscular_dystrophy: { tests: ['labs'], age: [5, 11], sex: 'male' },
  myasthenia: { tests: ['labs'], age: [25, 65] },
  stroke: { tests: ['ct', 'mri'], age: [60, 85], vitals: { sys: 182, dia: 104 } },
  alzheimers: { tests: ['mri'], age: [70, 88] },
  parkinsons: { tests: ['exam'], age: [60, 82] },
  multiple_sclerosis: { tests: ['mri'], age: [20, 40] },
  epilepsy: { tests: ['eeg'], age: [8, 40] },
  sciatica: { tests: ['mri', 'exam'], age: [30, 58] },
  migraine: { tests: ['exam'], age: [16, 45] },
  concussion: { tests: ['exam', 'ct'], age: [12, 30] },
  diabetes_t1: { tests: ['labs'], age: [8, 25], vitals: { hr: 104, glu: 19.4 } },
  diabetes_t2: { tests: ['labs'], age: [45, 72], vitals: { glu: 11.8, sys: 142, dia: 88 } },
  hypothyroidism: { tests: ['labs'], age: [30, 62], vitals: { hr: 56, temp: 36.0 } },
  hyperthyroidism: { tests: ['labs'], age: [22, 50], vitals: { hr: 114, temp: 37.4 } },
  growth_disorders: { tests: ['labs', 'mri'], age: [8, 40] },
  cushing: { tests: ['labs'], age: [28, 55], vitals: { sys: 152, dia: 96, glu: 8.6 } },
  hypertension: { tests: ['exam'], age: [45, 72], vitals: { sys: 168, dia: 102 } },
  atherosclerosis: { tests: ['us', 'ct'], age: [55, 78], vitals: { sys: 148, dia: 90 } },
  heart_attack: { tests: ['ecg', 'labs'], age: [48, 78], vitals: { hr: 108, sys: 102, dia: 66, spo2: 95 } },
  arrhythmia: { tests: ['ecg'], age: [60, 84], vitals: { hr: 128, irregular: true } },
  varicose_veins: { tests: ['us'], age: [35, 68] },
  anemia: { tests: ['labs'], age: [18, 48], vitals: { hr: 104, sys: 108, dia: 68 } },
  asthma: { tests: ['spirometry'], age: [8, 40], vitals: { rr: 26, spo2: 93, hr: 110 } },
  pneumonia: { tests: ['xray'], age: [25, 80], vitals: { temp: 38.8, hr: 104, rr: 24, spo2: 92 } },
  copd: { tests: ['spirometry'], age: [55, 80], vitals: { spo2: 90, rr: 22 } },
  lung_cancer: { tests: ['ct', 'pet'], age: [55, 80] },
  influenza: { tests: ['exam', 'labs'], age: [10, 70], vitals: { temp: 39.1, hr: 100 } },
  gerd: { tests: ['exam', 'endoscopy'], age: [30, 62] },
  peptic_ulcer: { tests: ['endoscopy'], age: [30, 66] },
  hepatitis: { tests: ['labs'], age: [20, 55], vitals: { temp: 37.6 } },
  gallstones: { tests: ['us'], age: [35, 62], vitals: { hr: 96 } },
  appendicitis: { tests: ['us', 'ct'], age: [10, 35], vitals: { temp: 38.2, hr: 102 } },
  colorectal_cancer: { tests: ['endoscopy'], age: [50, 78] },
  celiac: { tests: ['labs', 'endoscopy'], age: [6, 40] },
  kidney_stones: { tests: ['ct', 'us'], age: [28, 58], vitals: { hr: 98, sys: 146, dia: 90 } },
  uti: { tests: ['labs'], age: [18, 60], sex: 'female', vitals: { temp: 37.7 } },
  ckd: { tests: ['labs'], age: [55, 82], vitals: { sys: 156, dia: 94 } },
  allergy: { tests: ['labs', 'exam'], age: [8, 45] },
  lymphoma: { tests: ['pet', 'biopsy'], age: [18, 70] },
  tonsillitis: { tests: ['exam'], age: [6, 25], vitals: { temp: 38.6, hr: 98 } },
  hiv: { tests: ['labs'], age: [20, 50] },
  mononucleosis: { tests: ['labs'], age: [15, 24], vitals: { temp: 38.4 } },
  melanoma: { tests: ['biopsy'], age: [30, 75] },
  acne: { tests: ['exam'], age: [13, 20] },
  psoriasis: { tests: ['exam'], age: [18, 60] },
  burns: { tests: ['exam'], age: [3, 65], vitals: { hr: 106 } },
  alopecia: { tests: ['exam'], age: [18, 48] },
  onychomycosis: { tests: ['exam', 'labs'], age: [30, 70] },
  myopia: { tests: ['eye'], age: [9, 25] },
  cataract: { tests: ['eye'], age: [62, 86] },
  glaucoma: { tests: ['eye'], age: [50, 80] },
  hearing_loss: { tests: ['audiometry'], age: [55, 85] },
  otitis: { tests: ['exam'], age: [3, 9], vitals: { temp: 38.1 } },
  pcos: { tests: ['us', 'labs'], age: [17, 35] },
  endometriosis: { tests: ['us', 'mri'], age: [20, 42] },
  cervical_cancer: { tests: ['colposcopy', 'biopsy'], age: [32, 60] },
  cin: { tests: ['hpv', 'colposcopy'], age: [25, 45] },
  breast_cancer: { tests: ['mammo', 'biopsy'], age: [45, 74] },
  dcis: { tests: ['mammo'], age: [45, 70] },
  lobular_breast_cancer: { tests: ['mammo', 'mri', 'biopsy'], age: [50, 75] },
  fibroadenoma: { tests: ['us'], age: [18, 34] },
  mastitis: { tests: ['exam', 'us'], age: [22, 36], vitals: { temp: 38.8, hr: 104 } },
  bph: { tests: ['us', 'exam'], age: [55, 80] },
  testicular_cancer: { tests: ['us'], age: [17, 36] }
}

export const NORMAL_VITALS = { hr: 74, sys: 122, dia: 78, spo2: 98, temp: 36.7, rr: 15 }

/** Normal ranges used to colour the monitor (simplified adult values). */
export const VITAL_RANGES = {
  hr: [55, 100],
  sys: [90, 139],
  dia: [60, 89],
  spo2: [95, 100],
  temp: [36.0, 37.4],
  rr: [12, 20],
  glu: [3.9, 7.8]
}

// Patient names (Bulgarian with English transliteration).
export const NAMES = {
  female: [
    ['Мария', 'Maria'],
    ['Елена', 'Elena'],
    ['Десислава', 'Desislava'],
    ['Йоана', 'Yoana'],
    ['Гергана', 'Gergana'],
    ['Николета', 'Nikoleta'],
    ['Радост', 'Radost'],
    ['Виктория', 'Viktoria'],
    ['Петя', 'Petya'],
    ['Стефка', 'Stefka']
  ],
  male: [
    ['Георги', 'Georgi'],
    ['Иван', 'Ivan'],
    ['Димитър', 'Dimitar'],
    ['Николай', 'Nikolay'],
    ['Александър', 'Aleksandar'],
    ['Стоян', 'Stoyan'],
    ['Мартин', 'Martin'],
    ['Борис', 'Boris'],
    ['Христо', 'Hristo'],
    ['Тодор', 'Todor']
  ],
  surnames: [
    ['Иванов', 'Ivanov'],
    ['Петров', 'Petrov'],
    ['Георгиев', 'Georgiev'],
    ['Димитров', 'Dimitrov'],
    ['Стоянов', 'Stoyanov'],
    ['Николов', 'Nikolov'],
    ['Колев', 'Kolev'],
    ['Маринов', 'Marinov'],
    ['Тодоров', 'Todorov'],
    ['Ангелов', 'Angelov']
  ]
}

/** Typical adult effective doses for the comparison chart (mSv). */
export const DOSE_SCALE = [
  { id: 'xr_limb', value: 0.001, name: t('Рентгенография на крайник', 'X-ray of a limb') },
  { id: 'dexa', value: 0.001, name: t('Костна денситометрия (DEXA)', 'Bone densitometry (DEXA)') },
  { id: 'xr_chest', value: 0.1, name: t('Рентгенография на гръден кош', 'Chest X-ray') },
  { id: 'mammo', value: 0.4, name: t('Мамография', 'Mammography') },
  { id: 'ct_head', value: 2, name: t('КТ на глава', 'Head CT') },
  { id: 'background', value: 3, name: t('Естествен фон за 1 година', 'Natural background, 1 year'), ref: true },
  { id: 'ct_chest', value: 7, name: t('КТ на гръден кош', 'Chest CT') },
  { id: 'ct_abd', value: 10, name: t('КТ на корем и таз', 'Abdomen & pelvis CT') },
  { id: 'petct', value: 25, name: t('PET/CT на цяло тяло', 'Whole-body PET/CT') }
]
