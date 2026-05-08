"use client"

import { ApiError, apiResponse, apiUrl } from "@/lib/api"
import { Member } from "@/lib/domain/auth"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { redirect } from "next/navigation"
import { createContext, useContext } from "react"

export interface AuthData {
  member: Member
  logOut: () => void
}

export type AuthContext = AuthData | { status: "loading" }

const Context = createContext<AuthContext | null>(null)

export default function AuthProvider({ children }: React.PropsWithChildren) {
  let queryClient = useQueryClient()

  const whoamiQuery = useQuery({
    queryKey: ["whoami"],
    queryFn: () => fetch(apiUrl("/auth/whoami")).then(apiResponse<Member>),
    retry: (failureCount: number, error: ApiError) => {
      if (failureCount >= 3 || error.res.status === 401) return false
      return true
    },
    staleTime: 60_000, // 60s = 1 min
  })

  const logOutMutation = useMutation({
    mutationFn: () => fetch(apiUrl("/auth/logout")),
    onSettled: async () => {
      queryClient.clear()
      await queryClient.invalidateQueries({ queryKey: ["whoami"] })
      redirect("/login")
    },
  })

  function logOut() {
    logOutMutation.mutate()
  }

  return (
    <Context.Provider
      value={
        whoamiQuery.isLoading
          ? { status: "loading" }
          : whoamiQuery.data
            ? { member: whoamiQuery.data, logOut }
            : null
      }
    >
      {children}
    </Context.Provider>
  )
}

export const useAuth = () => useContext(Context)
