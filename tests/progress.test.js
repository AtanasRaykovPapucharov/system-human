import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProgressStore } from 'stores/progress'

describe('flashcards (Leitner boxes)', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('moves up on "know" and back to box 1 on "again"', () => {
    const p = useProgressStore()
    p.reviewCard('heart', true)
    expect(p.cards.heart.box).toBe(2)
    p.reviewCard('heart', true)
    p.reviewCard('heart', true)
    expect(p.cards.heart.box).toBe(4)
    expect(p.cards.heart.due).toBeGreaterThan(Date.now())
    p.reviewCard('heart', false)
    expect(p.cards.heart.box).toBe(1)
    expect(p.studied.has('heart')).toBe(true)
  })

  it('never goes above box 5', () => {
    const p = useProgressStore()
    for (let i = 0; i < 10; i++) p.reviewCard('liver', true)
    expect(p.cards.liver.box).toBe(5)
  })

  it('unlocks a badge only once', () => {
    const p = useProgressStore()
    expect(p.unlockBadge('first_step')).toBe(true)
    expect(p.unlockBadge('first_step')).toBe(false)
  })
})
