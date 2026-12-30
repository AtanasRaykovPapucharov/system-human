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
      extendGenerateSWOptions(cfg) {
        cfg.cleanupOutdatedCaches = true
        cfg.maximumFileSizeToCacheInBytes = 3 * 1024 * 1024
        cfg.navigateFallbackDenylist = [/^\/api\//]
      }
    }
  }
})
