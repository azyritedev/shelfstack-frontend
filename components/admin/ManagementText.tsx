"use client"
import { AuthStatus, useAuth } from "@/hooks/auth"
import useTimeOfDay from "@/hooks/timeofday"

export default function ManagementText() {
  const auth = useAuth()

  if (auth.state.status === AuthStatus.Unauthenticated)
    return <p className="leading-loose"></p>

  const tod = useTimeOfDay()
  return (
    <p className="leading-loose">
      <b>
        Good {tod},{" "}
        {auth.state.status === AuthStatus.Loading ? (
          <span className="ml-1 inline-block h-4 w-32 animate-pulse rounded-none bg-muted"></span>
        ) : (
          `${auth.state.member.firstName} ${auth.state.member.lastName}`
        )}
      </b>
    </p>
  )
}
