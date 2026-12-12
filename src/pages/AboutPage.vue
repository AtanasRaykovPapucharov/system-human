<template>
  <q-page class="page-pad about">
    <h1 class="t-h1">{{ $t('about.title') }}</h1>
    <p class="t-body measure about__lead">{{ $t('about.text') }}</p>

    <section class="about__note" role="note">
      <q-icon name="sym_r_medical_information" size="26px" />
      <div>
        <h2 class="t-h3">{{ $t('about.disclaimerTitle') }}</h2>
        <p class="t-body q-mb-none">{{ $t('about.disclaimer') }}</p>
      </div>
    </section>

    <div class="about__cols">
      <section>
        <h2 class="t-h3">{{ $t('about.controlsTitle') }}</h2>
        <ul>
          <li v-for="(c, i) in controls" :key="i">{{ c }}</li>
        </ul>
      </section>
      <section>
        <h2 class="t-h3">{{ $t('about.shortcutsTitle') }}</h2>
        <ul>
          <li v-for="(c, i) in shortcuts" :key="i">{{ c }}</li>
        </ul>
      </section>
      <section>
        <h2 class="t-h3">{{ $t('about.techTitle') }}</h2>
        <p>{{ $t('about.tech') }}</p>
      </section>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

defineOptions({ name: 'AboutPage' })
const { tm, rt } = useI18n()
const controls = computed(() => tm('about.controls').map((c) => rt(c)))
const shortcuts = computed(() => tm('about.shortcuts').map((c) => rt(c)))
</script>

<style lang="scss" scoped>
.about {
  max-width: 880px;
  &__lead {
    margin: 16px 0 28px;
  }
  &__note {
    display: flex;
    gap: 16px;
    padding: 20px;
    border-radius: var(--radius-m);
    background: color-mix(in srgb, #ffc857 10%, var(--bg-2));
    border: 1px solid color-mix(in srgb, #ffc857 35%, transparent);
    .q-icon {
      color: #ffc857;
    }
    h2 {
      margin-bottom: 4px;
    }
  }
  &__cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 32px;
    margin-top: 36px;
    ul {
      padding-left: 1.1em;
      line-height: 1.8;
    }
  }
}
@media (max-width: 700px) {
  .about__cols {
    grid-template-columns: 1fr;
  }
}
</style>
