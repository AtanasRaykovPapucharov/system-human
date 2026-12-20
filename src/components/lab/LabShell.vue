<template>
  <q-page class="lab-shell" :style-fn="pageStyle">
    <header class="lab-shell__head">
      <q-btn flat dense no-caps icon="sym_r_arrow_back" :label="$t('lab.title')" to="/lab" class="t-muted" />
      <div class="lab-shell__title">
        <q-icon :name="icon" size="24px" />
        <h1 class="t-h2">{{ title }}</h1>
      </div>
      <span class="lab-shell__stars" :aria-label="$t('lab.stars', { n: stars, total: maxStars })">
        <q-icon v-for="i in maxStars" :key="i" name="sym_r_star" :class="{ on: i <= stars }" size="20px" />
      </span>
    </header>
    <div class="lab-shell__body">
      <div class="lab-shell__stage">
        <slot name="stage" />
      </div>
      <aside class="lab-shell__panel">
        <slot />
      </aside>
    </div>
  </q-page>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  icon: { type: String, default: 'sym_r_science' },
  stars: { type: Number, default: 0 },
  maxStars: { type: Number, default: 3 }
})
const pageStyle = (offset) => ({ minHeight: `calc(100dvh - ${offset}px)` })
</script>

<style lang="scss" scoped>
.lab-shell {
  display: flex;
  flex-direction: column;
  padding: 12px clamp(12px, 2.5vw, 28px) calc(var(--footer-h) + 16px);
  &__head {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 10px;
  }
  &__title {
    display: flex;
    align-items: center;
    gap: 10px;
    .q-icon {
      color: var(--accent);
    }
  }
  &__stars {
    margin-left: auto;
    display: inline-flex;
    gap: 2px;
    color: var(--line-strong);
    .on {
      color: #ffd166;
    }
  }
  &__body {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) clamp(320px, 30vw, 420px);
    gap: 14px;
    min-height: 0;
  }
  &__stage {
    position: relative;
    min-height: 420px;
    border-radius: var(--radius-l);
    border: 1px solid var(--line);
    overflow: hidden;
    background:
      radial-gradient(ellipse 60% 70% at 50% 45%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 70%),
      linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 36px 36px,
      linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 36px 36px;
  }
  &__panel {
    display: grid;
    gap: 12px;
    align-content: start;
    max-height: calc(100dvh - var(--header-h) - 90px);
    overflow-y: auto;
    padding-right: 2px;
  }
}
@media (min-width: 1024px) {
  .lab-shell {
    padding-bottom: 16px;
  }
}
@media (max-width: 900px) {
  .lab-shell__body {
    grid-template-columns: 1fr;
  }
  .lab-shell__stage {
    min-height: 0;
    height: 52dvh;
  }
  .lab-shell__panel {
    max-height: none;
    overflow: visible;
  }
}
</style>
