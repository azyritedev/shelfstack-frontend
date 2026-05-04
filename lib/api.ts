"use client"

export function apiUrl(path: string) {
    let url = new URL(`/api${path}`, process.env.NEXT_PUBLIC_API_BASE_URL)
    return url
}