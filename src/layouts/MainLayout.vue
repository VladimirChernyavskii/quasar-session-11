<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStudentsStore } from '../stores/students'
import { useAuthStore } from '../stores/auth'
import { useThemeStore } from '../stores/theme'

const leftDrawerOpen = ref(false)
const store = useStudentsStore()
const auth = useAuthStore()
const theme = useThemeStore()
const router = useRouter()

const links = [
  { label: 'Главная', icon: 'home', to: '/', exact: true },
  { label: 'Студенты', icon: 'people', to: '/students', exact: false },
  { label: 'О проекте', icon: 'info', to: '/about', exact: false },
]

const themeIcon = computed(() => {
  if (theme.mode === 'dark') return 'dark_mode'
  if (theme.mode === 'auto') return 'brightness_auto'
  return 'light_mode'
})

onMounted(() => {
  theme.applyTheme()
  if (auth.isAuthenticated) {
    store.loadStudents()
  }
})

function onLogout() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn
          flat
          round
          icon="menu"
          aria-label="Меню"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />
        <q-toolbar-title>Управление студентами</q-toolbar-title>

        <q-btn-dropdown
          flat
          round
          dense
          :icon="themeIcon"
          aria-label="Выбор темы"
          class="q-mr-xs"
        >
          <q-list>
            <q-item clickable v-close-popup @click="theme.setMode('light')">
              <q-item-section avatar><q-icon name="light_mode" /></q-item-section>
              <q-item-section>Светлая</q-item-section>
            </q-item>
            <q-item clickable v-close-popup @click="theme.setMode('dark')">
              <q-item-section avatar><q-icon name="dark_mode" /></q-item-section>
              <q-item-section>Тёмная</q-item-section>
            </q-item>
            <q-item clickable v-close-popup @click="theme.setMode('auto')">
              <q-item-section avatar><q-icon name="brightness_auto" /></q-item-section>
              <q-item-section>Авто</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>

        <div v-if="auth.isAuthenticated" class="row items-center q-gutter-xs">
          <span class="text-body2 gt-xs">{{ auth.user.name }}</span>
          <q-btn flat icon="logout" label="Выйти" class="gt-xs" @click="onLogout" />
          <q-btn flat round dense icon="logout" aria-label="Выйти" class="lt-sm" @click="onLogout" />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item
          v-for="link in links"
          :key="link.to"
          clickable
          v-ripple
          :to="link.to"
          :exact="link.exact"
          active-class="text-primary text-weight-bold"
        >
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <q-banner v-if="store.error" class="bg-negative text-white">
        {{ store.error }}
        <template #action>
          <q-btn
            flat
            color="white"
            label="Повторить"
            :disable="store.busy"
            @click="store.loadStudents()"
          />
        </template>
      </q-banner>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
