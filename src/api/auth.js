import { api } from './client'

export async function findUser(username, password) {
  const { data } = await api.get('/users', { params: { username, password } })
  return data[0] ?? null
}
