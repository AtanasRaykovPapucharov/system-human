<template>
  <section class="missions">
    <header class="missions__head">
      <h2 class="t-h3">{{ $t('missions.title') }}</h2>
      <span class="missions__streak" :class="{ on: game.streak.count > 0 }" :title="$t('career.streakBest', { n: game.streak.best })">
        <q-icon name="sym_r_local_fire_department" size="20px" />{{ $t('career.streak', game.streak.count) }}
      </span>
    </header>
    <ul class="missions__list">
      <li v-for="m in game.missions" :key="m.id" class="mission" :class="{ done: m.done }">
        <span class="mission__icon"><q-icon :name="m.done ? 'sym_r_check' : m.icon" size="20px" /></span>
        <span class="mission__body">
          <span class="mission__name">{{ tx(m.name).replace('{n}', m.target) }}</span>
          <span class="mission__bar"><i :style="{ width: (m.count / m.target) * 100 + '%' }" /></span>
        </span>
        <span class="mission__count t-small">{{ m.count }}/{{ m.target }}</span>
        <router-link v-if="!m.done && links[m.id]" :to="links[m.id]" class="mission__go" :aria-label="$t('missions.go')">
          <q-icon name="sym_r_arrow_forward" size="18px" />
        </router-link>
      </li>
    </ul>
    <p class="t-small t-muted q-mb-none missions__foot">
      {{ game.day.bonus ? $t('missions.allDone') : $t('missions.reward', { xp: XP.mission, bonus: XP.allMissions }) }}
    </p>
  </section>
</template>

<script setup>
import { useGameStore, XP } from 'stores/game'
import { useTx } from 'src/composables/useTx'

const game = useGameStore()
const { tx } = useTx()
const links = {
  er_patients: '/er',
  er_correct: '/er',
  view_parts: '/explore',
  quiz_correct: '/quiz',
  cards: '/cards',
  find: { path: '/explore/digestive', query: { mode: 'quiz' } },
  diseases: '/diseases',
  imaging: '/er',
  lab: '/lab',
  stars: '/lab'
}
</script>

<style lang="scss" scoped>
.missions {
  padding: 18px;
  border-radius: var(--radius-l);
  background: var(--surface);
  border: 1px solid var(--line);
  &__head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  &__streak {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 650;
    color: var(--muted);
    &.on {
      color: #ff8a3d;
    }
  }
  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  &__foot {
    margin-top: 10px;
  }
}
.mission {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
  &__icon {
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: grid;
    place-items: center;
    background: var(--bg-2);
    color: var(--accent);
  }
  &__body {
    flex: 1;
    display: grid;
    gap: 6px;
  }
  &__name {
    font-weight: 550;
    line-height: 1.3;
  }
  &__bar {
    height: 4px;
    border-radius: 4px;
    background: var(--line);
    overflow: hidden;
    i {
      display: block;
      height: 100%;
      background: var(--accent);
      transition: width 0.4s var(--ease);
    }
  }
  &__count {
    font-variant-numeric: tabular-nums;
    color: var(--muted);
  }
  &__go {
    color: var(--muted);
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    &:hover {
      background: var(--bg-3);
      color: var(--ink);
    }
  }
  &.done {
    .mission__icon {
      background: #3ddc84;
      color: #04110f;
    }
    .mission__name {
      color: var(--muted);
      text-decoration: line-through;
    }
    .mission__bar i {
      background: #3ddc84;
    }
  }
}
</style>
