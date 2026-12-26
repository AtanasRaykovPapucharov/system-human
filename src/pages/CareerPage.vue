<template>
  <q-page class="page-pad career">
    <div class="career__top">
      <!-- hospital ID badge -->
      <article class="idcard" :style="{ '--rk': rankColor }">
        <div class="idcard__strip">
          <BrandMark class="idcard__logo" />
          <span>{{ $t('career.hospital') }}</span>
        </div>
        <div class="idcard__body">
          <div class="idcard__photo">
            <q-icon :name="game.rank.icon" size="46px" />
          </div>
          <div class="idcard__info">
            <label class="idcard__name">
              <span class="t-small t-muted">{{ $t('career.nameLabel') }}</span>
              <input v-model.trim="settings.playerName" :placeholder="$t('career.namePlaceholder')" maxlength="32" />
            </label>
            <span class="idcard__rank">{{ tx(game.rankName) }}</span>
            <span class="t-small t-muted">{{ $t('career.level', { n: game.level }) }} · {{ game.xp }} XP</span>
          </div>
        </div>
        <div class="idcard__xp">
          <div class="idcard__bar"><i :style="{ width: game.levelProgress * 100 + '%' }" /></div>
          <span class="t-small t-muted">{{ game.xpToNext ? $t('career.toNext', { xp: game.xpToNext }) : $t('career.maxLevel') }}</span>
        </div>
        <div class="idcard__track">
          <span class="t-small t-muted">{{ $t('career.track') }}</span>
          <q-btn-toggle v-model="settings.track" no-caps unelevated dense rounded toggle-color="primary" :options="trackOpts" />
        </div>
        <div class="idcard__barcode" aria-hidden="true" />
      </article>

      <div class="career__side">
        <dl class="stats">
          <div>
            <dt><q-icon name="sym_r_local_fire_department" />{{ $t('career.streakTitle') }}</dt>
            <dd>{{ game.streak.count }}<small> / {{ $t('career.best') }} {{ game.streak.best }}</small></dd>
          </div>
          <div>
            <dt><q-icon name="sym_r_emergency" />{{ $t('er.patients') }}</dt>
            <dd>{{ game.stats.patients }}</dd>
          </div>
          <div>
            <dt><q-icon name="sym_r_diagnosis" />{{ $t('career.accuracy') }}</dt>
            <dd>{{ Math.round(game.accuracy * 100) }}%</dd>
          </div>
          <div>
            <dt><q-icon name="sym_r_radiology" />{{ $t('career.imaging') }}</dt>
            <dd>{{ game.stats.imagingCorrect }}</dd>
          </div>
          <div>
            <dt><q-icon name="sym_r_science" />{{ $t('nav.lab') }}</dt>
            <dd>{{ game.labTotalStars }}<small> / {{ TOTAL_STARS }} ★</small></dd>
          </div>
          <div>
            <dt><q-icon name="sym_r_assignment" />{{ $t('career.shifts') }}</dt>
            <dd>{{ game.stats.shifts }}</dd>
          </div>
          <div>
            <dt><q-icon name="sym_r_accessibility_new" />{{ $t('career.organs') }}</dt>
            <dd>{{ progress.studied.size }}<small> / {{ partCount }}</small></dd>
          </div>
        </dl>
        <MissionsCard />
      </div>
    </div>

    <section class="block-s">
      <h2 class="t-h2">{{ $t('career.ladder') }}</h2>
      <ol class="ladder">
        <li v-for="(r, i) in RANKS" :key="r.id" :class="{ done: game.level >= i * 3 + 1, cur: game.rank.id === r.id }">
          <span class="ladder__icon"><q-icon :name="game.level >= i * 3 + 1 ? r.icon : 'sym_r_lock'" size="22px" /></span>
          <span class="ladder__name">{{ tx(rankTitle(r, settings.track)) }}</span>
          <span class="ladder__lvl t-small t-muted">{{ $t('career.fromLevel', { n: i * 3 + 1 }) }}</span>
        </li>
      </ol>
    </section>

    <section class="block-s">
      <div class="row-head">
        <h2 class="t-h2">{{ $t('career.revise') }}</h2>
        <q-btn v-if="game.weakSpots.length" unelevated no-caps color="primary" icon="sym_r_emergency" :label="$t('career.reviseShift')" to="/er" />
      </div>
      <p class="t-body t-muted measure">{{ game.weakSpots.length ? $t('career.reviseText') : $t('career.reviseEmpty') }}</p>
      <ul v-if="game.weakSpots.length" class="weak">
        <li v-for="w in game.weakSpots" :key="w.id" :style="{ '--c': systemsById[diseasesById[w.id].systemId].color }">
          <router-link :to="{ path: `/explore/${diseasesById[w.id].systemId}`, query: { mode: 'diseases', disease: w.id } }" class="weak__item">
            <span class="sys-dot" :style="{ '--c': systemsById[diseasesById[w.id].systemId].color }" />
            <span class="weak__name">{{ tx(diseasesById[w.id].name) }}</span>
            <span class="t-small t-muted">{{ $t('career.missed', w.n) }}</span>
          </router-link>
        </li>
      </ul>
    </section>

    <section id="badges" class="block-s">
      <div class="row-head">
        <h2 class="t-h2">{{ $t('badges.title') }}</h2>
        <span class="t-body t-muted">{{ unlocked }} / {{ allBadges.length }}</span>
      </div>
      <ul class="badges">
        <li v-for="b in badges" :key="b.id" class="badge" :class="{ on: progress.badges[b.id] }">
          <span class="badge__icon"><q-icon :name="b.icon" size="24px" /></span>
          <span class="badge__text">
            <b>{{ tx(b.name) }}</b>
            <span class="t-small t-muted">{{ tx(b.hint) }}</span>
          </span>
        </li>
      </ul>
      <h3 class="t-h3 q-mt-lg q-mb-sm">{{ $t('badges.systems') }}</h3>
      <ul class="sys-badges">
        <li v-for="b in systemBadges" :key="b.id" :style="{ '--c': b.color }" :class="{ on: progress.badges[b.id] }">
          <router-link :to="`/explore/${b.id.slice(7)}`" class="sys-badge" :title="tx(b.hint)">
            <q-icon :name="b.icon" size="20px" />
            <span class="t-small">{{ tx(b.name) }}</span>
          </router-link>
        </li>
      </ul>
    </section>

    <section class="block-s danger">
      <q-btn flat no-caps dense icon="sym_r_restart_alt" :label="$t('home.resetProgress')" class="t-muted" @click="confirmReset" />
    </section>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { systemsById, diseasesById, partsById } from 'src/data'
import { badges, systemBadges, allBadges } from 'src/data/badges'
import { useGameStore, RANKS, rankTitle } from 'stores/game'
import { useProgressStore } from 'stores/progress'
import { useSettingsStore } from 'stores/settings'
import { useTx } from 'src/composables/useTx'
import BrandMark from 'components/BrandMark.vue'
import MissionsCard from 'components/game/MissionsCard.vue'
import { TOTAL_STARS } from 'pages/lab/sims'

defineOptions({ name: 'CareerPage' })

const { t } = useI18n()
const { tx } = useTx()
const $q = useQuasar()
const game = useGameStore()
const progress = useProgressStore()
const settings = useSettingsStore()
const partCount = Object.keys(partsById).length
const trackOpts = computed(() => [
  { value: 'clinical', label: t('career.trackClinical'), icon: 'sym_r_stethoscope' },
  { value: 'physics', label: t('career.trackPhysics'), icon: 'sym_r_science' }
])
const unlocked = computed(() => allBadges.filter((b) => progress.badges[b.id]).length)
const RANK_COLORS = ['#8ea4bd', '#5ec8ff', '#3fd9b8', '#46d4c0', '#86e07b', '#ffd166', '#ffb35c', '#ff8a5c', '#ff6b8a', '#c9a2ff']
const rankColor = computed(() => RANK_COLORS[RANKS.findIndex((r) => r.id === game.rank.id)])

function confirmReset() {
  $q.dialog({
    title: t('home.resetProgress'),
    message: t('home.resetConfirm'),
    cancel: { flat: true, noCaps: true, label: t('common.no') },
    ok: { unelevated: true, noCaps: true, color: 'negative', label: t('common.yes') }
  }).onOk(() => {
    progress.reset()
    game.reset()
  })
}
</script>

<style lang="scss" scoped>
.career {
  max-width: 1180px;
  &__top {
    display: grid;
    grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
    gap: 20px;
    align-items: start;
  }
  &__side {
    display: grid;
    gap: 16px;
  }
}
@media (max-width: 860px) {
  .career__top {
    grid-template-columns: 1fr;
  }
}
.idcard {
  border-radius: 22px;
  overflow: hidden;
  background: var(--surface-solid);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  &__strip {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 18px;
    background: linear-gradient(90deg, var(--rk), color-mix(in srgb, var(--rk) 55%, #0c1a2c));
    color: #04110f;
    font: 700 0.8125rem/1.2 var(--font-body);
  }
  &__logo {
    width: 26px;
    height: 26px;
    color: #04110f;
  }
  &__body {
    display: flex;
    gap: 16px;
    padding: 20px 18px 12px;
  }
  &__photo {
    flex: none;
    width: 92px;
    height: 112px;
    border-radius: 14px;
    display: grid;
    place-items: center;
    background: var(--bg-2);
    border: 1px solid var(--line);
    color: var(--rk);
  }
  &__info {
    display: grid;
    gap: 4px;
    align-content: start;
    min-width: 0;
  }
  &__name input {
    width: 100%;
    border: 0;
    border-bottom: 1px dashed var(--line-strong);
    background: transparent;
    color: var(--ink);
    font: 650 1.2rem/1.4 var(--font-body);
    padding: 2px 0;
    outline: 0;
    &:focus {
      border-bottom-color: var(--accent);
    }
    &::placeholder {
      color: var(--muted);
      font-weight: 500;
    }
  }
  &__rank {
    font: 600 1rem/1.3 var(--font-display);
    color: var(--rk);
    margin-top: 6px;
  }
  &__xp {
    padding: 0 18px 14px;
    display: grid;
    gap: 6px;
  }
  &__bar {
    height: 8px;
    border-radius: 8px;
    background: var(--line);
    overflow: hidden;
    i {
      display: block;
      height: 100%;
      background: var(--rk);
      transition: width 0.6s var(--ease);
    }
  }
  &__track {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    padding: 0 20px 12px;
  }
  &__barcode {
    height: 34px;
    margin: 0 18px 16px;
    background: repeating-linear-gradient(90deg, var(--ink) 0 2px, transparent 2px 4px, var(--ink) 4px 5px, transparent 5px 8px, var(--ink) 8px 11px, transparent 11px 13px);
    opacity: 0.55;
    border-radius: 2px;
  }
}
.stats {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  div {
    padding: 14px;
    border-radius: var(--radius-m);
    background: var(--surface);
    border: 1px solid var(--line);
  }
  dt {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8125rem;
    color: var(--muted);
    .q-icon {
      color: var(--accent);
    }
  }
  dd {
    margin: 6px 0 0;
    font: 600 1.6rem/1 var(--font-display);
    font-variant-numeric: tabular-nums;
    small {
      font: 500 0.8125rem var(--font-body);
      color: var(--muted);
    }
  }
}
@media (max-width: 520px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.block-s {
  margin-top: 44px;
  h2 {
    margin-bottom: 14px;
  }
}
.row-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 8px;
  h2 {
    margin: 0;
  }
}
.ladder {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  li {
    display: grid;
    gap: 6px;
    justify-items: center;
    text-align: center;
    padding: 16px 10px;
    border-radius: var(--radius-m);
    border: 1px dashed var(--line-strong);
    opacity: 0.55;
    &.done {
      opacity: 1;
      border-style: solid;
    }
    &.cur {
      border-color: var(--accent);
      background: color-mix(in srgb, var(--accent) 10%, var(--surface));
    }
  }
  &__icon {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--bg-2);
    color: var(--accent);
  }
  &__name {
    font-weight: 650;
    font-size: 0.9375rem;
    line-height: 1.25;
  }
}
@media (max-width: 760px) {
  .ladder {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.weak {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 8px;
  &__item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid var(--line);
    border-left: 3px solid var(--c);
    background: var(--surface);
    color: var(--ink);
    text-decoration: none;
  }
  &__name {
    flex: 1;
    font-weight: 600;
  }
}
.badges {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 10px;
}
.badge {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border-radius: var(--radius-m);
  border: 1px dashed var(--line-strong);
  opacity: 0.55;
  &__icon {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--bg-2);
    color: var(--muted);
  }
  &__text {
    display: grid;
    gap: 2px;
  }
  &.on {
    opacity: 1;
    border-style: solid;
    border-color: color-mix(in srgb, #ffd166 45%, transparent);
    background: color-mix(in srgb, #ffd166 8%, var(--surface));
    .badge__icon {
      background: #ffd166;
      color: #0c1a2c;
    }
  }
}
.sys-badges {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  li {
    opacity: 0.5;
    &.on {
      opacity: 1;
    }
  }
}
.sys-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px 8px 10px;
  border-radius: 999px;
  border: 1px dashed var(--line-strong);
  color: var(--ink);
  text-decoration: none;
  .q-icon {
    color: var(--muted);
  }
  li.on & {
    border-style: solid;
    border-color: color-mix(in srgb, var(--c) 60%, transparent);
    background: color-mix(in srgb, var(--c) 14%, var(--surface));
    .q-icon {
      color: var(--c-ink, var(--c));
    }
  }
}
.danger {
  margin-top: 48px;
}
</style>
