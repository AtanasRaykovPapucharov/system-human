// Game Book Hub: адресът на хъба и дали играта е отворена през него.
import { gbh } from 'src/gbh.js'

export const HUB_URL = 'https://gamebookhub.com'

/** отворена като път на хъба (gamebookhub.com/systemhuman/) */
export const inHub = typeof location !== 'undefined' && /(^|\.)gamebookhub\.com$/.test(location.hostname)

/** отключено постижение → трофей в профила в хъба (непознатите id-та хъбът ги пропуска) */
export function reportBadge(id) {
  gbh.ending(id).catch(() => {})
}

/** постиженията, отключени преди връзката с хъба (или на друго устройство) */
export function reportBadges(ids) {
  const sent = new Set(gbh.localEndings())
  for (const id of ids) if (!sent.has(id)) reportBadge(id)
}

/** „Докъде си стигнал“ – показва се в профила в хъба */
export function reportStatus(studied, total) {
  if (!total) return
  gbh.status({
    label: `Изучени органи: ${studied} от ${total}`,
    label_en: `Organs studied: ${studied} of ${total}`,
    percent: Math.round((studied / total) * 100)
  })
}
