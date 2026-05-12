"use client"

import {
  zAuthor,
  zAuthorPriority,
  zBookAuthor,
  zIsbn,
} from "@/lib/domain/library"
import { useForm } from "@tanstack/react-form"
import z from "zod"
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "../ui/field"
import { Input } from "../ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group"
import { Barcode } from "lucide-react"
import { Button } from "../ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"

const formSchema = z.object({
  isbn: zIsbn,
  title: z.string().min(1),
  authors: z.array(zBookAuthor).min(1),
})

export default function BookForm() {
  const form = useForm({
    defaultValues: {
      isbn: "",
      title: "",
      authors: [] as z.infer<typeof zBookAuthor>[],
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
        <FieldSeparator />
        <form.Field
          name="authors"
          mode="array"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLegend variant="label">Authors</FieldLegend>
                <FieldGroup>
                  {field.state.value.map((_, i) => (
                    <FieldSet className="border p-3" key={i}>
                      <FieldLegend>Author #{i + 1}</FieldLegend>
                      <FieldGroup>
                        <form.Field
                          name={`authors[${i}].author.firstName`}
                          children={(subField) => {
                            const isSubFieldInvalid =
                              subField.state.meta.isTouched &&
                              !subField.state.meta.isValid

                              return (
                                <Field></Field>
                              )
                          }}
                        />
                        <form.Field
                          name={`authors[${i}].priority`}
                          children={(subField) => {
                            const isSubFieldInvalid =
                              subField.state.meta.isTouched &&
                              !subField.state.meta.isValid

                            return (
                              <Field orientation="horizontal">
                                <FieldContent>
                                  <FieldLabel
                                    htmlFor={`book-form-authors-${i}-priority`}
                                  >
                                    Author Type
                                  </FieldLabel>
                                </FieldContent>
                                <Select
                                  name={subField.name}
                                  value={subField.state.value}
                                  onValueChange={(v) => {
                                    subField.handleChange(
                                      v as z.infer<typeof zAuthorPriority>
                                    )
                                  }}
                                >
                                  <SelectTrigger
                                    id={`book-form-authors-${i}-priority`}
                                    aria-invalid={isInvalid}
                                    className="min-w-[120px]"
                                  >
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                  <SelectContent
                                    aria-invalid={isSubFieldInvalid}
                                  >
                                    {zAuthorPriority.options.map((v) => (
                                      <SelectItem value={v} key={v}>
                                        {v}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </Field>
                            )
                          }}
                        />
                      </FieldGroup>
                    </FieldSet>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      field.pushValue({
                        author: { id: "", firstName: "", lastName: "" },
                        priority: "Primary",
                      })
                    }
                  >
                    Add Author
                  </Button>
                </FieldGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
      </FieldGroup>
    </form>
  )
}
