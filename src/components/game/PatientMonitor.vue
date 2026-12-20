<template>
  <section class="monitor" :class="`triage-${triage}`" :aria-label="$t('er.monitor')">
    <div class="monitor__head">
      <span class="monitor__bed">{{ $t('er.bed', { n: bed }) }}</span>
      <span class="monitor__triage">{{ $t('er.triage.' + triage) }}</span>
    </div>

    <div class="monitor__body">
      <canvas ref="cv" class="monitor__wave" aria-hidden="true" />

      <dl class="monitor__vitals">
        <div class="vital vital--hr" :class="flag('hr')">
          <dt>HR <span class="vital__unit">/min</span></dt>
          <dd>
            <q-icon name="sym_r_favorite" class="vital__beat" :style="{ animationDuration: 60 / vitals.hr + 's' }" />{{ vitals.hr }}
          </dd>
          <span v-if="vitals.irregular" class="vital__note">{{ $t('er.irregular') }}</span>
        </div>
        <div class="vital vital--spo2" :class="flag('spo2')">
          <dt>SpO₂ <span class="vital__unit">%</span></dt>
          <dd>{{ vitals.spo2 }}</dd>
        </div>
        <div class="vital vital--bp" :class="[flag('sys'), flag('dia')]">
          <dt>NIBP <span class="vital__unit">mmHg</span></dt>
          <dd>{{ vitals.sys }}<small>/{{ vitals.dia }}</small></dd>
        </div>
        <div class="vital vital--temp" :class="flag('temp')">
          <dt>T <span class="vital__unit">°C</span></dt>
          <dd>{{ vitals.temp.toFixed(1) }}</dd>
        </div>
        <div class="vital vital--rr" :class="flag('rr')">
          <dt>RR <span class="vital__unit">/min</span></dt>
          <dd>{{ vitals.rr }}</dd>
        </div>
        <div v-if="vitals.glu != null" class="vital vital--glu" :class="flag('glu')">
          <dt>GLU <span class="vital__unit">mmol/L</span></dt>
          <dd>{{ vitals.glu.toFixed(1) }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { VITAL_RANGES } from 'src/data/clinical'

const props = defineProps({
  vitals: { type: Object, required: true },
  triage: { type: String, default: 'green' },
  bed: { type: Number, default: 1 },
  reducedMotion: Boolean
})

const cv = ref(null)
function flag(k) {
  const v = props.vitals[k]
  const r = VITAL_RANGES[k]
  if (v == null || !r) return ''
  return v < r[0] ? 'is-low' : v > r[1] ? 'is-high' : ''
}

// ── ECG + plethysmograph sweep ───────────────────────────────
const g = (x, mu, s) => Math.exp(-((x - mu) ** 2) / (2 * s * s))
/** One P-QRS-T complex, phase 0..1 of the beat. */
const ecg = (p) => 0.12 * g(p, 0.12, 0.025) - 0.12 * g(p, 0.215, 0.008) + 1.0 * g(p, 0.24, 0.01) - 0.28 * g(p, 0.265, 0.01) + 0.28 * g(p, 0.45, 0.04)
const pleth = (p) => 0.75 * g(p, 0.32, 0.09) + 0.35 * g(p, 0.55, 0.07)

let raf = 0
let ctx = null
let W = 0
let H = 0
let x = 0
let last = 0
let beatStart = 0
let beatLen = 1
let prevY = [null, null]

function resize() {
  const el = cv.value
  if (!el) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  W = el.clientWidth
  H = el.clientHeight
  el.width = W * dpr
  el.height = H * dpr
  ctx = el.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  x = 0
  prevY = [null, null]
}

function nextBeat(t) {
  const base = 60 / Math.max(30, props.vitals.hr)
  beatStart = t
  beatLen = props.vitals.irregular ? base * (0.65 + Math.random() * 0.7) : base
}

function draw(now) {
  raf = requestAnimationFrame(draw)
  if (!ctx) return
  const t = now / 1000
  const dt = last ? t - last : 0
  last = t
  if (dt > 0.25) {
    // the tab was hidden or the device stalled: restart the trace instead of squashing it
    prevY = [null, null]
    nextBeat(t)
    return
  }
  const speed = W / 4 // 4 seconds across the screen
  const steps = Math.max(1, Math.ceil(dt * speed))
  const ecgMid = H * 0.38
  const plMid = H * 0.86
  for (let i = 0; i < steps; i++) {
    const tt = t - dt + (dt * (i + 1)) / steps
    if (tt - beatStart > beatLen) nextBeat(tt)
    const ph = (tt - beatStart) / beatLen
    const nx = x + dt * speed / steps
    ctx.clearRect(nx, 0, 14, H)
    const y1 = ecgMid - ecg(ph) * H * 0.3
    const y2 = plMid - pleth(ph) * H * 0.2
    ;[
      [y1, '#3ddc84', 0],
      [y2, '#39c6f0', 1]
    ].forEach(([y, c, k]) => {
      if (prevY[k] != null && nx > x) {
        ctx.strokeStyle = c
        ctx.lineWidth = 1.8
        ctx.shadowColor = c
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.moveTo(x, prevY[k])
        ctx.lineTo(nx, y)
        ctx.stroke()
      }
      prevY[k] = y
    })
    x = nx
    if (x > W) {
      x = 0
      prevY = [null, null]
    }
  }
}

function drawStatic() {
  if (!ctx) return
  const ecgMid = H * 0.38
  const plMid = H * 0.86
  const beat = 60 / props.vitals.hr
  for (const [fn, mid, amp, c] of [
    [ecg, ecgMid, 0.3, '#3ddc84'],
    [pleth, plMid, 0.2, '#39c6f0']
  ]) {
    ctx.strokeStyle = c
    ctx.lineWidth = 1.8
    ctx.beginPath()
    for (let px = 0; px <= W; px++) {
      const tt = (px / W) * 4
      const y = mid - fn((tt % beat) / beat) * H * amp
      px ? ctx.lineTo(px, y) : ctx.moveTo(px, y)
    }
    ctx.stroke()
  }
}

let ro = null
onMounted(() => {
  resize()
  ro = new ResizeObserver(() => {
    resize()
    if (props.reducedMotion) drawStatic()
  })
  ro.observe(cv.value)
  if (props.reducedMotion) drawStatic()
  else raf = requestAnimationFrame(draw)
})
watch(
  () => props.vitals,
  () => {
    resize()
    if (props.reducedMotion) drawStatic()
  }
)
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  ro?.disconnect()
})
</script>

<style lang="scss" scoped>
.monitor {
  --mon-bg: #04110f;
  --mon-line: rgba(61, 220, 132, 0.12);
  background:
    linear-gradient(var(--mon-line) 1px, transparent 1px) 0 0 / 22px 22px,
    linear-gradient(90deg, var(--mon-line) 1px, transparent 1px) 0 0 / 22px 22px,
    var(--mon-bg);
  border-radius: 18px;
  border: 1px solid #12302a;
  box-shadow:
    inset 0 0 40px rgba(0, 0, 0, 0.6),
    0 14px 40px rgba(0, 0, 0, 0.35);
  color: #d9fbe9;
  overflow: hidden;
  &__head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 14px;
    border-bottom: 1px solid #12302a;
    font: 600 0.75rem/1 var(--font-body);
    letter-spacing: 0.02em;
    color: #7fb8a6;
  }
  &__triage {
    padding: 4px 10px;
    border-radius: 999px;
    color: #04110f;
    background: var(--tri);
  }
  &__body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
  }
  &__wave {
    width: 100%;
    height: 100%;
    min-height: 150px;
    display: block;
  }
  &__vitals {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(96px, auto));
    border-left: 1px solid #12302a;
  }
}
.triage-orange {
  --tri: #ff9a3d;
}
.triage-yellow {
  --tri: #ffd166;
}
.triage-green {
  --tri: #3ddc84;
}
.triage-blue {
  --tri: #5ec8ff;
}
.vital {
  position: relative;
  padding: 8px 14px 10px;
  border-bottom: 1px solid #12302a;
  border-right: 1px solid #12302a;
  color: var(--vc);
  dt {
    font: 600 0.75rem/1 var(--font-body);
    opacity: 0.85;
  }
  dd {
    margin: 4px 0 0;
    font: 600 1.9rem/1 var(--font-display);
    font-variant-numeric: tabular-nums;
    display: flex;
    align-items: center;
    gap: 6px;
    small {
      font-size: 1.05rem;
      opacity: 0.85;
    }
  }
  &__unit {
    font-weight: 500;
    opacity: 0.7;
  }
  &__note {
    font: 600 0.6875rem/1 var(--font-body);
    color: #ffd166;
  }
  &__beat {
    font-size: 1rem;
    animation: beat 1s infinite;
  }
  &--hr {
    --vc: #3ddc84;
  }
  &--spo2 {
    --vc: #39c6f0;
  }
  &--bp {
    --vc: #f4f7fb;
  }
  &--temp {
    --vc: #ffd166;
  }
  &--rr {
    --vc: #ffe9a8;
  }
  &--glu {
    --vc: #c9a2ff;
  }
  &.is-high,
  &.is-low {
    background: color-mix(in srgb, #ff4d6d 14%, transparent);
    dd::after {
      content: '';
      width: 0;
      height: 0;
      border: 6px solid transparent;
      margin-left: 2px;
    }
  }
  &.is-high dd::after {
    border-bottom-color: #ff6b7a;
    margin-bottom: 6px;
  }
  &.is-low dd::after {
    border-top-color: #ff6b7a;
    margin-top: 6px;
  }
}
@keyframes beat {
  0%,
  100% {
    transform: scale(1);
  }
  12% {
    transform: scale(1.35);
  }
}
@media (max-width: 640px) {
  .monitor__body {
    grid-template-columns: 1fr;
  }
  .monitor__wave {
    height: 110px;
    min-height: 110px;
  }
  .monitor__vitals {
    grid-template-columns: repeat(3, 1fr);
    border-left: 0;
    border-top: 1px solid #12302a;
  }
  .vital dd {
    font-size: 1.45rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .vital__beat {
    animation: none;
  }
}
</style>
