// Quasar App CLI (Vite) configuration
// https://quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from '@quasar/app-vite'
import { fileURLToPath } from 'node:url'

const r = (p) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig((ctx) => {
  // PREVIEW_BUILD=1 → hash routing + relative paths (for static hosting in sub-folders)
  const preview = process.env.PREVIEW_BUILD === '1'

  return {
    boot: ['icons', 'i18n', 'locale-sync'],

    css: ['app.scss'],

    // icons are SVG (see src/boot/icons.js) – no icon webfont needed
    extras: [],

    build: {
      target: {
        browser: ['es2022', 'firefox115', 'chrome115', 'safari15.4'],
        node: 'node20'
      },
      vueRouterMode: preview ? 'hash' : 'history',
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
      publicPath: preview ? './' : '/',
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
