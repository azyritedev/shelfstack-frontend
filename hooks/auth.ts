"use client"

import { ApiError, apiResponse, apiUrl } from "@/lib/api";
import { Member } from "@/lib/domain/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { redirect } from "next/navigation";

export enum AuthStatus {
    Loading,
    Unauthenticated,
    Authenticated
}

/**
 * State machine representing the authentication status observed on the client-side
 */
export type AuthState =
    | { status: AuthStatus.Loading }
    | { status: AuthStatus.Unauthenticated }
    | Authenticated

export interface Authenticated {
    status: AuthStatus.Authenticated,
    member: Member
}

export function useAuth() {
    const queryClient = useQueryClient();

    const whoamiQuery = useQuery({
        queryKey: ["whoami"],
        queryFn: () => fetch(apiUrl("/auth/whoami")).then(apiResponse<Member>),
        retry: (failureCount: number, error: ApiError) => {
            if (failureCount >= 3 || error.res.status === 401) return false
            return true
        },
    })


    const logOutMutation = useMutation({
        mutationFn: () => fetch(apiUrl("/auth/logout")),
        onSettled: async () => {
            queryClient.clear()
            await queryClient.invalidateQueries({ queryKey: ["whoami"] })
            redirect("/login")
        },
    })

    const state: AuthState =
        whoamiQuery.isLoading || logOutMutation.isPending ? { status: AuthStatus.Loading } :
            whoamiQuery.isSuccess ? { status: AuthStatus.Authenticated, member: whoamiQuery.data } :
                { status: AuthStatus.Unauthenticated }

    return {
        state,
        logOut: logOutMutation.mutateAsync
    }
}