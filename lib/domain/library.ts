import z from "zod"

const ISBN_REGEX = /^(\d([- ])?){9}(x|X|\d|(\d([- ])?){3}\d)$/

function isbn13_check(isbn: string) {
  let num = parseInt(isbn.slice(0, 12))
  let sum = 0

  for (let i = 1; i < 14; i++) {
    num = Math.floor(num) // required to reset to integer
    const weight = 1 + 2 * (i % 2)
    const digit = num % 10

    sum += weight * digit
    num /= 10
  }

  const expected = (10 - (sum % 10)) % 10
  const check = parseInt(isbn.at(-1)!)

  return check === expected
}

function isbn10_check(isbn: string) {
  const check = isbn[9]?.toLowerCase() === "x" ? 10 : parseInt(isbn[9])
  let num = parseInt(isbn.slice(0, 9))
  let sum = 0

  for (let i = 10; i > 0; i--) {
    num = Math.floor(num) // required to reset to integer
    const weight = 11 - i
    const digit = num % 10

    sum += weight * digit
    num /= 10
  }

  sum += check

  return sum % 11 === 0
}

function isbn_check(str: string) {
  if (!ISBN_REGEX.test(str)) return false
  const cleaned = str.replace(/[^0-9Xx]/g, "")

  if (cleaned.length === 13) {
    // ISBN-13
    if (cleaned.slice(0, 3) !== "978" && cleaned.slice(0, 3) !== "979") {
      return false
    }

    return isbn13_check(cleaned)
  }
  if (cleaned.length === 10) {
    return isbn10_check(cleaned)
  }

  return false // unreachable due to regex
}

/**
 * ISBN string validation
 */
export const zIsbn = z.stringFormat("ISBN", (str) => isbn_check(str))

export const zAuthor = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
})

export const zBookAuthorRequestKey = z.enum(["Create", "Connect"])
export const zBookAuthorRequest = z.discriminatedUnion("key", [
  z.object({
    key: z.literal(zBookAuthorRequestKey.enum.Create),
    firstName: z.string(),
    lastName: z.string(),
  }),
  z.object({
    key: z.literal(zBookAuthorRequestKey.enum.Connect),
    id: z.string(),
  }),
])

export const zCollection = z.object({
  id: z.string(),
  name: z.string(),
})

export const zBook = z.object({
  isbn: zIsbn,
  title: z.string(),
  authors: z.array(zAuthor),
  collections: z.array(zCollection),
  copies: z.int(),
})

export const zBookCopyStatus = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("LoanedOut"),
    title: z.string(),
    dueAt: z.coerce.date(),
  }),
  z.object({
    status: z.literal("NotFound"),
  }),
  z.object({
    status: z.literal("Ok"),
    title: z.string(),
  }),
])

export const zMemberDetailsStatus = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("Suspended"),
    firstName: z.string(),
    lastName: z.string(),
    until: z.coerce.date(),
  }),
  z.object({
    status: z.literal("Ok"),
    firstName: z.string(),
    lastName: z.string(),
  }),
  z.object({
    status: z.literal("NotFound"),
  }),
])

export const zBookCopy = z.object({
  id: z.int(),
  book: zBook,
})

export const zMemberRole = z.enum(["Patron", "Librarian", "Administrator"])

export const zMember = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  role: zMemberRole,
  createdAt: z.coerce.date(),
})

export const zMemberStatus = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("Ok"),
    member: zMember,
  }),
  z.object({
    status: z.literal("Suspended"),
    member: zMember,
    until: z.coerce.date(),
  }),
])

export const zLoan = z.object({
  id: z.string(),
  bookCopy: zBookCopy,
  createdAt: z.coerce.date(),
  dueAt: z.coerce.date(),
  status: z.enum(["Borrowed", "Returned"]),
  renewCount: z.int(),
  member: zMember,
})

export const zBookCount = z.object({
  count: z.int()
})

export const zSignup = z.object({
  id: z.string()
})