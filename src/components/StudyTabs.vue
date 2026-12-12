<template>
  <nav class="study-tabs" aria-label="study">
    <router-link to="/quiz" class="study-tabs__tab" :class="{ on: $route.path === '/quiz' }">
      <q-icon name="sym_r_quiz" size="18px" />{{ $t('nav.quiz') }}
    </router-link>
    <router-link to="/cards" class="study-tabs__tab" :class="{ on: $route.path === '/cards' }">
      <q-icon name="sym_r_style" size="18px" />{{ $t('nav.cards') }}
    </router-link>
  </nav>
</template>

<style lang="scss" scoped>
.study-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background: var(--bg-2);
  border: 1px solid var(--line);
  margin-bottom: 24px;
  &__tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-radius: 10px;
    color: var(--muted);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.9375rem;
    &.on {
      background: var(--surface-solid);
      color: var(--ink);
    }
  }
}
</style>
