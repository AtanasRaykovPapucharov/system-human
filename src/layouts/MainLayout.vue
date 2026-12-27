<template>
  <q-layout view="hHh lpR fFf" class="main-layout">
    <q-header class="app-header" :class="{ 'is-flat': fullscreen }">
      <div class="app-header__inner">
        <!-- отворена през Game Book Hub: връщане към игрите в хъба -->
        <q-btn v-if="inHub" flat round dense icon="sym_r_arrow_back" :href="`${HUB_URL}/#games`" aria-label="Game Book Hub" class="hub-back">
          <q-tooltip>Game Book Hub</q-tooltip>
        </q-btn>
        <router-link to="/" class="brand" :aria-label="$t('nav.home')">
          <BrandMark />
          <span v-if="$q.screen.gt.xs" class="brand__name">{{ $t('app.name') }}</span>
        </router-link>

        <nav v-if="$q.screen.gt.sm" class="app-nav" aria-label="main">
          <router-link v-for="n in nav" :key="n.to" :to="n.to" class="app-nav__link" :class="{ 'is-active': isActive(n) }">
            {{ $t(n.label) }}
          </router-link>
        </nav>

        <div class="app-header__actions">
          <CareerChip :wide="$q.screen.gt.md" class="q-mr-xs" />
          <q-btn flat round dense :icon="'sym_r_search'" :aria-label="$t('nav.search')" @click="searchOpen = true">
            <q-tooltip v-if="$q.screen.gt.sm">{{ $t('nav.search') }} ( / )</q-tooltip>
          </q-btn>
          <button class="lang-toggle" type="button" :aria-label="$t('common.language')" @click="settings.toggleLocale()">
            <span :class="{ on: settings.locale === 'bg' }">БГ</span>
            <span :class="{ on: settings.locale === 'en' }">EN</span>
          </button>
          <q-btn flat round dense :icon="settings.dark ? 'sym_r_light_mode' : 'sym_r_dark_mode'" :aria-label="$t('common.theme')" @click="settings.toggleDark()" />
          <q-btn v-if="$q.screen.gt.sm" flat round dense icon="sym_r_info" :to="'/about'" :aria-label="$t('nav.about')" />
        </div>
      </div>
    </q-header>

    <q-footer v-if="!$q.screen.gt.sm" class="app-footer">
      <nav class="tabbar" aria-label="main">
        <router-link v-for="n in mobileNav" :key="n.to" :to="n.to" class="tabbar__item" :class="{ 'is-active': isActive(n) }">
          <q-icon :name="n.icon" size="24px" />
          <span>{{ $t(n.label) }}</span>
        </router-link>
      </nav>
    </q-footer>

    <q-page-container>
      <router-view />
    </q-page-container>

    <SearchDialog v-model="searchOpen" />
    <BadgeWatcher />
    <LevelUpDialog />
  </q-layout>
</template>

<script setup>
import { HUB_URL, inHub } from 'src/hub.js'
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from 'stores/settings'
import BrandMark from 'components/BrandMark.vue'
import SearchDialog from 'components/SearchDialog.vue'
import BadgeWatcher from 'components/BadgeWatcher.vue'
import CareerChip from 'components/game/CareerChip.vue'
import LevelUpDialog from 'components/game/LevelUpDialog.vue'

defineOptions({ name: 'MainLayout' })

const settings = useSettingsStore()
const route = useRoute()
const searchOpen = ref(false)
const fullscreen = computed(() => !!route.meta.fullscreen)

const nav = [
  { to: '/', label: 'nav.home', icon: 'sym_r_home', exact: true },
  { to: '/explore', label: 'nav.explore', icon: 'sym_r_accessibility_new' },
  { to: '/er', label: 'nav.er', icon: 'sym_r_emergency' },
  { to: '/lab', label: 'nav.lab', icon: 'sym_r_science' },
  { to: '/quiz', label: 'nav.learn', icon: 'sym_r_school', also: ['/cards', '/diseases', '/glossary', '/imaging'] },
  { to: '/career', label: 'nav.career', icon: 'sym_r_badge', desktopOnly: true }
]
const mobileNav = nav.filter((n) => !n.desktopOnly)
const isActive = (n) => (n.exact ? route.path === n.to : [n.to, ...(n.also || [])].some((p) => route.path.startsWith(p)))

// "/" or Ctrl/⌘+K opens search from anywhere
function onKey(e) {
  const tag = e.target?.tagName
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable
  if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault()
    searchOpen.value = true
  }
}
window.addEventListener('keydown', onKey)

// service worker (PWA) notifications
const $q = useQuasar()
const { t } = useI18n()
const onUpdated = () =>
  $q.notify({
    message: t('pwa.updated'),
    icon: 'sym_r_refresh',
    timeout: 0,
    actions: [{ label: t('pwa.reload'), color: 'white', noCaps: true, handler: () => location.reload() }, { icon: 'sym_r_close', color: 'white', round: true }]
  })
const onOffline = () => $q.notify({ message: t('pwa.offline'), icon: 'sym_r_cloud_off', color: 'grey-8' })
window.addEventListener('sh:sw-updated', onUpdated)
window.addEventListener('sh:offline', onOffline)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('sh:sw-updated', onUpdated)
  window.removeEventListener('sh:offline', onOffline)
})
</script>

<style lang="scss" scoped>
.main-layout {
  background: var(--bg);
}
.app-header {
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  color: var(--ink);
  border-bottom: 1px solid var(--line);
  &.is-flat {
    background: color-mix(in srgb, var(--bg) 70%, transparent);
  }
  &__inner {
    height: var(--header-h);
    display: flex;
    align-items: center;
    gap: 24px;
    padding: 0 clamp(12px, 3vw, 28px);
    padding-top: env(safe-area-inset-top);
  }
  &__actions {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 4px;
  }
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  text-decoration: none;
  &__name {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 1rem;
    letter-spacing: -0.01em;
    white-space: nowrap;
  }
}
.app-nav {
  display: flex;
  gap: 4px;
  &__link {
    color: var(--muted);
    text-decoration: none;
    font-weight: 550;
    font-size: 0.9375rem;
    padding: 8px 14px;
    border-radius: 999px;
    transition: color 0.2s var(--ease), background 0.2s var(--ease);
    &:hover {
      color: var(--ink);
    }
    &.is-active {
      color: var(--ink);
      background: var(--bg-3);
    }
  }
}
.lang-toggle {
  display: inline-flex;
  border: 1px solid var(--line);
  background: transparent;
  border-radius: 999px;
  padding: 3px;
  cursor: pointer;
  margin: 0 4px;
  span {
    font: 600 0.75rem/1 var(--font-body);
    color: var(--muted);
    padding: 6px 8px;
    border-radius: 999px;
    &.on {
      color: var(--ink);
      background: var(--bg-3);
    }
  }
}
.app-footer {
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-top: 1px solid var(--line);
  color: var(--ink);
}
.tabbar {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  height: var(--footer-h);
  padding-bottom: env(safe-area-inset-bottom);
  box-sizing: content-box;
  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    color: var(--muted);
    text-decoration: none;
    font-size: 0.6875rem;
    font-weight: 600;
    &.is-active {
      color: var(--ink);
      :deep(.q-icon) {
        color: var(--accent);
        font-variation-settings: 'FILL' 1;
      }
    }
  }
}
</style>
