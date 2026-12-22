import { api } from './client'

export async function getStudents() {
  const { data } = await api.get('/students')
  return data
}

export async function createStudent(student) {
  const { data } = await api.post('/students', student)
  return data
}

export async function updateStudent(id, student) {
  const { data } = await api.patch(`/students/${id}`, student)
  return data
}

export async function deleteStudent(id) {
  await api.delete(`/students/${id}`)
}

export function errorMessage(error) {
  if (error.response) {
    return `Ошибка сервера: HTTP ${error.response.status}`
  }
  return 'Не удалось связаться с сервером. Проверьте API.'
}
