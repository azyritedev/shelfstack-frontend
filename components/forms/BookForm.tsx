"use client"

import {
  zAuthor,
  zCollection,
  zIsbn,
  zBookAuthorRequest,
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
import {
  Barcode,
  BookUser,
  ChevronDown,
  UserRoundPen,
  UserRoundPlus,
  X,
} from "lucide-react"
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
  ComboboxChip,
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
import { useMemo, useState } from "react"
import useDebounce from "@/hooks/useDebounce"
import { apiResponse, apiUrl, snakize } from "@/lib/api"
import { Spinner } from "../ui/spinner"

const formSchema = z.object({
  isbn: zIsbn,
  title: z.string().min(1, "Title must have at least one character"),
  collections: z
    .array(zCollection)
    .min(1, "Book must belong to at least one collection"),
  authors: z.array(zBookAuthorRequest).min(1),
})

export default function BookForm() {
  const form = useForm({
    defaultValues: {
      isbn: "",
      title: "",
      collections: [] as z.infer<typeof zCollection>[],
      authors: [] as Array<z.infer<typeof zBookAuthorRequest>>,
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {},
  })

  const [authorSearch, setAuthorSearch] = useState("")
  const authorSearchDebounced = useDebounce(authorSearch, 250)

  const authorQuery = useQuery({
    queryKey: ["authorAutocomplete", authorSearchDebounced],
    queryFn: () => {
      const queryString = new URLSearchParams(
        snakize({
          search: authorSearchDebounced,
        })
      ).toString()
      return fetch(apiUrl(`/autocomplete/authors?${queryString}`)).then(
        apiResponse<z.infer<typeof zAuthor>[]>
      )
    },
    enabled: !!authorSearch, // WILL disable when blurred
  })

  type AuthorComboboxValues =
    | { key: "Connect"; id: string; firstName: string; lastName: string }
    | { key: "Create"; firstName: string; lastName: string }
  const authorComboboxItems = useMemo(() => {
    const queryData =
      authorQuery.data?.map((a) => ({
        key: "Connect" as const,
        ...a,
      })) ?? []
    if (form.state.values.authors.length === 0) {
      return queryData
    }

    const merged: Array<AuthorComboboxValues> = [
      ...queryData,
      ...(form.state.values.authors.filter((v) => {
        if (v.key === "Connect" && queryData.some((q) => q.id === v.id)) {
          return false // de-dup
        }
        return true
      }) as any), // we know the values should contain the extra properties,
    ]

    console.log("merged", merged)

    return merged
  }, [authorQuery.data, form.state.values.authors])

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
                  <Combobox
                    multiple
                    autoHighlight
                    items={authorComboboxItems}
                    filter={null}
                    isItemEqualToValue={(a, b) => {
                      if (a.key === "Connect" && b.key === "Connect") {
                        return a.id === b.id
                      }
                      if (a.key === b.key) {
                        return (
                          `${a.firstName} ${a.lastName}` ===
                          `${b.firstName} ${b.lastName}`
                        )
                      }

                      return false
                    }}
                    itemToStringLabel={(a: AuthorComboboxValues) =>
                      `${a.firstName} ${a.lastName}`
                    }
                    onInputValueChange={(v, { reason }) => {
                      if (reason === "item-press") return
                      setAuthorSearch(v)
                    }}
                    onValueChange={(v) => {
                      setAuthorSearch("")
                      field.handleChange(v)
                    }}
                  >
                    <ComboboxChips ref={anchor}>
                      <ComboboxValue>
                        {(chips) => {
                          console.log("a", chips)
                          return (
                            <>
                              {chips.map((chip: AuthorComboboxValues) => (
                                <ComboboxChip
                                  key={`${chip.firstName}-${chip.lastName}`}
                                >
                                  {chip.firstName} {chip.lastName}
                                </ComboboxChip>
                              ))}
                              <ComboboxChipsInput />
                            </>
                          )
                        }}
                      </ComboboxValue>
                    </ComboboxChips>
                    <ComboboxContent anchor={anchor}>
                      <ComboboxEmpty>Empty</ComboboxEmpty>
                      <ComboboxList>
                        {(item) => (
                          <ComboboxItem
                            key={`${item.id} ${item.firstName} ${item.lastName}`}
                            value={item}
                          >
                            {item.firstName} {item.lastName}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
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
