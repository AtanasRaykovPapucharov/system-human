import { t } from './helpers'
import { systems, partsById, allDiseases } from './index'

const totalParts = () => Object.keys(partsById).length
const systemDone = (p, sys) => sys.partIds.every((id) => p.studied.has(id))

/**
 * Achievements. `test(progress)` receives the progress store state.
 * Each system also gets a "mastered" badge (all of its parts studied).
 */
export const badges = [
  {
    id: 'first_step',
    icon: 'sym_r_footprint',
    name: t('Първа стъпка', 'First step'),
    hint: t('Разгледай първия си орган', 'Study your first organ'),
    test: (p) => p.studied.size >= 1
  },
  {
    id: 'explorer_10',
    icon: 'sym_r_explore',
    name: t('Изследовател', 'Explorer'),
    hint: t('Разгледай 10 органа', 'Study 10 organs'),
    test: (p) => p.studied.size >= 10
  },
  {
    id: 'half_body',
    icon: 'sym_r_contrast',
    name: t('Половин човек', 'Half a human'),
    hint: t('Разгледай половината органи и части', 'Study half of all organs and parts'),
    test: (p) => p.studied.size >= totalParts() / 2
  },
  {
    id: 'whole_body',
    icon: 'sym_r_accessibility_new',
    name: t('Целият човек', 'The whole human'),
    hint: t('Разгледай всички органи и части', 'Study every organ and part'),
    test: (p) => p.studied.size >= totalParts()
  },
  {
    id: 'three_systems',
    icon: 'sym_r_workspace_premium',
    name: t('Три системи', 'Three systems'),
    hint: t('Овладей изцяло 3 системи', 'Master 3 whole systems'),
    test: (p) => systems.filter((s) => systemDone(p, s)).length >= 3
  },
  {
    id: 'doctor',
    icon: 'sym_r_stethoscope',
    name: t('Бъдещ лекар', 'Future doctor'),
    hint: t('Прочети за 20 заболявания', 'Read about 20 diseases'),
    test: (p) => p.diseasesSeen.size >= 20
  },
  {
    id: 'all_diseases',
    icon: 'sym_r_medical_information',
    name: t('Диагностик', 'Diagnostician'),
    hint: t('Прочети за всички заболявания', 'Read about every disease'),
    test: (p) => p.diseasesSeen.size >= allDiseases.length
  },
  {
    id: 'quiz_ace',
    icon: 'sym_r_trophy',
    name: t('Отличник', 'Top of the class'),
    hint: t('Реши тест без грешка', 'Score 100% in a quiz'),
    test: (p) => Object.values(p.quizBest).some((v) => v >= 100)
  },
  {
    id: 'quiz_all',
    icon: 'sym_r_psychology',
    name: t('Общ преглед', 'Check-up'),
    hint: t('Поне 80% на теста за всички системи', 'At least 80% in the all-systems quiz'),
    test: (p) => (p.quizBest.all || 0) >= 80
  },
  {
    id: 'finder',
    icon: 'sym_r_target',
    name: t('Точно попадение', 'Bullseye'),
    hint: t('Намери всички органи на модела без грешка', 'Find every organ on the model without a miss'),
    test: (p) => Object.values(p.findBest).some((v) => v >= 100)
  },
  {
    id: 'cards_20',
    icon: 'sym_r_style',
    name: t('Добра памет', 'Good memory'),
    hint: t('Премести 20 карти в кутия 4 или по-горе', 'Move 20 flashcards to box 4 or higher'),
    test: (p) => Object.values(p.cards).filter((c) => c.box >= 4).length >= 20
  }
]

export const systemBadges = systems.map((s) => ({
  id: `system_${s.id}`,
  icon: s.icon,
  color: s.color,
  name: s.name,
  hint: t('Разгледай всички части на системата', 'Study every part of the system'),
  test: (p) => systemDone(p, s)
}))

export const allBadges = [...badges, ...systemBadges]
