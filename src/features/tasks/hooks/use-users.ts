import { useQuery } from '@tanstack/react-query'
import { usersQueryOptions } from '../api/queries'

export function useUsers() {
  return useQuery(usersQueryOptions())
}
