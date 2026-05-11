"use client"

import { zIsbn } from "@/lib/domain/library"
import { useForm } from "@tanstack/react-form"
import z from "zod"
import { Field, FieldError, FieldGroup, FieldLabel, FieldSet } from "../ui/field"
import { Input } from "../ui/input"

const formSchema = z.object({
  isbn: zIsbn,
  title: z.string().min(1),
})

export default function BookForm() {
  const form = useForm({
    defaultValues: {
      isbn: "",
      title: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {},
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
      </FieldGroup>
    </form>
  )
}
