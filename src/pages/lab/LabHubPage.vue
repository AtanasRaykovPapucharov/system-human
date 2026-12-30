<template>
  <q-page class="page-pad hub">
    <header class="hub__head">
      <div>
        <h1 class="t-h1">{{ $t('lab.title') }}</h1>
        <p class="t-body t-muted measure">{{ $t('lab.lead') }}</p>
      </div>
      <div class="hub__total" :aria-label="$t('lab.stars', { n: game.labTotalStars, total })">
        <q-icon name="sym_r_star" size="26px" />
        <b>{{ game.labTotalStars }}</b>
        <span class="t-small t-muted">/ {{ total }}</span>
      </div>
    </header>

    <aside v-if="settings.track !== 'physics'" class="hub__track">
      <q-icon name="sym_r_badge" size="26px" />
      <p class="q-ma-none t-small">{{ $t('lab.trackText') }}</p>
      <q-btn unelevated no-caps color="primary" icon="sym_r_science" :label="$t('lab.trackBtn')" @click="settings.track = 'physics'" />
    </aside>

    <div class="sims">
      <router-link v-for="s in SIMS" :key="s.id" :to="`/lab/${s.id}`" class="sim" :style="{ '--c': s.color }">
        <span class="sim__icon"><q-icon :name="s.icon" size="30px" /><i v-if="s.seq" class="sim__seq" :aria-label="$t('lab.step', { n: s.seq })">{{ s.seq }}</i></span>
        <span class="sim__body">
          <span class="sim__name t-h3">{{ $t(`lab.sims.${s.id}.name`) }}</span>
          <span class="t-small t-muted">{{ $t(`lab.sims.${s.id}.text`) }}</span>
          <span class="sim__tags">
            <span v-for="tag in s.tags" :key="tag" class="sim__tag">{{ tag }}</span>
          </span>
        </span>
        <span class="sim__stars">
          <q-icon v-for="i in s.stars" :key="i" name="sym_r_star" :class="{ on: i <= game.labStars(s.id) }" size="18px" />
        </span>
      </router-link>
    </div>

    <aside class="hub__quiz">
      <q-icon name="sym_r_quiz" size="28px" />
      <div>
        <h2 class="t-h3">{{ $t('lab.quizTitle') }}</h2>
        <p class="t-small t-muted q-mb-sm">{{ $t('lab.quizText') }}</p>
        <q-btn unelevated no-caps color="primary" :label="$t('lab.quizBtn')" to="/quiz?topic=physics" />
        <q-btn flat no-caps :label="$t('nav.imaging')" to="/imaging" class="q-ml-sm" />
      </div>
    </aside>
  </q-page>
</template>

<script setup>
import { useGameStore } from 'stores/game'
import { useSettingsStore } from 'stores/settings'
import { SIMS } from './sims'

defineOptions({ name: 'LabHubPage' })
const game = useGameStore()
const settings = useSettingsStore()
const total = SIMS.reduce((n, s) => n + s.stars, 0)
</script>

<style lang="scss" scoped>
.hub {
  &__head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 16px;
    margin-bottom: 24px;
    p {
      margin-top: 10px;
    }
  }
  &__total {
    display: flex;
    align-items: baseline;
    gap: 6px;
    .q-icon {
      color: #ffd166;
      align-self: center;
    }
    b {
      font: 600 1.8rem/1 var(--font-display);
    }
  }
  &__track {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    margin-bottom: 16px;
    padding: 14px 18px;
    border-radius: var(--radius-m);
    background: color-mix(in srgb, var(--accent) 8%, var(--bg-2));
    border: 1px solid var(--line-strong);
    > .q-icon {
      color: var(--accent);
    }
    p {
      flex: 1;
      min-width: 220px;
      line-height: 1.5;
    }
  }
  &__quiz {
    display: flex;
    gap: 16px;
    margin-top: 28px;
    padding: 20px;
    border-radius: var(--radius-l);
    border: 1px dashed var(--line-strong);
    > .q-icon {
      color: var(--accent);
    }
  }
}
.sims {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
  gap: 12px;
}
.sim {
  display: flex;
  gap: 16px;
  padding: 20px;
  border-radius: var(--radius-l);
  background: var(--surface);
  border: 1px solid var(--line);
  color: var(--ink);
  text-decoration: none;
  transition: border-color 0.2s var(--ease);
  &:hover,
  &:focus-visible {
    border-color: var(--c);
  }
  &__seq {
    position: absolute;
    right: -6px;
    bottom: -6px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--c);
    color: #06141a;
    font: 700 0.75rem/1 var(--font-display);
    font-style: normal;
  }
  &__icon {
    position: relative;
    flex: none;
    width: 56px;
    height: 56px;
    border-radius: 16px;
    display: grid;
    place-items: center;
    background: color-mix(in srgb, var(--c) 16%, var(--bg-2));
    color: var(--c);
  }
  &__body {
    flex: 1;
    display: grid;
    gap: 6px;
    align-content: start;
  }
  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }
  &__tag {
    font: 600 0.75rem/1 var(--font-body);
    padding: 5px 8px;
    border-radius: 999px;
    background: var(--bg-2);
    color: var(--muted);
  }
  &__stars {
    display: flex;
    gap: 1px;
    align-self: flex-start;
    color: var(--line-strong);
    .on {
      color: #ffd166;
    }
  }
}
body.body--light .sim__icon {
  color: color-mix(in srgb, var(--c) 60%, #000);
}
</style>
