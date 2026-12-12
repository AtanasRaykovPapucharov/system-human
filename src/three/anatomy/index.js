import { buildSkeletal } from './skeletal'
import { buildMuscular } from './muscular'
import { buildNervous } from './nervous'
import { buildEndocrine } from './endocrine'
import { buildCardiovascular } from './cardiovascular'
import { buildRespiratory } from './respiratory'
import { buildDigestive } from './digestive'
import { buildUrinary } from './urinary'
import { buildLymphatic } from './lymphatic'
import { buildSensory } from './sensory'
import { buildReproductive } from './reproductive'
import { buildIntegumentary } from './integumentary'

/** Ordered list of model builders. The skin is generated separately (body/shell.js). */
export const BUILDERS = [
  buildSkeletal,
  buildMuscular,
  buildNervous,
  buildEndocrine,
  buildCardiovascular,
  buildRespiratory,
  buildDigestive,
  buildUrinary,
  buildLymphatic,
  buildSensory,
  buildReproductive,
  buildIntegumentary
]
