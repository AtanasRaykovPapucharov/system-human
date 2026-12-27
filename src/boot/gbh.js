// Връзка с Game Book Hub (gamebookhub.com/systemhuman/): прогресът в облака, трофеите в профила.
// Първо в boot списъка – сваля прогреса от облака, преди store-овете да го прочетат от localStorage.
// Без мрежа или отворена направо (не от хъба) – играта работи само локално, както досега.
import { defineBoot } from '@quasar/app-vite'
import { gbh } from 'src/gbh.js'

const GBH_API = 'https://cnuswftyjhnbghkxkqup.supabase.co/functions/v1/gbh-api'

export default defineBoot(async ({ router }) => {
  // токените от хъба не трябва да остават в адреса
  router?.isReady().then(() => {
    const q = { ...router.currentRoute.value.query }
    if ('gbh_api' in q || 'gbh_token' in q) {
      delete q.gbh_api
      delete q.gbh_token
      router.replace({ query: q })
    }
  })

  try {
    await gbh.init({ book: 'system-human', apiUrl: GBH_API })
    // sh.progress и sh.game – прогресът; sh.settings (език, тема, качество) е за устройството
    await gbh.syncStorage({ prefix: 'sh.', exclude: ['sh.settings'] })
  } catch (e) {
    console.warn('[gbh]', e)
  }
})
