"use client"

import { Badge } from "@/components/ui/badge"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import useDebounce from "@/hooks/useDebounce"
import { apiUrl, apiResponse } from "@/lib/api"
import { zBook, zBookCount } from "@/lib/domain/library"
import { useQuery } from "@tanstack/react-query"
import { Search } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import z from "zod"

function BookSkeletons() {
  return (
    <>
      {Array(3)
        .fill(0)
        .map((_, i) => (
          <Skeleton key={i} className="h-36 w-full" />
        ))}
    </>
  )
}

export default function ChildCatalogue() {
  const query = useSearchParams()
  const [search, setSearch] = useState(query.get("q") ?? "")
  const debouncedSearch = useDebounce(search, 250)

  const booksQuery = useQuery({
    queryKey: ["books", debouncedSearch],
    queryFn: () => {
      const queryString = new URLSearchParams({
        search: debouncedSearch,
      }).toString()
      return fetch(apiUrl(`/library/books?${queryString}`), { credentials: "include" }).then(
        apiResponse<z.infer<typeof zBook>[]>
      )
    },
  })

  const bookCount = useQuery({
    queryKey: ["books", "", "count"],
    queryFn: () =>
      fetch(apiUrl("/library/books/count")).then(
        apiResponse<z.infer<typeof zBookCount>>
      ),
  })

  return (
    <div className="flex justify-center">
      <div className="container">
        <div className="mt-6 mb-2">
          <h1 className="text-xl font-bold">Catalogue</h1>
          <p className="leading-tight text-muted-foreground">
            Browse the library&apos;s catalogue and view available books.
          </p>
        </div>
        <div className="my-4">
          <InputGroup>
            <InputGroupAddon className="mx-2">
              <Search className="block size-4" />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="text-md!"
              placeholder="Search the catalogue..."
            />
          </InputGroup>
        </div>
        <div className="mb-2">
          <p className="text-xs">
            Viewing <b>{booksQuery.data?.length ?? "..."}</b> book
            {booksQuery.data?.length !== undefined
              ? booksQuery.data.length > 1 || booksQuery.data.length === 0
                ? "s"
                : ""
              : "s"}{" "}
            out of <b>{bookCount.data?.count ?? "..."}</b> total.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {booksQuery.isLoading && <BookSkeletons />}
          {!booksQuery.isLoading &&
            booksQuery.data?.map((book) => (
              <div key={book.isbn} className="border bg-secondary p-4">
                <h2 className="font-bold">{book.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {book.authors
                    .map((a) => `${a.firstName} ${a.lastName}`)
                    .join(", ")}
                </p>
                <div className="mt-2 flex gap-2">
                  {book.collections.map((c) => (
                    <Badge key={c.id} variant="default" className="mr-1">
                      {c.name}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
