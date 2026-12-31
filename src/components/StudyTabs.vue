<template>
  <nav class="study-tabs scroll-x" :aria-label="$t('nav.learn')">
    <router-link v-for="tab in tabs" :key="tab.to" :to="tab.to" class="study-tabs__tab" :class="{ on: $route.path === tab.to }">
      <q-icon :name="tab.icon" size="18px" />{{ $t(tab.label) }}
    </router-link>
  </nav>
</template>

<script setup>
const tabs = [
  { to: '/quiz', icon: 'sym_r_quiz', label: 'nav.quiz' },
  { to: '/cards', icon: 'sym_r_style', label: 'nav.cards' },
  { to: '/diseases', icon: 'sym_r_coronavirus', label: 'nav.diseases' },
  { to: '/imaging', icon: 'sym_r_radiology', label: 'nav.imaging' },
  { to: '/pharma', icon: 'sym_r_medication', label: 'nav.pharma' },
  { to: '/hormones', icon: 'sym_r_hub', label: 'nav.hormones' },
  { to: '/peptides', icon: 'sym_r_polymer', label: 'nav.peptides' },
  { to: '/glossary', icon: 'sym_r_menu_book', label: 'nav.glossary' }
]
</script>

<style lang="scss" scoped>
.study-tabs {
  display: flex;
  width: max-content;
  max-width: 100%;
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background: var(--bg-2);
  border: 1px solid var(--line);
  margin-bottom: 24px;
  &__tab {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 10px;
    color: var(--muted);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.9375rem;
    white-space: nowrap;
    &.on {
      background: var(--surface-solid);
      color: var(--ink);
    }
  }
}
</style>
