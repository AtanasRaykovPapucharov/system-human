import { t } from './helpers'

/** Encouraging notes and study tips shown in the ER lobby and shift reports. */
export const TIPS = [
  t(
    'Грешната диагноза в игра струва нула. Тя е най-евтиният начин да запомниш правилната.',
    'A wrong diagnosis in a game costs nothing. It is the cheapest way to remember the right one.'
  ),
  t(
    'Активното припомняне работи по-добре от препрочитането. Първо опитай да отговориш, после погледни.',
    'Active recall beats re-reading. Try to answer first, then look.'
  ),
  t('Двадесет минути всеки ден побеждават три часа веднъж седмично.', 'Twenty minutes every day beats three hours once a week.'),
  t(
    'Когато ти е тежко, направи само една смяна. Обикновено втората идва сама.',
    'On a hard day, play just one shift. The second one usually follows on its own.'
  ),
  t(
    'Свържи симптома с органа и органа с физиологията. Така знанието престава да е списък и става картина.',
    'Link the symptom to the organ and the organ to the physiology. Knowledge stops being a list and becomes a picture.'
  ),
  t(
    'Образната диагностика е приложна физика: поглъщане, ехо, магнитно поле. Всеки образ е задача по физика с решение.',
    'Imaging is applied physics: absorption, echoes, magnetic fields. Every scan is a physics problem with an answer.'
  ),
  t('Сравнявай се само с вчерашния си резултат.', 'Compare yourself only with your score from yesterday.'),
  t(
    'Всяка грешка показва какво да учиш утре. Списъкът „За преговор“ в Кариера ги пази вместо теб.',
    'Each mistake shows what to study tomorrow. The “To revise” list in Career keeps them for you.'
  ),
  t(
    'Почивката е част от ученето: паметта се затвърждава по време на сън.',
    'Rest is part of learning: memories are consolidated during sleep.'
  ),
  t(
    'Обясни току-що наученото на глас, все едно говориш на пациент. Ако можеш да го кажеш просто, значи го разбираш.',
    'Explain what you just learned out loud, as if to a patient. If you can say it simply, you understand it.'
  ),
  t('Серията от дни е по-ценна от рекорда за един ден.', 'A streak of days is worth more than a one-day record.'),
  t(
    'Всеки опитен лекар е започнал като стажант, който не е знаел отговора. Продължил е да пита.',
    'Every experienced doctor started as an intern who did not know the answer, and kept asking.'
  )
]

export const tipOfDay = (key) => TIPS[[...key].reduce((s, c) => s + c.charCodeAt(0), 0) % TIPS.length]
