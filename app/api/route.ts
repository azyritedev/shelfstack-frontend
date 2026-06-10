import { NextRequest } from "next/server"

function handle(method: string) {
  return async function (req: NextRequest) {
    if (process.env.NODE_ENV !== "development") {
      return Response.json({ error: "development-only api" })
    } // avoid open proxy
    const url = req.nextUrl.searchParams.get("url")
    const response = await fetch(
      url!,
      {
        method,
        duplex: "half",
        body: req.body,
        headers: req.headers,
        credentials: "include",
      } as any /* duplex property */
    )
    return response
  }
}

export const GET = handle("GET")
export const POST = handle("POST")
export const PATCH = handle("PATCH")
