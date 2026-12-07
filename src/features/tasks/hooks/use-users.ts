import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { usersQueryOptions } from '../api/queries'

export function useUsers() {
  return useQuery(usersQueryOptions())
}

export function useSuspenseUsers() {
  return useSuspenseQuery(usersQueryOptions())
}
