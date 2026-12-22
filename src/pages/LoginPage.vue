<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)
const failedAttempts = ref(0)
const lockSeconds = ref(0)

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const isLocked = computed(() => lockSeconds.value > 0)

let lockInterval = null

function clearLockTimer() {
  if (lockInterval !== null) {
    clearInterval(lockInterval)
    lockInterval = null
  }
}

function startLockout() {
  clearLockTimer()
  lockSeconds.value = 10
  lockInterval = setInterval(() => {
    lockSeconds.value -= 1
    if (lockSeconds.value <= 0) {
      clearLockTimer()
      failedAttempts.value = 0
    }
  }, 1000)
}

onBeforeUnmount(clearLockTimer)

async function onSubmit() {
  if (isLocked.value) return
  errorMessage.value = ''
  loading.value = true
  try {
    await auth.login(username.value.trim(), password.value)
    failedAttempts.value = 0
    clearLockTimer()
    const redirectTo = route.query.redirect || '/students'
    router.push(redirectTo)
  } catch (err) {
    errorMessage.value = err.message
    failedAttempts.value += 1
    if (failedAttempts.value >= 3) {
      startLockout()
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card style="width: 360px; max-width: 100%" flat bordered>
      <q-card-section>
        <div class="text-h6">Вход в систему</div>
        <div class="text-caption text-grey">Управление студентами</div>
      </q-card-section>

      <q-form @submit="onSubmit" class="q-gutter-md q-pa-md">
        <q-input
          v-model="username"
          label="Логин"
          outlined
          :disable="loading || isLocked"
          :rules="[(v) => !!v || 'Введите логин']"
        />
        <q-input
          v-model="password"
          label="Пароль"
          type="password"
          outlined
          :disable="loading || isLocked"
          :rules="[(v) => !!v || 'Введите пароль']"
        />

        <div v-if="errorMessage" class="text-negative">{{ errorMessage }}</div>
        <div v-if="isLocked" class="text-warning">
          Слишком много неудачных попыток. Повторите через {{ lockSeconds }} сек.
        </div>

        <q-btn
          :label="isLocked ? `Заблокировано (${lockSeconds} с)` : 'Войти'"
          type="submit"
          color="primary"
          class="full-width"
          :loading="loading"
          :disable="isLocked"
        />
      </q-form>
    </q-card>
  </q-page>
</template>
