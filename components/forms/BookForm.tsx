"use client"

import {
  zAuthor,
  zAuthorPriority,
  zBookAuthor,
  zCollection,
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
import { Barcode, ChevronDown, UserRoundPlus, X } from "lucide-react"
import { Button } from "../ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"
import {
  Combobox,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "../ui/combobox"
import { useQuery } from "@tanstack/react-query"

const formSchema = z.object({
  isbn: zIsbn,
  title: z.string().min(1, "Title must have at least one character"),
  collections: z
    .array(zCollection)
    .min(1, "Book must belong to at least one collection"),
  authors: z.array(zBookAuthor).min(1),
})

export default function BookForm() {
  const form = useForm({
    defaultValues: {
      isbn: "",
      title: "",
      collections: [] as z.infer<typeof zCollection>[],
      authors: [
        {
          author: {
            id: "",
            firstName: "",
            lastName: "",
          },
          priority: "Primary",
        },
      ] as z.infer<typeof zBookAuthor>[],
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {},
  })

  const authorQuery = useQuery({
    queryKey: [
      "authorAutocomplete",
      form.state.values.authors.at(-1)?.author.firstName ?? "",
      form.state.values.authors.at(-1)?.author.lastName ?? "",
    ],
  })

  const anchor = useComboboxAnchor()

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
                <Combobox multiple autoHighlight>
                  <ComboboxChips ref={anchor}>
                    <ComboboxValue>
                      <ComboboxChipsInput
                        aria-invalid={isInvalid}
                        placeholder="Select at least one collection..."
                      />
                    </ComboboxValue>
                  </ComboboxChips>
                  <ComboboxContent anchor={anchor}>
                    <ComboboxEmpty>
                      No collections found. Create one?
                    </ComboboxEmpty>
                    <ComboboxList></ComboboxList>
                  </ComboboxContent>
                </Combobox>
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
                <FieldLegend variant="legend">Authors</FieldLegend>
                <FieldGroup>
                  {field.state.value.map((_, i) => (
                    <FieldSet className="border p-3" key={i}>
                      <FieldLegend variant="label">Author #{i + 1}</FieldLegend>
                      <FieldGroup>
                        <form.Field
                          name={`authors[${i}].author.firstName`}
                          children={(subField) => {
                            const isSubFieldInvalid =
                              subField.state.meta.isTouched &&
                              !subField.state.meta.isValid

                            return (
                              <Field orientation="responsive">
                                <FieldLabel
                                  htmlFor={`authors[${i}].author.firstName-input`}
                                >
                                  First Name
                                </FieldLabel>
                                <Input
                                  id={`authors[${i}].author.firstName-input`}
                                  name={subField.name}
                                  value={subField.state.value}
                                  onBlur={subField.handleBlur}
                                  onChange={(e) =>
                                    subField.handleChange(e.target.value)
                                  }
                                  aria-invalid={isInvalid}
                                  placeholder="George..."
                                />
                                {isSubFieldInvalid && (
                                  <FieldError
                                    errors={field.state.meta.errors}
                                  />
                                )}
                              </Field>
                            )
                          }}
                        />
                        <form.Field
                          name={`authors[${i}].author.lastName`}
                          children={(subField) => {
                            const isSubFieldInvalid =
                              subField.state.meta.isTouched &&
                              !subField.state.meta.isValid

                            return (
                              <Field orientation="responsive">
                                <FieldLabel
                                  htmlFor={`authors[${i}].author.lastName-input`}
                                >
                                  Last Name
                                </FieldLabel>
                                <Input
                                  id={`authors[${i}].author.lastName-input`}
                                  name={subField.name}
                                  value={subField.state.value}
                                  onBlur={subField.handleBlur}
                                  onChange={(e) =>
                                    subField.handleChange(e.target.value)
                                  }
                                  aria-invalid={isInvalid}
                                  placeholder="Orwell..."
                                />
                                {isSubFieldInvalid && (
                                  <FieldError
                                    errors={field.state.meta.errors}
                                  />
                                )}
                              </Field>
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
                              <Field
                                orientation="responsive"
                                data-invalid={isSubFieldInvalid}
                              >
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
                                  aria-invalid={isSubFieldInvalid}
                                >
                                  <SelectTrigger
                                    id={`book-form-authors-${i}-priority`}
                                    className="min-w-[120px]"
                                  >
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                  <SelectContent>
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
                      <div className="flex items-center">
                        <span className="inline-flex h-fit flex-1 items-center gap-2">
                          <UserRoundPlus className="inline size-4" /> Creating
                          new Author
                        </span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="inline-block w-fit">
                              <Button
                                disabled={field.state.value.length === 1}
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => field.removeValue(i)}
                                aria-label={`Remove author ${i + 1}`}
                              >
                                <X /> Remove Author
                              </Button>
                            </span>
                          </TooltipTrigger>
                          {field.state.value.length === 1 && (
                            <TooltipContent side="top">
                              <p>
                                Cannot remove: At least one author must be
                                listed
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </div>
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
        <FieldSeparator />
        <Button type="submit">Submit</Button>
      </FieldGroup>
    </form>
  )
}
