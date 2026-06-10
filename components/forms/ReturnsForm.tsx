"use client"

import { BarcodeIcon } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group"
import { useState } from "react"
import { Button } from "../ui/button"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiJsonBody, apiResponse, apiUrl } from "@/lib/api"
import { toast } from "sonner"

export default function ReturnsForm() {
  const [bookId, setBookId] = useState(0)

  const queryClient = useQueryClient()

  const returnMutation = useMutation({
    mutationFn: (bookCopyId: number) =>
      fetch(apiUrl("/library/unborrow"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: apiJsonBody({
          bookCopyId,
        }),
        credentials: "include",
      }).then(apiResponse),
    onMutate: () => {
      const toastId = toast.loading("Submitting loan...")

      return { toastId }
    },
    onSuccess: (_res, _data, { toastId }) => {
      toast.success("Marked book as returned successfully", { id: toastId })
      setBookId(0)
    },
    onError: (err: any, _data, ctx) => {
      if (ctx) {
        toast.error("Failed to return book", {
          id: ctx.toastId,
          description: err.body.title,
        })
      } else {
        toast.error("Failed to return book", {
          description: "Try again later",
        })
      }
    },
    onSettled: () => {
      queryClient.refetchQueries({ queryKey: ["books"] })
      queryClient.refetchQueries({ queryKey: ["loans"] })
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Return a Book</CardTitle>
        <CardDescription>
          Mark a book currently on loan as returned back to the library
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            returnMutation.mutate(bookId)
          }}
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="return-book-copy-id">
                Book Barcode
              </FieldLabel>
              <FieldDescription>
                The library barcode, not the ISBN
              </FieldDescription>
              <InputGroup>
                <InputGroupAddon>
                  <BarcodeIcon />
                </InputGroupAddon>
                <InputGroupInput
                  id="return-book-copy-id"
                  name="book-copy-id"
                  value={bookId}
                  onChange={(e) => {
                    setBookId(parseInt(e.target.value) || 0)
                  }}
                  placeholder=""
                />
              </InputGroup>
            </Field>
            <div className="ml-auto">
              <Button role="submit">Return Book</Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
