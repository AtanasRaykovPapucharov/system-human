import { TOPIC_META } from './topicsMeta'
import { PHARMA, PHARMA_QUIZ } from './pharma'
import { HORMONES, PRINCIPLES, HORMONES_QUIZ } from './hormones'
import { PEPTIDES, PEPTIDES_QUIZ } from './peptides'
import { CATALOG_QUIZ } from './peptideCatalog'

/** Study cards that can be marked as learned (table rows are reference only). */
const sectionKeys = (topic, sections) => sections.filter((s) => !s.table).flatMap((s) => s.items.map((i) => `${topic}:${s.id}:${i.id}`))

const CONTENT = {
  pharma: { quiz: PHARMA_QUIZ, keys: sectionKeys('pharma', PHARMA.sections) },
  hormones: { quiz: HORMONES_QUIZ, keys: [...PRINCIPLES.map((p) => `hormones:principles:${p.id}`), ...HORMONES.map((h) => `hormones:${h.gland}:${h.id}`)] },
  peptides: { quiz: [...PEPTIDES_QUIZ, ...CATALOG_QUIZ], keys: sectionKeys('peptides', PEPTIDES.sections) }
}

/** The three reference sections with their quiz banks and learnable card keys. */
export const TOPICS = TOPIC_META.map((m) => ({ ...m, ...CONTENT[m.id] }))
export const topicsById = Object.fromEntries(TOPICS.map((x) => [x.id, x]))
