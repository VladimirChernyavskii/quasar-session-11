import { ref, watch } from 'vue'

export function useLocalStorage(key, defaultValue) {
  const data = ref(defaultValue)

  try {
    const saved = localStorage.getItem(key)
    if (saved !== null) {
      const parsed = JSON.parse(saved)
      if (!Array.isArray(defaultValue) || Array.isArray(parsed)) {
        data.value = parsed
      }
    }
  } catch (e) {
    console.warn('Не удалось прочитать', key, e)
  }

  watch(
    data,
    (value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch (e) {
        console.warn('Не удалось сохранить', key, e)
      }
    },
    { deep: true, flush: 'sync' }
  )

  return data
}
