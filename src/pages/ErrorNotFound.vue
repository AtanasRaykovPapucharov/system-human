<template>
  <q-page class="page-pad nf">
    <div class="nf__code t-display">404</div>
    <h1 class="t-h2">{{ $t('notFound.title') }}</h1>
    <p class="t-body t-muted">{{ $t('notFound.text') }}</p>
    <q-btn unelevated no-caps color="primary" :label="$t('notFound.back')" to="/" />
  </q-page>
</template>

<script setup>
defineOptions({ name: 'ErrorNotFound' })
</script>

<style scoped>
.nf {
  display: grid;
  place-content: center;
  justify-items: start;
  gap: 12px;
  min-height: 70vh;
}
.nf__code {
  font-size: clamp(5rem, 18vw, 10rem);
  color: var(--accent);
}
</style>
