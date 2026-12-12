import { describe, it, expect } from 'vitest'
import { systems, partsById, diseasesById, systemsById } from 'src/data'
import { generateQuiz } from 'src/composables/quizGenerator'

const topics = ['all', ...systems.map((s) => s.id)]

describe('quiz generator', () => {
  for (const sex of ['female', 'male']) {
    for (const topic of topics) {
      it(`builds 10 valid questions: ${topic} (${sex})`, () => {
        for (let run = 0; run < 15; run++) {
          const qs = generateQuiz(topic, 10, sex)
          expect(qs).toHaveLength(10)
          for (const q of qs) {
            const ids = q.options.map((o) => o.id)
            expect(new Set(ids).size, q.kind).toBe(ids.length)
            expect(ids, q.kind).toContain(q.answer)
            if (q.kind === 'partFunction') {
              // exactly one option may have the asked function
              const fn = q.prompt.params.fn.bg
              const matches = ids.filter((id) => partsById[id].functions.some((f) => f.bg === fn))
              expect(matches, fn).toEqual([q.answer])
            }
            if (q.kind === 'diseasePart') {
              const d = Object.values(diseasesById).find((x) => x.name === q.prompt.params.disease)
              expect(ids.filter((id) => d.parts.includes(id))).toEqual([q.answer])
            }
            if (q.kind === 'partSystem') expect(systemsById[q.answer]).toBeTruthy()
          }
        }
      })
    }
  }
})
