"use client"

import { ApiError, apiResponse, apiUrl } from "@/lib/api"
import { Member } from "@/lib/domain/auth"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export enum AuthStatus {
  Loading,
  Unauthenticated,
  Authenticated,
}

/**
 * State machine representing the authentication status observed on the client-side
 */
export type AuthState =
  | { status: AuthStatus.Loading }
  | { status: AuthStatus.Unauthenticated }
  | Authenticated

export interface Authenticated {
  status: AuthStatus.Authenticated
  member: Member
}

export function useAuth() {
  const queryClient = useQueryClient()
  const router = useRouter()

  const [calledLoggedOut, setCalledLoggedOut] = useState(false)

  const whoamiQuery = useQuery({
    queryKey: ["whoami"],
    queryFn: () =>
      fetch(apiUrl("/auth/whoami"), { credentials: "include" }).then(
        apiResponse<Member>
      ),
    retry: (failureCount: number, error: ApiError) => {
      if (failureCount >= 3 || error.res.status === 401) return false
      return true
    },
  })

  useEffect(() => {
    if (calledLoggedOut) {
      toast.dismiss()
      router.replace("/login")
    }
  }, [calledLoggedOut, router])

  const logOutMutation = useMutation({
    mutationFn: () => fetch(apiUrl("/auth/logout"), { credentials: "include" }),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["whoami"] })
      setCalledLoggedOut(true)
    },
  })

  const state: AuthState =
    whoamiQuery.isLoading || logOutMutation.isPending
      ? { status: AuthStatus.Loading }
      : whoamiQuery.isSuccess
        ? { status: AuthStatus.Authenticated, member: whoamiQuery.data }
        : { status: AuthStatus.Unauthenticated }

  return {
    state,
    logOut: logOutMutation.mutate,
  }
}
