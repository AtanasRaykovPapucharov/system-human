<template>
  <q-page class="page-pad img">
    <StudyTabs />
    <header class="img__head">
      <h1 class="t-h1">{{ $t('imaging.title') }}</h1>
      <p class="t-body t-muted measure">{{ $t('imaging.lead') }}</p>
    </header>

    <section class="doses">
      <h2 class="t-h3">{{ $t('imaging.doseTitle') }}</h2>
      <p class="t-small t-muted measure">{{ $t('imaging.doseLead') }}</p>
      <ul class="doses__list">
        <li v-for="d in DOSE_SCALE" :key="d.id" class="dose" :class="{ ref: d.ref }">
          <span class="dose__name">{{ tx(d.name) }}</span>
          <span class="dose__track"><i :style="{ width: width(d.value) + '%' }" /></span>
          <span class="dose__val">{{ fmt(d.value) }} mSv</span>
        </li>
      </ul>
      <p class="t-small t-muted doses__note">{{ $t('imaging.doseNote') }}</p>
    </section>

    <section class="mods">
      <article v-for="m in tests" :key="m.id" class="mod" :class="m.kind">
        <header class="mod__head">
          <span class="mod__icon"><q-icon :name="m.icon" size="24px" /></span>
          <h2 class="t-h3">{{ tx(m.name) }}</h2>
          <span class="mod__tag" :class="m.ionizing ? 'ion' : 'safe'">{{ m.ionizing ? $t('imaging.ionizing') : $t('imaging.nonIonizing') }}</span>
        </header>
        <p class="t-small">{{ tx(m.principle) }}</p>
        <p v-if="m.dose" class="mod__dose t-small"><q-icon name="sym_r_radiology" size="16px" />{{ tx(m.dose.label) }}</p>
        <p v-if="m.caution" class="mod__dose t-small"><q-icon name="sym_r_warning" size="16px" />{{ tx(m.caution) }}</p>
        <ul class="mod__uses t-small">
          <li v-for="(u, i) in m.uses" :key="i">{{ tx(u) }}</li>
        </ul>
      </article>
    </section>

    <aside class="img__cta">
      <q-icon name="sym_r_emergency" size="28px" />
      <div>
        <h2 class="t-h3">{{ $t('imaging.ctaTitle') }}</h2>
        <p class="t-small t-muted q-mb-sm">{{ $t('imaging.ctaText') }}</p>
        <q-btn unelevated no-caps color="primary" :label="$t('imaging.ctaBtn')" to="/er" />
        <q-btn flat no-caps :label="$t('imaging.ctaQuiz')" to="/quiz?topic=physics" class="q-ml-sm" />
      </div>
    </aside>
  </q-page>
</template>

<script setup>
import { tests, DOSE_SCALE } from 'src/data/clinical'
import { useTx } from 'src/composables/useTx'
import StudyTabs from 'components/StudyTabs.vue'

defineOptions({ name: 'ImagingPage' })
const { tx, locale } = useTx()

// logarithmic scale 0.0005 … 50 mSv
const lo = Math.log10(0.0005)
const hi = Math.log10(50)
const width = (v) => Math.max(2, ((Math.log10(v) - lo) / (hi - lo)) * 100)
const fmt = (v) => v.toLocaleString(locale.value === 'bg' ? 'bg-BG' : 'en-GB', { maximumFractionDigits: 3 })
</script>

<style lang="scss" scoped>
.img {
  &__head {
    margin-bottom: 24px;
    p {
      margin-top: 12px;
    }
  }
  &__cta {
    display: flex;
    gap: 16px;
    margin-top: 32px;
    padding: 20px;
    border-radius: var(--radius-l);
    border: 1px dashed var(--line-strong);
    .q-icon {
      color: var(--accent);
    }
  }
}
.doses {
  padding: 22px;
  border-radius: var(--radius-l);
  background: var(--surface);
  border: 1px solid var(--line);
  margin-bottom: 28px;
  &__list {
    list-style: none;
    margin: 16px 0 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  &__note {
    margin: 14px 0 0;
  }
}
.dose {
  display: grid;
  grid-template-columns: minmax(150px, 230px) minmax(0, 1fr) 84px;
  gap: 12px;
  align-items: center;
  &__name {
    font-size: 0.9375rem;
  }
  &__track {
    height: 12px;
    border-radius: 6px;
    background: var(--bg-2);
    overflow: hidden;
    i {
      display: block;
      height: 100%;
      border-radius: 6px;
      background: linear-gradient(90deg, #3ddc84, #ffd166 55%, #ff6b7a);
    }
  }
  &__val {
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    white-space: nowrap;
  }
  &.ref {
    .dose__name {
      font-weight: 650;
    }
    .dose__track i {
      background: var(--accent);
    }
  }
}
@media (max-width: 600px) {
  .dose {
    grid-template-columns: minmax(0, 1fr) 76px;
    &__track {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
}
.mods {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 12px;
}
.mod {
  padding: 18px;
  border-radius: var(--radius-l);
  background: var(--surface-solid);
  border: 1px solid var(--line);
  &.imaging {
    border-top: 3px solid var(--accent);
  }
  &__head {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 8px;
    h2 {
      flex: 1;
      min-width: 0;
    }
  }
  &__icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: grid;
    place-items: center;
    background: var(--bg-2);
    color: var(--accent);
  }
  &__tag {
    font: 600 0.75rem/1 var(--font-body);
    padding: 5px 9px;
    border-radius: 999px;
    &.ion {
      background: color-mix(in srgb, #ffd166 22%, transparent);
      color: var(--ink);
    }
    &.safe {
      background: color-mix(in srgb, #3ddc84 20%, transparent);
      color: var(--ink);
    }
  }
  &__dose {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    color: var(--muted);
    margin: 6px 0;
  }
  &__uses {
    margin: 8px 0 0;
    padding-left: 1.1em;
  }
}
</style>
