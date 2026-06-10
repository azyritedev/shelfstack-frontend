"use client"

import z from "zod"

export function apiUrl(path: string) {
  const apiUrl = new URL(`/api${path}`, process.env.NEXT_PUBLIC_API_BASE_URL)
  // override to CORS proxy during development
  if (process.env.NODE_ENV === "development") {
    return new URL(
      `/api/?url=${apiUrl}`,
      "http://" + (window.location.host ?? "10.212.21.176:3000")
    )
  }
  return apiUrl
}

export type ApiError = {
  res: Response
  body: { [k: string]: string }
}

export async function apiResponse<T>(res: Response): Promise<T> {
  // json handling
  if (
    res.headers.get("Content-Type")?.includes("application/json") || // in case charset= is specified
    res.headers.get("Content-Type")?.includes("application/problem+json")
  ) {
    let json = await res.json()
    if (res.ok)
      return camelize(json) as T // force arbitrary object to be typed T
    else throw { res, body: json } // for error processing
  }

  if (res.ok) return res.body as T
  else throw { res, body: res.body }
}

// Identical to apiResponse but takes in a schema to validate against (usually for date coercion)
// Thus it must be called instead of just passed (itself returns a function)
export function zApiResponse<S extends z.ZodType>(schema: S) {
  return async function (res: Response) {
    return schema.parse(await apiResponse(res))
  }
}

/**
 * Convert a snake-cased client-side data object to a snake_cased
 * object to be sent over the API to the backend
 * @param data Data to be snake_case-ified
 * @returns JSON-stringifed data
 */
export function apiJsonBody<T>(data: T): string {
  if (typeof data === "object" && data !== null) {
    return JSON.stringify(snakize(data))
  }

  return JSON.stringify(data)
}

/**
 * Convert a kebab-case or snake_cased string into camelCase
 * @param str String to convert
 * @returns camelCased string
 */
function toCamelStr(str: string) {
  return str.replace(/([_-][a-z])/gi, ($1) => {
    return $1.toUpperCase().replace("-", "").replace("_", "")
  })
}

function camelize<T extends {}>(obj: T): { [k: string]: any } {
  if (Array.isArray(obj)) {
    return obj.map((e) => camelize(e))
  }
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [
      toCamelStr(k), // camelCase key
      Array.isArray(v)
        ? v.map((e) => camelize(e))
        : typeof v === "object" && v !== null
          ? camelize(v)
          : v,
    ])
  )
}

// Naive camelCase to snake_case converter
function camelToSnake(str: string) {
  return str.replace(/[A-Z]/g, ($1) => `_${$1?.toLowerCase()}`)
}

/**
 * Deeply convert a camelCase object to snake_case
 * @param obj Object to convert
 * @returns Converted snake_case keyed object
 */
export function snakize<T extends {}, O = { [k: string]: unknown }>(obj: T): O {
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [
      camelToSnake(k), // camelCase key
      Array.isArray(v)
        ? v.map((e) => snakize(e))
        : typeof v === "object" && v !== null
          ? snakize(v)
          : v,
    ])
  ) as O
}
