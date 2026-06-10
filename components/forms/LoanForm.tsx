"use client"

import z from "zod"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../ui/field"
import { useForm } from "@tanstack/react-form"
import { BarcodeIcon, BookIcon, UserRoundIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group"
import useDebounce from "@/hooks/useDebounce"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiJsonBody, apiResponse, apiUrl, zApiResponse } from "@/lib/api"
import { zBookCopyStatus, zMemberDetailsStatus } from "@/lib/domain/library"
import { Spinner } from "../ui/spinner"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "../ui/button"

const formSchema = z.object({
  targetUser: z.string().min(1, "Invalid user ID"),
  bookCopyId: z.int().min(1, "Invalid book copy ID"),
})

export default function LoanForm() {
  const [bookCopyId, setBookCopyId] = useState(0)
  const [userId, setUserId] = useState("")
  const debouncedBookCopyId = useDebounce(bookCopyId, 250)
  const debouncedUserId = useDebounce(userId, 250)

  const form = useForm({
    defaultValues: {
      targetUser: "",
      bookCopyId: 0,
    },
    validators: {
      onSubmit: formSchema,
    },

    onSubmit: ({ value }) => {
      loanMutation.mutate(value)
    },
  })

  const queryClient = useQueryClient()

  const loanMutation = useMutation({
    mutationKey: ["loan"],
    mutationFn: (newLoan: z.infer<typeof formSchema>) => {
      return fetch(apiUrl(`/members/${newLoan.targetUser}/loans`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: apiJsonBody(newLoan),
        credentials: "include",
      }).then(apiResponse)
    },
    onMutate: () => {
      const toastId = toast.loading("Submitting loan...")

      return { toastId }
    },
    onSuccess: (_res, _data, { toastId }) => {
      toast.dismiss(toastId) // dialog is shown instead
      form.reset()
      setBookCopyId(0)
      setUserId("")
    },
    onError: (err: any, _data, ctx) => {
      if (ctx) {
        toast.error("Failed to issue loan", {
          id: ctx.toastId,
          description: err.body.title,
        })
      } else {
        toast.error("Failed to issue loan")
      }
    },
    onSettled: () => {
      queryClient.refetchQueries({ queryKey: ["books"] })
      queryClient.refetchQueries({ queryKey: ["loans"] })
    },
  })

  const bookCopyQuery = useQuery({
    queryKey: ["bookcopy", debouncedBookCopyId],
    queryFn: () =>
      fetch(apiUrl(`/library/books/copy/${debouncedBookCopyId}`), {
        credentials: "include",
      }).then(zApiResponse(zBookCopyStatus)),
    enabled: debouncedBookCopyId !== 0,
  })
  const userQuery = useQuery({
    queryKey: ["user", debouncedUserId],
    queryFn: () =>
      fetch(apiUrl(`/members/${debouncedUserId}`), {
        credentials: "include",
      }).then(zApiResponse(zMemberDetailsStatus)),
    enabled: !!debouncedUserId,
  })

  return (
    <form
      id="loan-form"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field
          name="targetUser"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="loan-user">Library Card Number</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <BarcodeIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="loan-user"
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      setUserId(e.target.value)
                      field.handleChange(e.target.value)
                    }}
                    aria-invalid={isInvalid}
                    placeholder="WX-..."
                  />
                </InputGroup>
                <div
                  data-invalid={["Suspended", "NotFound"].includes(
                    userQuery.data?.status ?? ""
                  )}
                  className="flex items-center gap-2 border p-2 text-xs data-[invalid=true]:border-destructive data-[invalid=true]:text-destructive"
                >
                  {userQuery.isLoading ? (
                    <Spinner className="size-4" />
                  ) : (
                    <UserRoundIcon className="size-4" />
                  )}
                  <span>
                    {userId === ""
                      ? "Waiting for input above..."
                      : userQuery.isLoading
                        ? "Loading..."
                        : userStatusOutputStr(userQuery.data)}
                  </span>
                </div>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="bookCopyId"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field>
                <FieldLabel htmlFor="loan-book-id">Book Barcode</FieldLabel>
                <FieldDescription>
                  The library barcode, not the ISBN
                </FieldDescription>
                <InputGroup>
                  <InputGroupAddon>
                    <BarcodeIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="loan-book-id"
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      field.handleChange(parseInt(e.target.value) || 0)
                      setBookCopyId(parseInt(e.target.value) || 0)
                    }}
                    min={0}
                    aria-invalid={isInvalid}
                    placeholder="123..."
                    type="number"
                  />
                </InputGroup>
                <div
                  className="group flex items-center gap-2 border p-2 text-xs data-[invalid=true]:border-destructive data-[invalid=true]:text-destructive"
                  data-invalid={["LoanedOut", "NotFound"].includes(
                    bookCopyQuery.data?.status ?? ""
                  )}
                >
                  {bookCopyQuery.isLoading ? (
                    <Spinner className="size-4" />
                  ) : (
                    <BookIcon className="size-4" />
                  )}
                  <span>
                    {bookCopyId === 0
                      ? "Waiting for input above..."
                      : bookCopyQuery.isLoading
                        ? "Loading..."
                        : bookStatusOutputStr(bookCopyQuery.data)}
                  </span>
                  {bookCopyId !== 0 &&
                    !bookCopyQuery.isLoading &&
                    bookCopyQuery.data?.status !== "NotFound" && (
                      <span className="font-mono text-muted-foreground">
                        Copy #{bookCopyId}
                      </span>
                    )}
                </div>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <div className="ml-auto">
          <Button role="submit">Issue Loan</Button>
        </div>
      </FieldGroup>
    </form>
  )
}

function bookStatusOutputStr(input?: z.infer<typeof zBookCopyStatus>) {
  if (!input) return "Loading..."
  switch (input.status) {
    case "LoanedOut":
      return `"${input.title}" on loan until ${input.dueAt.toLocaleDateString()}`
    case "NotFound":
      return "Invalid book"
    case "Ok":
      return `"${input.title}" is available for loan`
  }
}

function userStatusOutputStr(input?: z.infer<typeof zMemberDetailsStatus>) {
  if (!input) return "Loading..."
  switch (input.status) {
    case "NotFound":
      return "Invalid library card"
    case "Suspended":
      return `Member ${input.firstName} ${input.lastName} is suspended until ${input.until.toLocaleDateString()}`
    case "Ok":
      return `Issuing loan for ${input.firstName} ${input.lastName}`
  }
}
