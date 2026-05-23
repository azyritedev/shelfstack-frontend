"use client"

import {
  zAuthor,
  zCollection,
  zIsbn,
  zBookAuthorRequest,
} from "@/lib/domain/library"
import { useForm } from "@tanstack/react-form"
import z from "zod"
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group"
import { Barcode, Plus } from "lucide-react"
import { Button } from "../ui/button"
import {
  Combobox,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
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
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog"
import { Label } from "../ui/label"

const formSchema = z.object({
  isbn: zIsbn,
  title: z.string().min(1, "Title must have at least one character"),
  collections: z
    .array(zCollection)
    .min(1, "Book must belong to at least one collection"),
  authors: z
    .array(zBookAuthorRequest)
    .min(1, "Book must have at least one author"),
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
    queryKey: ["autocomplete", "author", authorSearchDebounced],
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

    return merged
  }, [authorQuery.data, form.state.values.authors])

  const authorsAnchor = useComboboxAnchor()
  const collectionsAnchor = useComboboxAnchor()

  const [authorDialogOpen, setAuthorDialogOpen] = useState(false)
  const [authorDialogFirst, setAuthorDialogFirst] = useState("")
  const [authorDialogLast, setAuthorDialogLast] = useState("")

  const itemsForView =
    !authorQuery.isLoading &&
    authorSearch.trim() !== "" &&
    !authorComboboxItems.some(
      (a) =>
        a.firstName.trim().toLowerCase() ===
          authorSearch.trim().toLowerCase() ||
        a.lastName.trim().toLowerCase() === authorSearch.trim().toLowerCase()
    )
      ? [
          ...authorComboboxItems,
          {
            creatable: authorSearch.trim(),
            value: `Create "${authorSearch.trim()}"?`,
          },
        ]
      : authorComboboxItems

  // const collectionsForView = 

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
                <Combobox
                  multiple
                  autoHighlight
                  filter={null}
                  isItemEqualToValue={(a, b) => {
                    return false
                  }}
                >
                  <ComboboxChips ref={collectionsAnchor}>
                    <ComboboxValue>
                      <ComboboxChipsInput
                        aria-invalid={isInvalid}
                        placeholder="Select at least one collection..."
                      />
                    </ComboboxValue>
                  </ComboboxChips>
                  <ComboboxContent anchor={collectionsAnchor}>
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
        <form.Field
          name="authors"
          mode="array"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel>Authors</FieldLabel>
                <FieldGroup>
                  <Combobox
                    multiple
                    autoHighlight
                    items={itemsForView}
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
                    onValueChange={(values) => {
                      if (values.some((v) => "creatable" in v)) {
                        setAuthorDialogFirst(authorSearch)
                        setAuthorDialogOpen(true)
                        return
                      }
                      setAuthorSearch("")
                      field.handleChange(values)
                    }}
                    /* force correct typing */
                    value={field.state.value as AuthorComboboxValues[]}
                  >
                    <ComboboxChips ref={authorsAnchor}>
                      <ComboboxValue>
                        {(chips) => {
                          return (
                            <>
                              {chips.map((chip: AuthorComboboxValues) => (
                                <ComboboxChip
                                  key={`${chip.firstName}-${chip.lastName}`}
                                >
                                  {chip.key === "Create" && (
                                    <Plus className="size-4" />
                                  )}
                                  {chip.firstName} {chip.lastName}
                                </ComboboxChip>
                              ))}
                              <ComboboxChipsInput
                                aria-invalid={isInvalid}
                                placeholder={
                                  field.state.value.length === 0
                                    ? "Start typing for suggestions..."
                                    : ""
                                }
                              />
                            </>
                          )
                        }}
                      </ComboboxValue>
                    </ComboboxChips>
                    <ComboboxContent anchor={authorsAnchor}>
                      <ComboboxEmpty>
                        {(authorSearchDebounced !== authorSearch ||
                          authorQuery.isLoading) && (
                          <>
                            <Spinner className="mr-1" /> Loading...
                          </>
                        )}
                        {authorSearch === "" && (
                          <>No authors found. Start typing for suggestions...</>
                        )}
                        {authorSearch !== "" && !authorQuery.isLoading && (
                          <>No authors found.</>
                        )}
                      </ComboboxEmpty>
                      <ComboboxList>
                        {(item) =>
                          "creatable" in item ? (
                            <ComboboxItem
                              className="grid grid-cols-[1rem_1fr]"
                              key="creatable"
                              value={item}
                            >
                              <span className="col-start-1">
                                <Plus />
                              </span>
                              <span className="col-start-2">{item.value}</span>
                            </ComboboxItem>
                          ) : (
                            <ComboboxItem
                              key={`${item.id} ${item.firstName} ${item.lastName}`}
                              value={item}
                              className="grid grid-cols-[1rem_1fr]"
                            >
                              <span className="col-start-2">
                                {item.firstName} {item.lastName}{" "}
                                {item.key === "Create" && (
                                  <span className="ml-1 text-xs italic">
                                    (created)
                                  </span>
                                )}
                              </span>
                            </ComboboxItem>
                          )
                        }
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </FieldGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <Button type="submit">Submit</Button>
      </FieldGroup>

      <Dialog open={authorDialogOpen} onOpenChange={setAuthorDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Creating new Author</DialogTitle>
            <DialogDescription>
              Create a new author and add it to this book. If this author is
              already in the system, use the existing dropdown to avoid creating
              a duplicate!
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <Label htmlFor="new-author-firstName">First Name</Label>
              <Input
                id="new-author-firstName"
                name="new-author-firstName"
                value={authorDialogFirst}
                onChange={(e) => setAuthorDialogFirst(e.target.value)}
              />
            </Field>
            <Field>
              <Label htmlFor="new-author-lastName">Last Name</Label>
              <Input
                id="new-author-lastName"
                name="new-author-lastName"
                value={authorDialogLast}
                onChange={(e) => setAuthorDialogLast(e.target.value)}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="destructive">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              onClick={() => {
                form.fieldInfo.authors?.instance?.pushValue({
                  key: "Create",
                  firstName: authorDialogFirst,
                  lastName: authorDialogLast,
                })
                setAuthorDialogOpen(false)
                setAuthorDialogFirst("")
                setAuthorDialogLast("")
              }}
            >
              <Plus /> Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  )
}
