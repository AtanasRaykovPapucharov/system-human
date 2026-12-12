import { register } from 'register-service-worker'

// The app listens for these window events (see MainLayout.vue) and shows a toast.
const emit = (name) => window.dispatchEvent(new CustomEvent(name))

register(import.meta.env.QUASAR_SERVICE_WORKER_FILE, {
  updated() {
    emit('sh:sw-updated')
  },
  offline() {
    emit('sh:offline')
  },
  error(err) {
    console.error('Service worker registration failed:', err)
  }
})
