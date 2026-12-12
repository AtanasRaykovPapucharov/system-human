<template>
  <router-view />
</template>

<script setup>
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { systemsById, partsById, tr } from 'src/data'

defineOptions({ name: 'App' })

const route = useRoute()
const { t, locale } = useI18n()

// keep the browser tab title in sync with the page and the language
watchEffect(() => {
  const app = t('app.name')
  const l = locale.value
  let title = ''
  if (route.name === 'explore') {
    const part = partsById[route.params.partId]
    const sys = systemsById[route.params.systemId]
    title = part ? tr(part.name, l) : sys ? tr(sys.name, l) : t('nav.explore')
  } else if (route.name && route.name !== 'home') {
    title = t(route.name === 'notFound' ? 'notFound.short' : `nav.${route.name}`)
  }
  document.title = title ? `${title} · ${app}` : `${app} — ${t('app.tagline')}`
})
</script>
