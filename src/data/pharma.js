import { t } from './helpers'

// Pharmaceutics & pharmacology – short, exact study cards (BG/EN).
// Doses and indications are general teaching information, not prescribing advice.

export const PHARMA = {
  id: 'pharma',
  color: '#3fd9b8',
  icon: 'sym_r_medication',
  sections: [
    {
      id: 'basics',
      name: t('Основи', 'Basics'),
      items: [
        {
          id: 'drug',
          title: t('Лекарство, активно и помощно вещество', 'Drug, active substance and excipient'),
          text: t('Лекарственият продукт съдържа активно вещество (API), което действа, и помощни вещества: пълнители, свързващи вещества, оцветители, консерванти. Помощните вещества определят разтварянето, стабилността и вкуса, но рядко са напълно „инертни“ – например лактоза или оцветители могат да предизвикат реакции.', 'A medicinal product holds an active pharmaceutical ingredient (API) that acts, plus excipients – fillers, binders, colours, preservatives. Excipients set dissolution, stability and taste, but are rarely completely “inert” – lactose or dyes can cause reactions.')
        },
        {
          id: 'inn',
          title: t('Международни непатентни наименования (INN)', 'International non-proprietary names (INN)'),
          text: t('Всяко активно вещество има едно международно име, а търговските имена са много. Наставките издават групата: -прил (АСЕ инхибитори), -сартан (ARB), -олол (β-блокери), -статин, -празол (PPI), -маб (моноклонални антитела), -иниб (киназни инхибитори), -глифлозин (SGLT2 инхибитори).', 'Each active substance has one international name but many brand names. Stems reveal the class: -pril (ACE inhibitors), -sartan (ARBs), -olol (β-blockers), -statin, -prazole (PPIs), -mab (monoclonal antibodies), -tinib (kinase inhibitors), -gliflozin (SGLT2 inhibitors).')
        },
        {
          id: 'generic',
          title: t('Генерични лекарства и биоподобни', 'Generics and biosimilars'),
          text: t('Генеричното лекарство има същото активно вещество, количество и лекарствена форма като оригиналното. Доказва биоеквивалентност: 90 % доверителен интервал на AUC и Cmax в границите 80–125 %. Биологичните лекарства (антитела, инсулини) не могат да се копират точно – техните копия се наричат биоподобни.', 'A generic has the same active substance, strength and dosage form as the originator and must prove bioequivalence: the 90 % confidence interval of AUC and Cmax within 80–125 %. Biologics (antibodies, insulins) cannot be copied exactly – their copies are called biosimilars.')
        },
        {
          id: 'pkpd',
          title: t('Фармакокинетика и фармакодинамика', 'Pharmacokinetics and pharmacodynamics'),
          text: t('Фармакокинетиката (ФК) е „какво прави тялото с лекарството“ – резорбция, разпределение, метаболизъм и елиминиране (ADME). Фармакодинамиката (ФД) е „какво прави лекарството с тялото“ – рецептори, ефекти, дозова зависимост.', 'Pharmacokinetics (PK) is “what the body does to the drug” – absorption, distribution, metabolism and excretion (ADME). Pharmacodynamics (PD) is “what the drug does to the body” – receptors, effects, dose–response.')
        }
      ]
    },
    {
      id: 'pk',
      name: t('Фармакокинетика', 'Pharmacokinetics'),
      items: [
        {
          id: 'absorption',
          title: t('Резорбция и бионаличност (F)', 'Absorption and bioavailability (F)'),
          text: t('Бионаличността е делът от дозата, който стига непроменен до системното кръвообращение. При венозно приложение F = 100 %. При перорално приложение лекарството минава през черния дроб, преди да стигне до тялото (ефект на първо преминаване). Затова нитроглицеринът се дава под езика.', 'Bioavailability is the fraction of the dose reaching the systemic circulation unchanged. Intravenously F = 100 %. Taken orally, the drug passes through the liver before reaching the body (first-pass effect) – which is why nitroglycerin is given under the tongue.'),
          facts: [['F', 'AUC_oral / AUC_IV']]
        },
        {
          id: 'distribution',
          title: t('Разпределение и обем на разпределение (Vd)', 'Distribution and volume of distribution (Vd)'),
          text: t('Vd свързва количеството в тялото с концентрацията в плазмата. Не е реален обем: малък Vd (≈ 3–5 L) означава, че лекарството остава в кръвта (хепарин). Голям Vd (стотици литри) означава, че се натрупва в тъканите (амиодарон, дигоксин). Свързването с белтъци (албумин) намалява свободната, активна фракция.', 'Vd links the amount in the body to the plasma concentration. It is not a real volume: a small Vd (≈ 3–5 L) means the drug stays in the blood (heparin), a large Vd (hundreds of litres) means it accumulates in tissues (amiodarone, digoxin). Protein binding (albumin) lowers the free, active fraction.'),
          facts: [['Vd', 'Dose / C₀']]
        },
        {
          id: 'metabolism',
          title: t('Метаболизъм: фаза I и фаза II', 'Metabolism: phase I and phase II'),
          text: t('Фаза I (окисление, редукция, хидролиза) върви главно чрез цитохромите P450 в черния дроб. CYP3A4 обработва около половината лекарства. Фаза II свързва молекулата с глюкуронова киселина, сулфат, ацетил или глутатион. Така тя става по-водоразтворима и се изхвърля по-лесно. Пролекарствата се активират при метаболизма: кодеин → морфин (CYP2D6), клопидогрел (CYP2C19), еналаприл → еналаприлат.', 'Phase I (oxidation, reduction, hydrolysis) runs mainly through hepatic cytochrome P450 enzymes – CYP3A4 handles about half of all drugs. Phase II conjugates the molecule with glucuronic acid, sulphate, acetyl or glutathione, making it more water-soluble and easier to excrete. Prodrugs are activated by metabolism: codeine → morphine (CYP2D6), clopidogrel (CYP2C19), enalapril → enalaprilat.')
        },
        {
          id: 'excretion',
          title: t('Елиминиране и клирънс (CL)', 'Elimination and clearance (CL)'),
          text: t('Бъбреците отделят лекарства чрез гломерулна филтрация и тубулна секреция. Част от тях се реабсорбират. Някои се отделят с жлъчката и се връщат в червата (ентерохепатален кръговрат). Клирънсът е обемът плазма, изчистен за единица време. При бъбречна недостатъчност дозите на лекарства като ванкомицин, аминогликозиди, литий и метформин трябва да се коригират.', 'The kidneys excrete drugs by glomerular filtration and tubular secretion, with some reabsorption; some leave in bile and return to the gut (enterohepatic cycling). Clearance is the volume of plasma cleared per unit time. In kidney failure the doses of drugs such as vancomycin, aminoglycosides, lithium and metformin must be adjusted.'),
          facts: [['CL', 'k·Vd']]
        },
        {
          id: 'halflife',
          title: t('Полуживот и стационарно състояние', 'Half-life and steady state'),
          text: t('Полуживотът t½ е времето, за което концентрацията пада наполовина. При повтарящи се дози стационарното състояние се достига след около 4–5 t½. След спиране лекарството практически се изчиства (≈ 97 %) за около 5 t½. Натоварваща доза постига целевата концентрация веднага.', 'Half-life t½ is the time for the concentration to halve. With repeated dosing steady state is reached after about 4–5 t½; after stopping, the drug is practically gone (≈ 97 %) in about 5 t½. A loading dose reaches the target concentration at once.'),
          facts: [
            ['t½', '0,693·Vd / CL'],
            [t('Натоварваща доза', 'Loading dose'), 'Vd·C_target / F'],
            [t('Поддържаща доза', 'Maintenance dose'), 'CL·C_target·τ / F']
          ]
        },
        {
          id: 'order',
          title: t('Кинетика от първи и нулев ред', 'First- and zero-order kinetics'),
          text: t('При кинетика от първи ред за единица време се изчиства постоянен процент от лекарството – така е при повечето лекарства. При нулев ред ензимите са наситени и се изчиства постоянно количество за час. Такива са етанолът, фенитоинът (при по-високи концентрации) и аспиринът във високи дози. Малко увеличение на дозата тогава може рязко да вдигне концентрацията.', 'In first-order kinetics a constant percentage is cleared per unit time – most drugs. In zero-order kinetics the enzymes are saturated and a constant amount is cleared per hour – ethanol, phenytoin (at higher levels), high-dose aspirin – so a small dose increase can sharply raise the level.')
        },
        {
          id: 'tdm',
          title: t('Тесен терапевтичен индекс и мониторинг (TDM)', 'Narrow therapeutic index and monitoring (TDM)'),
          text: t('При някои лекарства ефективната и токсичната концентрация са много близки. Затова им се мерят нивата в кръвта: дигоксин, литий, ванкомицин, аминогликозиди, фенитоин, такролимус и циклоспорин. При варфарина се следи INR.', 'For some drugs the effective and toxic levels are very close, so blood levels are measured: digoxin, lithium, vancomycin, aminoglycosides, phenytoin, tacrolimus and ciclosporin; for warfarin, the INR is monitored.')
        }
      ]
    },
    {
      id: 'pd',
      name: t('Фармакодинамика', 'Pharmacodynamics'),
      items: [
        {
          id: 'receptors',
          title: t('Мишени: рецептори, ензими, канали, транспортери', 'Targets: receptors, enzymes, channels, transporters'),
          text: t('Четирите основни вида рецептори са: свързани с G-белтък (GPCR – най-честата мишена, напр. β-адренергичните), йонни канали (GABA-A, никотинов), свързани с ензим (тирозинкиназни, напр. на инсулина) и ядрени (стероиди, тиреоидни хормони). Много лекарства потискат ензими (СОХ, АСЕ, HMG-CoA редуктаза) или транспортери (протонната помпа, SERT, SGLT2).', 'The four main receptor types are G-protein-coupled (GPCRs – the most common target, e.g. β-adrenergic), ion channels (GABA-A, nicotinic), enzyme-linked (tyrosine kinase, e.g. insulin’s) and nuclear (steroids, thyroid hormones). Many drugs inhibit enzymes (COX, ACE, HMG-CoA reductase) or transporters (proton pump, SERT, SGLT2).')
        },
        {
          id: 'agonist',
          title: t('Агонисти и антагонисти', 'Agonists and antagonists'),
          text: t('Агонистът се свързва и активира рецептора. Частичният агонист го активира само отчасти (бупренорфин). Конкурентният антагонист заема мястото, без да го активира, и може да бъде изместен с повече агонист (налоксон при опиоиди). Неконкурентният антагонист не може да бъде изместен. Обратният агонист намалява базовата активност на рецептора.', 'An agonist binds and activates the receptor; a partial agonist activates it only partly (buprenorphine). A competitive antagonist occupies the site without activating it and can be displaced by more agonist (naloxone for opioids); a non-competitive antagonist cannot. An inverse agonist lowers the receptor’s baseline activity.')
        },
        {
          id: 'potency',
          title: t('Сила (EC50) и ефикасност (Emax)', 'Potency (EC50) and efficacy (Emax)'),
          text: t('Силата показва колко лекарство е нужно за ефект: по-ниска EC50 означава по-силно лекарство. Ефикасността е максималният ефект, който може да се постигне. Едно лекарство може да е по-силно, но по-малко ефикасно от друго.', 'Potency is how much drug is needed for an effect – a lower EC50 means more potent. Efficacy is the maximum effect achievable. A drug can be more potent yet less efficacious than another.'),
          facts: [['E', 'Emax·C / (EC50 + C)']]
        },
        {
          id: 'ti',
          title: t('Терапевтичен индекс и терапевтичен прозорец', 'Therapeutic index and window'),
          text: t('Терапевтичният индекс е отношението между токсичната и ефективната доза. Колкото е по-голям, толкова по-безопасно е лекарството. Терапевтичният прозорец е диапазонът от концентрации между минималната ефективна и минималната токсична.', 'The therapeutic index is the ratio of toxic to effective dose – the larger, the safer. The therapeutic window is the concentration range between the minimum effective and the minimum toxic level.'),
          facts: [['TI', 'TD50 / ED50']]
        },
        {
          id: 'tolerance',
          title: t('Толерантност, тахифилаксия, зависимост', 'Tolerance, tachyphylaxis, dependence'),
          text: t('Толерантността е нужда от все по-висока доза за същия ефект (опиоиди, бензодиазепини). Тахифилаксията е бърза загуба на ефекта при повторни дози (нитрати). Физическата зависимост се проявява с абстинентен синдром при рязко спиране. Затова някои лекарства (кортикостероиди, β-блокери, бензодиазепини) се спират постепенно.', 'Tolerance means needing ever higher doses for the same effect (opioids, benzodiazepines); tachyphylaxis is a rapid loss of effect with repeated doses (nitrates). Physical dependence shows as withdrawal on abrupt stopping – which is why some drugs (corticosteroids, β-blockers, benzodiazepines) are tapered.')
        }
      ]
    },
    {
      id: 'routes',
      name: t('Пътища на приложение', 'Routes of administration'),
      items: [
        { id: 'oral', title: t('Перорален', 'Oral'), text: t('Най-удобен и евтин. Действието започва бавно, има ефект на първо преминаване, а храната и pH влияят на резорбцията.', 'Most convenient and cheap; slower onset, first-pass effect, absorption affected by food and pH.') },
        { id: 'sublingual', title: t('Сублингвален / букален', 'Sublingual / buccal'), text: t('Бърза резорбция през лигавицата на устата директно в системното кръвообращение. Няма ефект на първо преминаване (нитроглицерин, бупренорфин).', 'Rapid absorption through the oral mucosa straight into the systemic circulation, bypassing the first pass (nitroglycerin, buprenorphine).') },
        { id: 'iv', title: t('Интравенозен (IV)', 'Intravenous (IV)'), text: t('Действа веднага, F = 100 % и дозата е точна. Рискове: инфекция, флебит, бързи нежелани реакции. Подходящ е при спешност.', 'Immediate onset, F = 100 %, precise dosing; risks of infection, phlebitis and rapid adverse reactions. Suited to emergencies.') },
        { id: 'im', title: t('Интрамускулен (IM)', 'Intramuscular (IM)'), text: t('Резорбцията е умерено бърза. Подходящ е за ваксини, депо форми (антипсихотици) и адреналин при анафилаксия (в бедрото).', 'Moderately fast absorption; used for vaccines, depot forms (antipsychotics) and adrenaline in anaphylaxis (into the thigh).') },
        { id: 'sc', title: t('Подкожен (SC)', 'Subcutaneous (SC)'), text: t('Бавна и равномерна резорбция. Пациентът може да си го прилага сам: инсулин, хепарини с ниско молекулно тегло, GLP-1 агонисти, много биологични лекарства.', 'Slow, even absorption that patients can self-administer: insulin, low-molecular-weight heparins, GLP-1 agonists, many biologics.') },
        { id: 'inhaled', title: t('Инхалаторен', 'Inhaled'), text: t('Лекарството стига директно до белите дробове, затова е нужна малка доза и системните ефекти са малко (салбутамол, инхалаторни кортикостероиди). Техниката на инхалиране е решаваща.', 'Delivers the drug directly to the lungs with a small dose and few systemic effects (salbutamol, inhaled corticosteroids); inhaler technique is crucial.') },
        { id: 'transdermal', title: t('Трансдермален', 'Transdermal'), text: t('Пластир, който отделя лекарството равномерно с дни (фентанил, никотин, естрогени). Подходящ е само за силни и липофилни молекули.', 'A patch giving steady release over days (fentanyl, nicotine, oestrogens); only for potent, lipophilic molecules.') },
        { id: 'rectal', title: t('Ректален', 'Rectal'), text: t('Подходящ е при повръщане или при малки деца (парацетамол, диазепам). Частично заобикаля черния дроб, но резорбцията е непостоянна.', 'Useful with vomiting or in small children (paracetamol, diazepam); partly bypasses the liver but absorption is erratic.') },
        { id: 'intrathecal', title: t('Интратекален / епидурален', 'Intrathecal / epidural'), text: t('Лекарството се въвежда директно в гръбначно-мозъчната течност или около нея. Така се дават спинална анестезия, някои химиотерапевтици и лекарства за болка.', 'Directly into or around the cerebrospinal fluid – spinal anaesthesia, some chemotherapy and pain drugs.') }
      ]
    },
    {
      id: 'forms',
      name: t('Лекарствени форми', 'Dosage forms'),
      items: [
        { id: 'tablets', title: t('Таблетки и капсули', 'Tablets and capsules'), text: t('Филмираните таблетки маскират вкуса. Стомашно-устойчивите (ентеросолвентни) се разтварят чак в червата. Таблетките с удължено освобождаване не се чупят и не се дъвчат – това може да освободи цялата доза наведнъж.', 'Film coating masks taste; enteric (gastro-resistant) coating dissolves only in the intestine; modified-release tablets must not be crushed or chewed – this can release the whole dose at once.') },
        { id: 'liquids', title: t('Разтвори, суспензии, сиропи', 'Solutions, suspensions, syrups'), text: t('Удобни са за деца и при трудно преглъщане. Суспензиите се разклащат преди употреба. Дозира се със спринцовка или мерителна лъжичка, а не с домашна лъжица.', 'Handy for children and swallowing problems; suspensions must be shaken; dose with an oral syringe or measuring spoon, not a kitchen spoon.') },
        { id: 'injections', title: t('Инжекционни форми', 'Injectables'), text: t('Трябва да са стерилни и без пирогени. Ампули и флакони, прахове за разтваряне, предварително напълнени спринцовки и писалки (инсулин). Депо форми освобождават лекарството седмици наред.', 'Must be sterile and pyrogen-free: ampoules, vials, powders for reconstitution, prefilled syringes and pens (insulin); depot forms release over weeks.') },
        { id: 'topical', title: t('Мази, кремове, гелове', 'Ointments, creams, gels'), text: t('Мазта е мазна и оклузивна – за суха кожа. Кремът е емулсия от масло и вода. Гелът е воден и не мазни. Основата влияе на проникването на лекарството.', 'Ointment is greasy and occlusive (dry skin), cream is an oil–water emulsion, gel is water-based and non-greasy; the base affects penetration.') },
        { id: 'inhalers', title: t('Инхалатори', 'Inhalers'), text: t('Дозиращ аерозол (MDI) – най-добре с камера (спейсър). Сух прах (DPI) – изисква силно вдишване. Небулизатор – за малки деца и тежки пристъпи.', 'Metered-dose inhaler (MDI) – best with a spacer; dry-powder inhaler (DPI) – needs a strong breath; nebuliser – for small children and severe attacks.') },
        { id: 'storage', title: t('Съхранение и срок на годност', 'Storage and shelf life'), text: t('Инсулините и много биологични лекарства се пазят в хладилник при 2–8 °C и не се замразяват. Повечето таблетки се пазят на сухо под 25 °C, далеч от деца. Срокът след отваряне (капки, сиропи) често е много по-кратък.', 'Insulins and many biologics are kept at 2–8 °C and never frozen; most tablets dry below 25 °C, away from children. The in-use shelf life after opening (drops, syrups) is often much shorter.') }
      ]
    },
    {
      id: 'safety',
      name: t('Взаимодействия и безопасност', 'Interactions and safety'),
      items: [
        { id: 'cyp', title: t('Индуктори и инхибитори на CYP', 'CYP inducers and inhibitors'), text: t('Инхибиторите (кларитромицин, кетоконазол, сок от грейпфрут – CYP3A4) повишават нивата на други лекарства. Индукторите (рифампицин, карбамазепин, жълт кантарион) ги понижават, например на оралните контрацептиви. Индукцията се развива за дни, а инхибирането е почти незабавно.', 'Inhibitors (clarithromycin, ketoconazole, grapefruit juice – CYP3A4) raise other drugs’ levels; inducers (rifampicin, carbamazepine, St John’s wort) lower them – e.g. of oral contraceptives. Induction develops over days, inhibition almost at once.') },
        { id: 'dangerous', title: t('Опасни комбинации', 'Dangerous combinations'), text: t('Варфарин + НСПВС или аспирин → кървене. АСЕ инхибитор + калий-съхраняващ диуретик → хиперкалиемия. SSRI + MAO инхибитор или трамадол → серотонинов синдром. Алкохол или бензодиазепини + опиоиди → потискане на дишането. Няколко лекарства, които удължават QT → аритмия.', 'Warfarin + NSAIDs or aspirin → bleeding; ACE inhibitor + potassium-sparing diuretic → hyperkalaemia; SSRI + MAO inhibitor or tramadol → serotonin syndrome; alcohol or benzodiazepines + opioids → respiratory depression; several QT-prolonging drugs → arrhythmia.') },
        { id: 'adr', title: t('Нежелани лекарствени реакции', 'Adverse drug reactions'), text: t('Тип А е предвидим и зависи от дозата – напр. хипогликемия от инсулин. Тип B е непредвидим и не зависи от дозата – анафилаксия, синдром на Стивънс–Джонсън. Подозираните реакции се съобщават на регулатора (в България – ИАЛ). Това е фармакологичната бдителност.', 'Type A is predictable and dose-related – e.g. hypoglycaemia from insulin; type B is unpredictable and not dose-related – anaphylaxis, Stevens–Johnson syndrome. Suspected reactions are reported to the regulator – pharmacovigilance.') },
        { id: 'pregnancy', title: t('Бременност и тератогенност', 'Pregnancy and teratogenicity'), text: t('Опасни за плода са изотретиноинът, валпроатът, варфаринът, АСЕ инхибиторите/ARB (II–III триместър), метотрексатът и тетрациклините. Талидомидът (1957–1961) доведе до хиляди деца с недоразвити крайници и промени изпитването на лекарства завинаги.', 'Harmful to the fetus: isotretinoin, valproate, warfarin, ACE inhibitors/ARBs (2nd–3rd trimester), methotrexate, tetracyclines. Thalidomide (1957–1961) caused thousands of limb defects and changed drug testing forever.') },
        { id: 'pgx', title: t('Фармакогеномика', 'Pharmacogenomics'), text: t('Гените променят отговора на лекарствата. Ултрабързите метаболизатори по CYP2D6 превръщат кодеина в токсични количества морфин. Носителите на HLA-B*57:01 получават тежка свръхчувствителност към абакавир, а на HLA-B*15:02 – към карбамазепин. При дефицит на TPMT азатиоприн потиска костния мозък.', 'Genes change drug response: CYP2D6 ultrarapid metabolisers turn codeine into toxic amounts of morphine; HLA-B*57:01 carriers get severe hypersensitivity to abacavir, HLA-B*15:02 to carbamazepine; TPMT deficiency makes azathioprine suppress the bone marrow.') },
        { id: 'amr', title: t('Антимикробна резистентност', 'Antimicrobial resistance'), text: t('Неправилната употреба на антибиотици (при вирусни инфекции, недовършени курсове, в животновъдството) избира резистентни бактерии като MRSA и ESBL. Антибиотиците не лекуват грип и настинка.', 'Misuse of antibiotics (for viral infections, unfinished courses, in farming) selects resistant bacteria such as MRSA and ESBL producers. Antibiotics do not treat flu or colds.') }
      ]
    },
    {
      id: 'development',
      name: t('Разработка на лекарства', 'Drug development'),
      items: [
        { id: 'preclinical', title: t('Откриване и предклинични изследвания', 'Discovery and preclinical studies'), text: t('Търсене на мишена и молекула (скрининг, компютърен дизайн), после тестове in vitro и върху животни. Проверяват се токсичност, фармакокинетика и мутагенност. От хиляди кандидат-молекули до пазара стига средно една.', 'Finding a target and a molecule (screening, computer design), then in vitro and animal tests of toxicity, pharmacokinetics and mutagenicity. On average one out of thousands of candidates reaches the market.') },
        { id: 'phase1', title: t('Фаза I', 'Phase I'), text: t('Първо приложение при хора – обикновено 20–100 здрави доброволци. Цели: безопасност, поносимост, фармакокинетика, дозиране. Онкологичните лекарства се изпитват направо при пациенти.', 'First use in humans – usually 20–100 healthy volunteers: safety, tolerability, pharmacokinetics, dosing. Cancer drugs are tested directly in patients.') },
        { id: 'phase2', title: t('Фаза II', 'Phase II'), text: t('Стотици пациенти. Проверява се дали лекарството действа и коя доза е оптимална.', 'Hundreds of patients: does it work, and which dose is optimal?') },
        { id: 'phase3', title: t('Фаза III', 'Phase III'), text: t('Хиляди пациенти в рандомизирани, двойно-слепи, контролирани изпитвания (с плацебо или стандартно лечение). Резултатите са основа за разрешение от EMA (ЕС) или FDA (САЩ).', 'Thousands of patients in randomised, double-blind, controlled trials (vs placebo or standard care); the basis for approval by EMA (EU) or FDA (US).') },
        { id: 'phase4', title: t('Фаза IV', 'Phase IV'), text: t('Проследяване след пускане на пазара. Тук се откриват редките нежелани реакции. Целият път отнема средно 10–15 години.', 'Post-marketing surveillance, where rare adverse reactions surface. The whole journey takes 10–15 years on average.') },
        { id: 'gmp', title: t('Добра производствена практика (GMP)', 'Good Manufacturing Practice (GMP)'), text: t('Строги правила за производство и контрол на качеството: валидирани процеси, чисти помещения, проследимост на всяка партида, освобождаване от квалифицирано лице.', 'Strict rules for manufacturing and quality control: validated processes, clean rooms, traceability of every batch, release by a qualified person.') }
      ]
    },
    {
      id: 'classes',
      name: t('Лекарствени групи', 'Drug classes'),
      items: [
        { id: 'paracetamol', tag: t('Болка', 'Pain'), title: t('Парацетамол', 'Paracetamol'), text: t('Обезболява и сваля температурата, но почти не действа противовъзпалително. Безопасен е в препоръчаните дози. При предозиране уврежда черния дроб, а антидотът е N-ацетилцистеин.', 'Relieves pain and fever with little anti-inflammatory effect; safe at recommended doses, but an overdose damages the liver – the antidote is N-acetylcysteine.') },
        { id: 'nsaids', tag: t('Болка', 'Pain'), title: t('НСПВС (ибупрофен, напроксен, диклофенак)', 'NSAIDs (ibuprofen, naproxen, diclofenac)'), text: t('Потискат циклооксигеназите (СОХ-1/2) и така намаляват простагландините: обезболяват, свалят температурата и потискат възпалението. Рискове: язва и кървене от стомаха, увреждане на бъбреците, задържане на течности, сърдечно-съдови рискове.', 'Inhibit cyclo-oxygenases (COX-1/2), lowering prostaglandins: analgesic, antipyretic, anti-inflammatory. Risks: gastric ulcer and bleeding, kidney injury, fluid retention, cardiovascular risk.') },
        { id: 'opioids', tag: t('Болка', 'Pain'), title: t('Опиоиди (морфин, оксикодон, фентанил)', 'Opioids (morphine, oxycodone, fentanyl)'), text: t('Агонисти на μ-опиоидните рецептори – за силна болка. Рискове: потискане на дишането, запек, гадене, толерантност, зависимост. Антидотът налоксон действа бързо, но кратко.', 'μ-opioid receptor agonists for severe pain. Risks: respiratory depression, constipation, nausea, tolerance, dependence. The antidote naloxone acts fast but briefly.') },
        { id: 'betalactams', tag: t('Антибиотици', 'Antibiotics'), title: t('β-лактами (пеницилини, цефалоспорини, карбапенеми)', 'β-lactams (penicillins, cephalosporins, carbapenems)'), text: t('Блокират изграждането на клетъчната стена на бактериите и ги убиват. Най-честата лекарствена алергия е към пеницилин. Бактериите се защитават с β-лактамази, затова се комбинират с инхибитори (амоксицилин/клавуланова киселина).', 'Block bacterial cell-wall synthesis (bactericidal). Penicillin allergy is the most common drug allergy; bacteria defend themselves with β-lactamases, hence combinations with inhibitors (amoxicillin/clavulanate).') },
        { id: 'protein', tag: t('Антибиотици', 'Antibiotics'), title: t('Макролиди, тетрациклини, аминогликозиди', 'Macrolides, tetracyclines, aminoglycosides'), text: t('Потискат белтъчния синтез на бактериалната рибозома. Макролиди (азитромицин) – 50S, удължават QT. Тетрациклини (доксициклин) – 30S, оцветяват зъбите при деца под 8 г. Аминогликозиди (гентамицин) – 30S, увреждат слуха и бъбреците.', 'Inhibit protein synthesis at the bacterial ribosome. Macrolides (azithromycin) – 50S, prolong QT; tetracyclines (doxycycline) – 30S, stain teeth in children under 8; aminoglycosides (gentamicin) – 30S, damage hearing and kidneys.') },
        { id: 'quinolones', tag: t('Антибиотици', 'Antibiotics'), title: t('Флуорохинолони и гликопептиди', 'Fluoroquinolones and glycopeptides'), text: t('Флуорохинолоните (ципрофлоксацин, левофлоксацин) потискат ДНК гиразата. Рядко, но сериозно, могат да скъсат сухожилия, затова са резерва. Ванкомицинът (гликопептид) действа срещу MRSA и C. difficile. Изисква следене на нивата.', 'Fluoroquinolones (ciprofloxacin, levofloxacin) inhibit DNA gyrase; rare but serious tendon rupture makes them reserve drugs. Vancomycin (a glycopeptide) covers MRSA and C. difficile and needs level monitoring.') },
        { id: 'antivirals', tag: t('Антивирусни', 'Antivirals'), title: t('Антивирусни лекарства', 'Antiviral drugs'), text: t('Ацикловир (херпес) потиска вирусната ДНК полимераза. Оселтамивир (грип) – невраминидазата. При HIV се дава комбинация от поне два-три антиретровирусни медикамента. Тя прави вирусния товар неоткриваем, а неоткриваем означава непредаваем. Софосбувир-базираните схеми лекуват хепатит C в над 95 %.', 'Aciclovir (herpes) inhibits viral DNA polymerase; oseltamivir (flu) – neuraminidase. HIV is treated with a combination of two to three antiretrovirals, making the viral load undetectable – undetectable means untransmittable. Sofosbuvir-based regimens cure over 95 % of hepatitis C.') },
        { id: 'raas', tag: t('Сърце и съдове', 'Heart and vessels'), title: t('АСЕ инхибитори и сартани', 'ACE inhibitors and sartans'), text: t('АСЕ инхибиторите (-прил) блокират образуването на ангиотензин II, а сартаните (ARB) – неговия рецептор. Свалят налягането и пазят сърцето и бъбреците. АСЕ инхибиторите често дават суха кашлица, рядко ангиоедем. Следят се калият и креатининът.', 'ACE inhibitors (-pril) block angiotensin II formation, sartans (ARBs) its receptor: they lower blood pressure and protect heart and kidneys. ACE inhibitors often cause a dry cough, rarely angioedema; potassium and creatinine are monitored.') },
        { id: 'betablockers', tag: t('Сърце и съдове', 'Heart and vessels'), title: t('β-блокери (бисопролол, метопролол)', 'β-blockers (bisoprolol, metoprolol)'), text: t('Блокират β-адренергичните рецептори: забавят пулса и намаляват кислородната нужда на сърцето. Използват се при стенокардия, сърдечна недостатъчност и аритмии. Внимание при астма. Не се спират рязко.', 'Block β-adrenergic receptors, slowing the heart rate and its oxygen demand – angina, heart failure, arrhythmias. Caution in asthma; never stop abruptly.') },
        { id: 'diuretics', tag: t('Сърце и съдове', 'Heart and vessels'), title: t('Диуретици', 'Diuretics'), text: t('Бримковите (фуроземид) са най-силни и се дават при отоци. Тиазидните (хидрохлоротиазид, индапамид) – при хипертония. Калий-съхраняващите (спиронолактон) – при сърдечна недостатъчност. Рискове: нарушения на калия и натрия, дехидратация.', 'Loop (furosemide) – strongest, for oedema; thiazides (hydrochlorothiazide, indapamide) – hypertension; potassium-sparing (spironolactone) – heart failure. Risks: potassium and sodium disturbances, dehydration.') },
        { id: 'statins', tag: t('Сърце и съдове', 'Heart and vessels'), title: t('Статини (аторвастатин, розувастатин)', 'Statins (atorvastatin, rosuvastatin)'), text: t('Потискат HMG-CoA редуктазата и понижават LDL холестерола. Намаляват инфарктите и инсултите. Рядко причиняват мускулни болки, а много рядко рабдомиолиза.', 'Inhibit HMG-CoA reductase and lower LDL cholesterol, reducing heart attacks and strokes. Muscle pain is uncommon; rhabdomyolysis is very rare.') },
        { id: 'antithrombotics', tag: t('Сърце и съдове', 'Heart and vessels'), title: t('Антиагреганти и антикоагуланти', 'Antiplatelets and anticoagulants'), text: t('Антиагрегантите (аспирин, клопидогрел) действат на тромбоцитите – при стентове и след инфаркт. Антикоагулантите действат на коагулационните фактори. Варфаринът е антагонист на витамин K (целево INR обикновено 2–3). Директните орални антикоагуланти (апиксабан, ривароксабан, дабигатран) не изискват INR. Хепарините се дават инжекционно. Главният риск е кървене.', 'Antiplatelets (aspirin, clopidogrel) act on platelets – stents, after a heart attack. Anticoagulants act on clotting factors: warfarin is a vitamin K antagonist (target INR usually 2–3); direct oral anticoagulants (apixaban, rivaroxaban, dabigatran) need no INR; heparins are injected. The main risk is bleeding.') },
        { id: 'resp', tag: t('Дишане', 'Breathing'), title: t('Бронходилататори и инхалаторни кортикостероиди', 'Bronchodilators and inhaled corticosteroids'), text: t('Краткодействащите β2-агонисти (салбутамол) отпускат бронхите за минути. Дългодействащите (LABA) и антихолинергичните средства (тиотропиум) поддържат проходимостта. Инхалаторните кортикостероиди (будезонид) потискат възпалението при астма. След тях устата се изплаква, за да не се развие млечница.', 'Short-acting β2 agonists (salbutamol) open the airways within minutes; long-acting ones (LABA) and antimuscarinics (tiotropium) keep them open; inhaled corticosteroids (budesonide) suppress asthma inflammation – rinse the mouth afterwards to prevent thrush.') },
        { id: 'gi', tag: t('Храносмилане', 'Digestion'), title: t('Инхибитори на протонната помпа и антиеметици', 'Proton pump inhibitors and antiemetics'), text: t('Инхибиторите на протонната помпа (омепразол, пантопразол) почти спират киселинната секреция. Използват се при рефлукс, язва и при лечение на H. pylori. Пият се 30 мин преди храна. Антиеметиците действат на различни рецептори: ондансетрон – 5-HT3, метоклопрамид – D2.', 'PPIs (omeprazole, pantoprazole) nearly stop acid secretion – reflux, ulcer, H. pylori regimens; taken 30 min before food. Antiemetics: ondansetron (5-HT3), metoclopramide (D2).') },
        { id: 'cns', tag: t('Нервна система', 'Nervous system'), title: t('Антидепресанти, бензодиазепини, антипсихотици', 'Antidepressants, benzodiazepines, antipsychotics'), text: t('SSRI (сертралин, есциталопрам) потискат обратното захващане на серотонина. Ефектът идва след 2–6 седмици. Бензодиазепините засилват GABA-A, действат бързо, но водят до зависимост. Антидотът им е флумазенил. Антипсихотиците блокират D2 рецепторите. Рискове: двигателни нарушения, наддаване на тегло.', 'SSRIs (sertraline, escitalopram) block serotonin reuptake; the effect appears after 2–6 weeks. Benzodiazepines enhance GABA-A, act fast but cause dependence – antidote flumazenil. Antipsychotics block D2 receptors – risks of movement disorders and weight gain.') },
        { id: 'antiepileptics', tag: t('Нервна система', 'Nervous system'), title: t('Антиепилептични лекарства и леводопа', 'Antiepileptics and levodopa'), text: t('Леветирацетам, ламотрижин, валпроат и карбамазепин намаляват възбудимостта на невроните. Валпроатът е силно тератогенен. При Паркинсон се дава леводопа с карбидопа. Карбидопата пречи леводопата да се разгради преди мозъка.', 'Levetiracetam, lamotrigine, valproate and carbamazepine calm neuronal excitability; valproate is strongly teratogenic. Parkinson’s disease is treated with levodopa plus carbidopa, which stops levodopa being broken down before it reaches the brain.') },
        { id: 'diabetes', tag: t('Ендокринна система', 'Endocrine'), title: t('Лекарства при диабет', 'Diabetes drugs'), text: t('Метформинът е първа линия при тип 2. Намалява образуването на глюкоза в черния дроб и не води до хипогликемия, ако се дава сам. SGLT2 инхибиторите (-глифлозин) изхвърлят глюкоза с урината и пазят сърцето и бъбреците. GLP-1 агонистите (семаглутид) засилват инсулина и засищат. Инсулинът е задължителен при тип 1. Сулфонилурейните препарати и инсулинът могат да причинят хипогликемия.', 'Metformin is first line in type 2: it lowers hepatic glucose output and does not cause hypoglycaemia on its own. SGLT2 inhibitors (-gliflozin) excrete glucose in urine and protect heart and kidneys; GLP-1 agonists (semaglutide) boost insulin and satiety; insulin is essential in type 1. Sulphonylureas and insulin can cause hypoglycaemia.') },
        { id: 'steroids', tag: t('Ендокринна система', 'Endocrine'), title: t('Кортикостероиди и левотироксин', 'Corticosteroids and levothyroxine'), text: t('Кортикостероидите (преднизолон, дексаметазон) потискат възпалението и имунитета. При продължителен прием водят до остеопороза, хипергликемия, инфекции и потискане на надбъбречните жлези. Затова се спират постепенно. Левотироксинът замества тироксина. Пие се на гладно сутрин и се дозира по TSH.', 'Corticosteroids (prednisolone, dexamethasone) suppress inflammation and immunity; long-term use brings osteoporosis, hyperglycaemia, infections and adrenal suppression – taper slowly. Levothyroxine replaces thyroxine: taken fasting in the morning, dosed by TSH.') },
        { id: 'oncology', tag: t('Онкология', 'Oncology'), title: t('Противотуморни лекарства', 'Anticancer drugs'), text: t('Цитостатиците (алкилиращи средства, антиметаболити като метотрексат, антрациклини, таксани) убиват делящите се клетки. Нежелани ефекти: потискане на костния мозък, косопад, гадене. Таргетните лекарства удрят конкретна мутация (иматиниб, трастузумаб при HER2+). Имунотерапията (PD-1 инхибитори) „освобождава спирачките“ на Т-клетките. Хормоналната терапия ползва тамоксифен или ароматазни инхибитори.', 'Cytotoxics (alkylating agents, antimetabolites such as methotrexate, anthracyclines, taxanes) kill dividing cells – marrow suppression, hair loss, nausea. Targeted drugs hit a specific mutation (imatinib, trastuzumab for HER2+); immunotherapy (PD-1 inhibitors) “releases the brakes” on T cells; hormone therapy uses tamoxifen or aromatase inhibitors.') },
        { id: 'biologics', tag: t('Биологични', 'Biologics'), title: t('Моноклонални антитела и ваксини', 'Monoclonal antibodies and vaccines'), text: t('Моноклоналните антитела (-маб) са насочени към една точна мишена: TNF (адалимумаб), IL-17, CD20 (ритуксимаб), PD-1. Дават се инжекционно, защото се разграждат в стомаха. Ваксините учат имунната система предварително – с отслабен или убит причинител, белтък или mRNA.', 'Monoclonal antibodies (-mab) hit one precise target – TNF (adalimumab), IL-17, CD20 (rituximab), PD-1; they are injected because the stomach would digest them. Vaccines train the immune system in advance – with a weakened or killed pathogen, a protein or mRNA.') },
        { id: 'radiopharma', tag: t('Радиофармация', 'Radiopharmacy'), title: t('Радиофармацевтици', 'Radiopharmaceuticals'), text: t('Изотоп + молекула-носител. ¹⁸F-FDG (T½ ≈ 110 мин) се използва за PET, ⁹⁹ᵐTc (T½ ≈ 6 ч, γ 140 keV) – за сцинтиграфия и SPECT. ¹³¹I лекува хипертиреоидизъм и рак на щитовидната жлеза. ¹⁷⁷Lu-PSMA и ¹⁷⁷Lu-DOTATATE облъчват тумори отвътре, а ²²³Ra (α) – костни метастази. Приготвят се в лаборатории с радиационна защита.', 'Isotope + carrier molecule. ¹⁸F-FDG (T½ ≈ 110 min) for PET; ⁹⁹ᵐTc (T½ ≈ 6 h, γ 140 keV) for scintigraphy and SPECT; ¹³¹I treats hyperthyroidism and thyroid cancer; ¹⁷⁷Lu-PSMA and ¹⁷⁷Lu-DOTATATE irradiate tumours from inside, ²²³Ra (α) bone metastases. They are prepared in radiation-protected hot labs.') }
      ]
    },
    {
      id: 'antidotes',
      name: t('Антидоти', 'Antidotes'),
      table: true,
      items: [
        { id: 'a1', title: t('Парацетамол', 'Paracetamol'), text: t('N-ацетилцистеин', 'N-acetylcysteine') },
        { id: 'a2', title: t('Опиоиди', 'Opioids'), text: t('Налоксон', 'Naloxone') },
        { id: 'a3', title: t('Бензодиазепини', 'Benzodiazepines'), text: t('Флумазенил (внимателно – риск от гърчове)', 'Flumazenil (with care – seizure risk)') },
        { id: 'a4', title: t('Варфарин', 'Warfarin'), text: t('Витамин K, концентрат на протромбиновия комплекс', 'Vitamin K, prothrombin complex concentrate') },
        { id: 'a5', title: t('Хепарин', 'Heparin'), text: t('Протамин сулфат', 'Protamine sulphate') },
        { id: 'a6', title: t('Дабигатран', 'Dabigatran'), text: t('Идаруцизумаб', 'Idarucizumab') },
        { id: 'a7', title: t('Дигоксин', 'Digoxin'), text: t('Антидигоксинови Fab фрагменти', 'Digoxin-specific Fab fragments') },
        { id: 'a8', title: t('Метанол, етиленгликол', 'Methanol, ethylene glycol'), text: t('Фомепизол (или етанол)', 'Fomepizole (or ethanol)') },
        { id: 'a9', title: t('Органофосфати', 'Organophosphates'), text: t('Атропин + пралидоксим', 'Atropine + pralidoxime') },
        { id: 'a10', title: t('Цианид', 'Cyanide'), text: t('Хидроксокобаламин', 'Hydroxocobalamin') },
        { id: 'a11', title: t('Желязо', 'Iron'), text: t('Дефероксамин', 'Deferoxamine') },
        { id: 'a12', title: t('Хипогликемия (инсулин)', 'Hypoglycaemia (insulin)'), text: t('Глюкоза, глюкагон', 'Glucose, glucagon') },
        { id: 'a13', title: t('Анафилаксия', 'Anaphylaxis'), text: t('Адреналин IM (0,5 mg при възрастен)', 'Adrenaline IM (0.5 mg in adults)') }
      ]
    }
  ]
}

export const PHARMA_QUIZ = [
  { q: t('Какво описва фармакокинетиката?', 'What does pharmacokinetics describe?'), o: [t('Какво прави тялото с лекарството (ADME)', 'What the body does to the drug (ADME)'), t('Какво прави лекарството с тялото', 'What the drug does to the body'), t('Цената на лекарството', 'The price of the drug'), t('Производството на таблетки', 'Tablet manufacturing')], a: 0, e: t('ADME: резорбция, разпределение, метаболизъм, елиминиране.', 'ADME: absorption, distribution, metabolism, excretion.') },
  { q: t('Каква е бионаличността при венозно приложение?', 'What is the bioavailability of an IV dose?'), o: ['100 %', '50 %', '≈ 0 %', t('Зависи от храната', 'Depends on food')], a: 0, e: t('Цялата доза влиза направо в кръвта.', 'The whole dose enters the blood directly.') },
  { q: t('След колко полуживота се достига стационарно състояние?', 'After how many half-lives is steady state reached?'), o: [t('≈ 4–5', '≈ 4–5'), '1', '10', '20'], a: 0, e: t('След 4–5 t½ концентрацията е на 94–97 % от стационарната.', 'After 4–5 t½ the level is at 94–97 % of steady state.') },
  { q: t('Защо нитроглицеринът се дава под езика?', 'Why is nitroglycerin given under the tongue?'), o: [t('За да избегне ефекта на първо преминаване', 'To avoid the first-pass effect'), t('За да е по-сладък', 'To taste sweeter'), t('За да действа по-бавно', 'To act more slowly'), t('Защото е антибиотик', 'Because it is an antibiotic')], a: 0, e: t('Лигавицата на устата отвежда кръвта направо в системното кръвообращение, като заобикаля черния дроб.', 'The oral mucosa drains straight into the systemic circulation, bypassing the liver.') },
  { q: t('Кой ензим метаболизира около половината лекарства?', 'Which enzyme metabolises about half of all drugs?'), o: ['CYP3A4', t('Пепсин', 'Pepsin'), t('Амилаза', 'Amylase'), 'ACE'], a: 0, e: t('CYP3A4 се потиска от сок от грейпфрут и кларитромицин, а се индуцира от рифампицин.', 'CYP3A4 is inhibited by grapefruit juice and clarithromycin and induced by rifampicin.') },
  { q: t('Какъв е антидотът при предозиране с парацетамол?', 'What is the antidote for paracetamol overdose?'), o: [t('N-ацетилцистеин', 'N-acetylcysteine'), t('Налоксон', 'Naloxone'), t('Флумазенил', 'Flumazenil'), t('Витамин K', 'Vitamin K')], a: 0, e: t('NAC възстановява запасите от глутатион и обезврежда токсичния метаболит NAPQI.', 'NAC replenishes glutathione and detoxifies the toxic metabolite NAPQI.') },
  { q: t('Какво прави налоксонът?', 'What does naloxone do?'), o: [t('Конкурентен антагонист на опиоидните рецептори', 'Competitive opioid receptor antagonist'), t('Опиоиден агонист', 'Opioid agonist'), t('Антибиотик', 'Antibiotic'), t('Антикоагулант', 'Anticoagulant')], a: 0, e: t('Измества опиоида от μ-рецепторите. Действа по-кратко от много опиоиди, затова може да се наложи повторна доза.', 'It displaces the opioid from μ receptors; it acts shorter than many opioids, so repeat doses may be needed.') },
  { q: t('Каква е наставката на АСЕ инхибиторите?', 'What is the stem of ACE inhibitors?'), o: ['-прил / -pril', '-сартан / -sartan', '-олол / -olol', '-маб / -mab'], a: 0, e: t('Еналаприл, рамиприл, периндоприл. Честа нежелана реакция е суха кашлица.', 'Enalapril, ramipril, perindopril; a common side effect is a dry cough.') },
  { q: t('Какво следи лекарят при лечение с варфарин?', 'What is monitored during warfarin therapy?'), o: ['INR', 'TSH', 'HbA1c', 'PSA'], a: 0, e: t('Целевото INR обикновено е 2–3. Много храни и лекарства го влияят.', 'The target INR is usually 2–3; many foods and drugs affect it.') },
  { q: t('Кой антибиотичен клас може да оцвети зъбите при малки деца?', 'Which antibiotic class can stain teeth in young children?'), o: [t('Тетрациклини', 'Tetracyclines'), t('Пеницилини', 'Penicillins'), t('Макролиди', 'Macrolides'), t('Цефалоспорини', 'Cephalosporins')], a: 0, e: t('Тетрациклините се свързват с калция в растящите зъби и кости, затова се избягват под 8 години.', 'Tetracyclines bind calcium in growing teeth and bone, so they are avoided under 8 years.') },
  { q: t('Кое е вярно за терапевтичния индекс?', 'Which is true of the therapeutic index?'), o: [t('Колкото е по-голям, толкова по-безопасно е лекарството', 'The larger it is, the safer the drug'), t('Колкото е по-малък, толкова по-безопасно', 'The smaller it is, the safer'), t('Показва цената', 'It shows the price'), t('Мери полуживота', 'It measures half-life')], a: 0, e: t('TI = TD50/ED50. Литият и дигоксинът имат тесен индекс.', 'TI = TD50/ED50; lithium and digoxin have a narrow index.') },
  { q: t('Кое е характерно за кинетиката от нулев ред?', 'What characterises zero-order kinetics?'), o: [t('Елиминира се постоянно количество за единица време', 'A constant amount is eliminated per unit time'), t('Елиминира се постоянен процент', 'A constant percentage is eliminated'), t('Лекарството не се елиминира', 'The drug is not eliminated'), t('Важи само за антибиотици', 'It applies only to antibiotics')], a: 0, e: t('Пример е етанолът: черният дроб изчиства около 7–10 g за час, независимо от количеството.', 'Ethanol is the example: the liver clears about 7–10 g per hour regardless of the amount.') },
  { q: t('Коя фаза на клинично изпитване обикновено е при здрави доброволци?', 'Which trial phase is usually done in healthy volunteers?'), o: [t('Фаза I', 'Phase I'), t('Фаза II', 'Phase II'), t('Фаза III', 'Phase III'), t('Фаза IV', 'Phase IV')], a: 0, e: t('Фаза I проверява безопасността и фармакокинетиката при 20–100 души.', 'Phase I checks safety and pharmacokinetics in 20–100 people.') },
  { q: t('Каква е границата за биоеквивалентност на генерични лекарства?', 'What is the bioequivalence range for generics?'), o: [t('90 % ДИ на AUC и Cmax в 80–125 %', '90 % CI of AUC and Cmax within 80–125 %'), t('Точно 100 %', 'Exactly 100 %'), t('50–150 %', '50–150 %'), t('Няма изискване', 'No requirement')], a: 0, e: t('Затова генеричните лекарства са взаимозаменяеми с оригиналните.', 'That is why generics are interchangeable with originators.') },
  { q: t('Какво прави метформинът?', 'What does metformin do?'), o: [t('Намалява образуването на глюкоза в черния дроб', 'Lowers glucose production in the liver'), t('Стимулира отделянето на инсулин', 'Stimulates insulin release'), t('Блокира SGLT2', 'Blocks SGLT2'), t('Замества инсулина', 'Replaces insulin')], a: 0, e: t('Сам по себе си не предизвиква хипогликемия. Рядко, но опасно усложнение е лактатната ацидоза.', 'On its own it does not cause hypoglycaemia; a rare but dangerous complication is lactic acidosis.') },
  { q: t('Кое лекарство се активира от CYP2D6?', 'Which drug is activated by CYP2D6?'), o: [t('Кодеин → морфин', 'Codeine → morphine'), t('Пеницилин', 'Penicillin'), t('Инсулин', 'Insulin'), t('Хепарин', 'Heparin')], a: 0, e: t('Ултрабързите метаболизатори могат да образуват опасно много морфин.', 'Ultrarapid metabolisers can form dangerously large amounts of morphine.') },
  { q: t('Кой изотоп се използва при PET с FDG?', 'Which isotope is used in FDG PET?'), o: ['¹⁸F', '⁹⁹ᵐTc', '¹³¹I', '²²³Ra'], a: 0, e: t('¹⁸F има T½ ≈ 110 мин и излъчва позитрони.', '¹⁸F has T½ ≈ 110 min and emits positrons.') }
]

/** One-compartment pharmacokinetic model (first-order elimination). */
export function concentration({ dose, F = 1, vd, thalf, tau, n, route = 'oral', ka = 1.5, loading = 0 }, tHours) {
  const k = Math.LN2 / thalf
  const kaEff = Math.abs(ka - k) < 1e-6 ? ka * 1.001 : ka
  let c = 0
  for (let i = 0; i < n; i++) {
    const td = tHours - i * tau
    if (td < 0) break
    const amt = i === 0 && loading > 0 ? loading : dose
    if (route === 'iv') c += (amt / vd) * Math.exp(-k * td)
    else c += ((F * amt * kaEff) / (vd * (kaEff - k))) * (Math.exp(-k * td) - Math.exp(-kaEff * td))
  }
  return c
}

/** Steady-state summary for repeated dosing (one-compartment). */
export function steadyState({ dose, F = 1, vd, thalf, tau }) {
  const k = Math.LN2 / thalf
  const cl = k * vd
  return {
    k,
    cl,
    cssAvg: (F * dose) / (cl * tau),
    accumulation: 1 / (1 - Math.exp(-k * tau)),
    tSteady: 5 * thalf
  }
}

/**
 * Teaching presets for the simulator (approximate adult values, 70 kg).
 * band: the target zone shaded on the plot; refs: extra reference lines; scale converts mg/L to the display unit.
 */
export const PK_DRUGS = [
  {
    id: 'paracetamol',
    name: t('Парацетамол', 'Paracetamol'),
    dose: 1000,
    doseUnit: 'mg',
    F: 0.85,
    vd: 65,
    thalf: 2.5,
    tau: 6,
    route: 'oral',
    unit: 'mg/L',
    band: [10, 20],
    note: t('Аналгетичните нива са около 10–20 mg/L. Максимумът за възрастен обикновено е 4 g на ден. Токсичността при предозиране се оценява по номограма според часа на приема.', 'Analgesic levels are about 10–20 mg/L; the usual adult maximum is 4 g a day. Toxicity after an overdose is judged on a nomogram by time since ingestion.')
  },
  {
    id: 'gentamicin',
    name: t('Гентамицин', 'Gentamicin'),
    dose: 120,
    doseUnit: 'mg',
    F: 1,
    vd: 18,
    thalf: 2.5,
    tau: 8,
    route: 'iv',
    unit: 'mg/L',
    refs: [
      { v: 15, label: t('цел за пик', 'peak target') },
      { v: 1, label: t('пред доза < 1', 'trough < 1') }
    ],
    note: t('Убива бактериите в зависимост от пика. Еднократната дневна доза (≈ 5–7 mg/kg) дава висок пик и ниска стойност преди следващата доза. Така токсичността за ушите и бъбреците е по-малка.', 'Kills bacteria in proportion to the peak. A single daily dose (≈ 5–7 mg/kg) gives a high peak and a low trough before the next dose, with less toxicity to ears and kidneys.')
  },
  {
    id: 'digoxin',
    name: t('Дигоксин', 'Digoxin'),
    dose: 0.25,
    doseUnit: 'mg',
    F: 0.7,
    vd: 500,
    thalf: 36,
    tau: 24,
    route: 'oral',
    unit: 'µg/L',
    scale: 1000,
    band: [0.5, 2],
    note: t('Тесен терапевтичен индекс. Дългият полуживот означава около седмица до стационарно състояние – затова понякога се дава натоварваща доза. Пробата се взема поне 6 ч след приема.', 'Narrow therapeutic index; the long half-life means about a week to steady state – which is why a loading dose is sometimes given. Samples are taken at least 6 h after a dose.')
  },
  {
    id: 'lithium',
    name: t('Литий', 'Lithium'),
    dose: 10.8,
    doseUnit: 'mmol',
    F: 1,
    vd: 50,
    thalf: 20,
    tau: 12,
    route: 'oral',
    unit: 'mmol/L',
    band: [0.4, 1.0],
    note: t('400 mg литиев карбонат ≈ 10,8 mmol литий. Целево ниво около 0,4–1,0 mmol/L, измерено 12 ч след последната доза. Нивото се покачва при дехидратация и при прием на НСПВС, АСЕ инхибитори или диуретици.', '400 mg lithium carbonate ≈ 10.8 mmol lithium. Target about 0.4–1.0 mmol/L, measured 12 h after the last dose; levels rise with dehydration, NSAIDs, ACE inhibitors or diuretics.')
  }
]
