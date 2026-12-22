import { defineStore } from 'pinia'
import { Dark } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'

export const useThemeStore = defineStore('theme', () => {
  const mode = useLocalStorage('theme-mode', 'light')

  function applyTheme() {
    if (mode.value === 'auto') {
      Dark.set('auto')
    } else {
      Dark.set(mode.value === 'dark')
    }
  }

  function setMode(nextMode) {
    if (!['light', 'dark', 'auto'].includes(nextMode)) return
    mode.value = nextMode
    applyTheme()
  }

  return { mode, applyTheme, setMode }
})
