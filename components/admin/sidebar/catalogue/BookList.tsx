"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import useDebounce from "@/hooks/useDebounce"
import { apiResponse, apiUrl } from "@/lib/api"
import { zBook } from "@/lib/domain/library"
import { useQuery } from "@tanstack/react-query"
import { BarcodeIcon, CopyIcon, SearchIcon } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import z from "zod"

function BookSkeletons() {
  return (
    <>
      {Array(3)
        .fill(0)
        .map((_, i) => (
          <Card key={i} size="sm">
            <CardHeader>
              <CardTitle>
                <Skeleton className="h-6 w-42" />
              </CardTitle>
              <CardDescription>
                <Skeleton className="mb-1 h-4 w-24" />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Skeleton className="mr-1 inline-block h-5 w-12" />
              <Skeleton className="inline-block h-5 w-12" />

              <div className="mt-2 flex flex-col gap-2">
                <span>
                  <span className="font-bold text-green-500">
                    <Skeleton className="h-3 w-12" />
                    {/* {book.copies} cop{book.copies > 1 ? "ies" : "y"} */}
                  </span>
                </span>
              </div>
            </CardContent>
            <CardFooter className="h-full">
              <div className="mt-auto">
                <Skeleton className="my-0.5 h-4 w-24" />
              </div>
            </CardFooter>
          </Card>
        ))}
    </>
  )
}

export default function BookList() {
  const query = useSearchParams()
  const [search, setSearch] = useState(query.get("q") ?? "")
  const debouncedSearch = useDebounce(search, 250).toLowerCase().trim()

  const booksQuery = useQuery({
    queryKey: ["books", debouncedSearch],
    queryFn: () => {
      const queryString = new URLSearchParams({
        search: debouncedSearch,
      }).toString()
      return fetch(apiUrl(`/library/books?${queryString}`)).then(
        apiResponse<z.infer<typeof zBook>[]>
      )
    },
  })

  if (
    debouncedSearch === "" &&
    !booksQuery.isLoading &&
    !booksQuery.data?.length
  ) {
    return (
      <div className="ml-4">
        <span className="text-sm italic">Book catalogue is empty</span>
      </div>
    )
  }

  return (
    <>
      <div className="mx-12 mb-4">
        <InputGroup>
          <InputGroupInput
            placeholder="Search the catalogue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              className="inline-flex items-center"
              variant="default"
              disabled={booksQuery.isLoading}
              role="button"
            >
              <SearchIcon /> Search
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
      {!booksQuery.isLoading && !booksQuery.data?.length && !!search.length && (
        <div className="ml-4">
          <span className="text-sm italic">
            No results. Check the spelling of your search terms?
          </span>
        </div>
      )}
      <div className="ml-2 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
        {(booksQuery.isLoading ||
          debouncedSearch !== search.toLowerCase().trim()) && <BookSkeletons />}
        {debouncedSearch === search.toLowerCase().trim() &&
          booksQuery.data?.map((book) => (
            <Card size="sm" key={book.isbn}>
              <CardHeader>
                <CardTitle>{book.title}</CardTitle>
                <CardDescription>
                  {book.authors
                    .map((a) => `${a.firstName} ${a.lastName}`)
                    .join(", ")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {book.collections.map((c) => (
                  <Badge key={c.id} variant="secondary" className="mr-1">
                    {c.name}
                  </Badge>
                ))}
                <div className="mt-2 flex flex-col gap-2">
                  <span>
                    <span className="font-bold text-green-500">
                      {book.copies} cop{book.copies > 1 ? "ies" : "y"}
                    </span>
                  </span>
                </div>
              </CardContent>
              <CardFooter className="h-full">
                <div className="mt-auto">
                  <span>
                    <BarcodeIcon className="inline-block size-4 text-muted-foreground" />{" "}
                    ISBN
                  </span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={() => navigator.clipboard.writeText(book.isbn)}
                        variant="ghost"
                        className="cursor-pointer"
                        size="xs"
                      >
                        <span className="font-mono">
                          <CopyIcon className="inline-block" /> {book.isbn}
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <p>Click to copy</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </CardFooter>
            </Card>
          ))}
      </div>
    </>
  )
}
