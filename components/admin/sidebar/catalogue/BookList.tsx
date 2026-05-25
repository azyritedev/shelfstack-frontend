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
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { apiResponse, apiUrl } from "@/lib/api"
import { zBook } from "@/lib/domain/library"
import { useQuery } from "@tanstack/react-query"
import { BarcodeIcon, CopyIcon } from "lucide-react"
import z from "zod"

function BookSkeletons() {
  return (
    <>
      {Array(3)
        .fill(0)
        .map((_, i) => (
          <Skeleton key={i} />
        ))}
    </>
  )
}

export default function BookList() {
  const booksQuery = useQuery({
    queryKey: ["books", ""],
    queryFn: () =>
      fetch(apiUrl("/library/books")).then(
        apiResponse<z.infer<typeof zBook>[]>
      ),
  })

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
      {(booksQuery.isLoading || !booksQuery.data) && <BookSkeletons />}
      {booksQuery.data?.map((book) => (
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
              <Badge key={c.id} variant="secondary">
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
  )
}
