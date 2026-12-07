import { z } from 'zod'
import { userSchema, type User } from '../schemas'
import { request } from './http'

const usersArraySchema = z.array(userSchema)

export async function getUsers(signal?: AbortSignal): Promise<User[]> {
  return request('/api/users', {
    signal,
    schema: usersArraySchema,
  })
}
