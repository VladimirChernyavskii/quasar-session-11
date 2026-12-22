import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage'
import { findUser } from '../api/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = useLocalStorage('auth-user', null)
  const isAuthenticated = computed(() => user.value !== null)

  async function login(username, password) {
    let found
    try {
      found = await findUser(username, password)
    } catch {
      throw new Error('Не удалось связаться с сервером. Проверьте API.')
    }
    if (!found) {
      throw new Error('Неверный логин или пароль')
    }
    user.value = { id: found.id, username: found.username, name: found.name }
  }

  function logout() {
    user.value = null
  }

  return { user, isAuthenticated, login, logout }
})
