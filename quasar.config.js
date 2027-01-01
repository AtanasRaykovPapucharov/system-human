// Quasar App CLI (Vite) configuration
// https://quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from '@quasar/app-vite'
import { fileURLToPath } from 'node:url'

const r = (p) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig((ctx) => {
  // Играта се отваря като път на Game Book Hub (gamebookhub.com/systemhuman/ → rewrite към този проект),
  // затова винаги: относителни пътища ('./') и hash адреси (#/lab) – работи и на system-human.vercel.app,
  // и под /systemhuman/ в хъба, без да знае пътя.

  return {
    // 'gbh' е първи: сваля прогреса от облака на хъба, преди store-овете да прочетат localStorage
    boot: ['gbh', 'icons', 'i18n', 'locale-sync'],

    css: ['app.scss'],

    // icons are SVG (see src/boot/icons.js) – no icon webfont needed
    extras: [],

    build: {
      // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
      viteVuePluginOptions: {
        template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } }
      },
      target: {
        browser: ['es2022', 'firefox115', 'chrome115', 'safari15.4'],
        node: 'node20'
      },
      vueRouterMode: 'hash',
      // classic Quasar aliases
      alias: {
        src: r('./src'),
        components: r('./src/components'),
        layouts: r('./src/layouts'),
        pages: r('./src/pages'),
        stores: r('./src/stores'),
        boot: r('./src/boot'),
        assets: r('./src/assets')
      },
      publicPath: './',
      extendViteConf(viteConf) {
        viteConf.build = viteConf.build || {}
        viteConf.build.chunkSizeWarningLimit = 1200
      }
    },

    devServer: {
      open: false,
      port: 9000
    },

    framework: {
      config: {
        dark: true,
        notify: { position: 'top', timeout: 2200 }
      },
      lang: 'bg',
      iconSet: 'svg-material-symbols-rounded',
      plugins: ['Notify', 'Dialog', 'LocalStorage', 'Dark', 'Screen']
    },

    animations: [],

    // `npm run build` produces the installable, offline-capable PWA (dist/pwa)
    pwa: {
      workboxMode: 'GenerateSW',
      injectPwaMetaTags: true,
      // (Quasar извиква pwa.extendPWAGenerateSWOptions – досега името беше грешно и настройките не важаха)
      extendPWAGenerateSWOptions(cfg) {
        cfg.cleanupOutdatedCaches = true
        cfg.maximumFileSizeToCacheInBytes = 3 * 1024 * 1024
        cfg.navigateFallbackDenylist = [/^\/api\//]
        // Game Book Hub: страниците винаги минават през мрежата, за да стигнат до пазача (middleware.js):
        // той приема ?gbh_token от хъба и подновява бисквитката за вход. Без мрежа – последната запазена страница.
        // (Иначе service worker-ът връща index.html от кеша и при изтекла бисквитка файловете получават 401 „Unauthorized“.)
        // Без предварително кеширане: инсталирането не бива да зависи от бисквитката (иначе старият
        // service worker остава завинаги). Файловете се пазят, докато се ползват – и после работят и без мрежа.
        cfg.navigateFallback = null
        cfg.globPatterns = []
        cfg.runtimeCaching = [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: { cacheName: 'system-human-pages', networkTimeoutSeconds: 6, cacheableResponse: { statuses: [200] } }
          },
          {
            // файловете с хеш в името не се променят
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/assets/'),
            handler: 'CacheFirst',
            options: { cacheName: 'system-human-assets', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 400 } }
          },
          {
            urlPattern: ({ url, sameOrigin, request }) => sameOrigin && request.method === 'GET' && !/\/(sw\.js|workbox-[^/]*\.js)$/.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'system-human-files', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 300 } }
          },
          ...(cfg.runtimeCaching || [])
        ]
        cfg.skipWaiting = true
        cfg.clientsClaim = true
      }
    }
  }
})
