"use client"

import { zIsbn } from "@/lib/domain/library"
import { useForm } from "@tanstack/react-form"
import z from "zod"
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group"
import { Barcode } from "lucide-react"
import { Button } from "../ui/button"
import useAutocompleteCombobox, { zActionItem } from "./AutocompleteCombobox"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiJsonBody, apiResponse, apiUrl } from "@/lib/api"
import { toast } from "sonner"

// TODO: Error handling
const zCollectionsActionItem = zActionItem(z.object({ name: z.string() }))
const zAuthorsActionItem = zActionItem(
  z.object({ firstName: z.string(), lastName: z.string() })
)

const formSchema = z.object({
  isbn: zIsbn,
  title: z.string().min(1, "Title must have at least one character"),
  collections: z
    .array(zCollectionsActionItem)
    .min(1, "Book must belong to at least one collection"),
  authors: z
    .array(zAuthorsActionItem)
    .min(1, "Book must have at least one author"),
})

export default function BookForm() {
  const form = useForm({
    defaultValues: {
      isbn: "",
      title: "",
      collections: [] as z.infer<typeof zCollectionsActionItem>[],
      authors: [] as z.infer<typeof zAuthorsActionItem>[],
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      await bookMutation.mutateAsync(value)
    },
  })

  const queryClient = useQueryClient()

  const bookMutation = useMutation({
    mutationFn: (newBook: z.infer<typeof formSchema>) =>
      fetch(apiUrl("/library/books"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: apiJsonBody(newBook),
      }).then(apiResponse),

    onSuccess: () => {
      form.reset()
      toast.success("Created new book successfully")
    },
    onSettled: () => {
      queryClient.refetchQueries({ queryKey: ["books"] })
    },
  })

  const collectionsCombobox = useAutocompleteCombobox({
    name: "Collection",
    endpoint: "collections",
    createDataSchema: (r) =>
      z.object({
        name: z
          .string()
          .min(2, "Collection name must be at least two characters")
          .register(r, { label: "Collection Name" }),
      }),
    createDataToLabel: (d) => d.name,
  })
  const authorsCombobox = useAutocompleteCombobox({
    name: "Author",
    endpoint: "authors",
    createDataSchema: (r) =>
      z.object({
        firstName: z
          .string()
          .min(1, "First name must be at least one character")
          .register(r, { label: "First Name" }),
        lastName: z.string().register(r, { label: "Last Name" }),
      }),
    createDataToLabel: (d) => `${d.firstName} ${d.lastName}`,
  })

  return (
    <form
      id="book-form"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field
          name="isbn"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="book-isbn">ISBN</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <Barcode />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="book-isbn"
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    placeholder="978-..."
                  />
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="title"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="book-title">Book Title</FieldLabel>
                <Input
                  id="book-title"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Nineteen Eighty-Four..."
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="collections"
          mode="array"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel>Collections</FieldLabel>
                <collectionsCombobox.AutocompleteCombobox
                  values={field.state.value}
                  handleChange={field.handleChange}
                  isInvalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="authors"
          mode="array"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel>Authors</FieldLabel>
                <authorsCombobox.AutocompleteCombobox
                  values={field.state.value}
                  handleChange={field.handleChange}
                  isInvalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <Button type="submit">Submit</Button>
      </FieldGroup>
    </form>
  )
}
