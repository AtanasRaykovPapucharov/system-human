import { watch } from 'vue'

/**
 * Tiny persistence helper: hydrates selected state keys from localStorage
 * and writes them back on change. Sets are stored as arrays.
 */
export function persist(store, key, fields) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const data = JSON.parse(raw)
      fields.forEach((f) => {
        if (data[f] === undefined) return
        store.$state[f] = store.$state[f] instanceof Set ? new Set(data[f]) : data[f]
      })
    }
  } catch {
    /* corrupted storage – ignore */
  }

  watch(
    () => fields.map((f) => store.$state[f]),
    () => {
      const out = {}
      fields.forEach((f) => {
        const v = store.$state[f]
        out[f] = v instanceof Set ? [...v] : v
      })
      try {
        localStorage.setItem(key, JSON.stringify(out))
      } catch {
        /* quota / private mode */
      }
    },
    { deep: true }
  )
}
