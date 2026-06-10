"use client"

import { useQuery } from "@tanstack/react-query"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "../ui/combobox"
import { useMemo, useState } from "react"
import useDebounce from "@/hooks/useDebounce"
import { apiResponse, apiUrl } from "@/lib/api"
import z from "zod"
import { deepEqual } from "fast-equals"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog"
import { PlusIcon } from "lucide-react"
import { Button } from "../ui/button"
import { useForm } from "@tanstack/react-form"
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"

function normalizeCmp(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

interface AutocompleteResponse {
  id: string
  label: string
}

interface AutocompleteRegistryProps {
  label: string
  description?: string
}

export interface AutocompleteComboboxHookProps<S extends z.ZodObject> {
  name: string
  endpoint: string
  // The schema used to validate created data
  createDataSchema: (
    registry: z.core.$ZodRegistry<AutocompleteRegistryProps>
  ) => S
  // Mapping data to string label for display
  createDataToLabel: (data: z.infer<S>) => string
}

// note: must take in Shape instead of ZodObject to avoid widening to Record<string, unknown>
export function zActionItem<Shape extends z.ZodRawShape>(
  zSchema: z.ZodObject<Shape>
) {
  const connect = z.object({
    action: z.literal("Connect"),
    id: z.string(),
    label: z.string(),
  })

  const create = zSchema.extend({
    action: z.literal("Create"),
  })

  return z.discriminatedUnion("action", [connect, create])
}

type ZActionItem<S extends z.ZodObject> =
  | { action: "Connect"; id: string; label: string }
  | ({ action: "Create" } & z.infer<S>)

// Sentinel value which is returned when the "Create new..." dropdown option is
// selected by the user
type ZDialogSentinel = { action: "Dialog"; creatable: string }

export interface AutocompleteComboboxElementProps<S extends z.ZodObject> {
  values: ZActionItem<S>[]
  handleChange: (values: ZActionItem<S>[]) => unknown
  isInvalid?: boolean
}

export default function useAutocompleteCombobox<S extends z.ZodObject>(
  props: AutocompleteComboboxHookProps<S>
) {
  const zRegistry = z.registry<AutocompleteRegistryProps>()

  type ItemForView = ZActionItem<S> | ZDialogSentinel

  const zSchema = props.createDataSchema(zRegistry)
  const zItem = zActionItem(zSchema)

  // registry sanity check
  if (Object.values(zSchema.shape).some((v) => !zRegistry.has(v)))
    throw new Error(
      `${props.name} AutocompleteCombobox schema does not have sufficient labels`
    )

  function zItemKeygen(item: ItemForView) {
    if (item.action === "Connect") return item.id
    if (item.action === "Dialog") return item.action // Only one Dialog option shall exist
    if (item.action === "Create") return props.createDataToLabel(item)
    return "" // unreachable
  }
  function zItemLabel(item: ItemForView) {
    if (item.action === "Connect") return item.label
    if (item.action === "Dialog") return `Create "${item.creatable}"?`
    if (item.action === "Create") return props.createDataToLabel(item)
    return "" // unreachable
  }

  function AutocompleteCombobox({
    values,
    handleChange,
    isInvalid = false,
  }: AutocompleteComboboxElementProps<S>) {
    const anchor = useComboboxAnchor()

    const [search, setSearch] = useState("")
    const debouncedSearch = useDebounce(search, 250)

    const [dialogOpen, setDialogOpen] = useState(false)

    const autocompleteQuery = useQuery({
      queryKey: ["autocomplete", props.endpoint, debouncedSearch],
      queryFn: async () => {
        const queryString = new URLSearchParams({
          search: debouncedSearch,
        }).toString()
        const res = await fetch(
          apiUrl(`/autocomplete/${props.endpoint}?${queryString}`),
          { credentials: "include" }
        )
        return apiResponse<AutocompleteResponse[]>(res)
      },
      enabled: search.length !== 0,
    })

    const memoisedMergedItems = useMemo(() => {
      // map all entries returned from API as "Connect"
      const queryData =
        autocompleteQuery.data?.map((r) => ({
          action: "Connect" as const,
          ...r,
        })) ?? []
      const deduped = values.filter(
        // Remove duplicates from fetched data
        (v) => !(v.action === "Connect" && queryData.some((q) => q.id === v.id))
      )

      const merged = [...queryData, ...deduped]

      return merged
    }, [autocompleteQuery.data, values])

    // Including the sentinel value
    const itemsForView: ItemForView[] = (() => {
      if (autocompleteQuery.isLoading || search.trim() === "")
        return memoisedMergedItems
      // if their query exactly matches an existing item
      if (
        memoisedMergedItems.some((item) =>
          normalizeCmp(search, zItemLabel(item))
        )
      )
        return memoisedMergedItems
      return [
        ...memoisedMergedItems,
        {
          action: "Dialog",
          creatable: search.trim(),
        },
      ]
    })()

    return (
      <>
        <Combobox
          multiple
          autoHighlight
          filter={null}
          value={values}
          items={itemsForView}
          isItemEqualToValue={(a: ItemForView, b) => {
            if (a.action === "Create") {
              a.data
            }
            if (a.action === "Connect" && b.action === "Connect") {
              return a.id === b.id
            }
            if (a.action === "Create" && b.action === "Create") {
              return deepEqual(a.data, b.data)
            }

            // only one Dialog should exist, thus never equal to anything else
            return false
          }}
          itemToStringLabel={zItemLabel}
          onInputValueChange={(val, { reason }) => {
            if (reason === "item-press") return
            setSearch(val)
          }}
          onValueChange={(val) => {
            if (val.some((v) => v.action === "Dialog")) {
              // dialog sentinel value -> show dialog
              setDialogOpen(true)
              return
            }
            setSearch("")
            // call parent change handler
            // due to above .some statement, we know that non-ActionItems will
            // never make it to this stage
            handleChange(val as ZActionItem<S>[])
          }}
        >
          <ComboboxChips ref={anchor}>
            <ComboboxValue>
              {(chips: ZActionItem<S>[]) => (
                <>
                  {chips.map((chip) => (
                    <ComboboxChip key={zItemKeygen(chip)}>
                      {chip.action === "Create" && (
                        <PlusIcon className="size-4" />
                      )}{" "}
                      {zItemLabel(chip)}
                    </ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    aria-invalid={isInvalid}
                    placeholder={
                      values.length === 0
                        ? "Start typing for suggestions..."
                        : ""
                    }
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxContent anchor={anchor}>
            <ComboboxEmpty>
              No selections made. Start typing for suggestions...
            </ComboboxEmpty>
            <ComboboxList>
              {(item: ItemForView) => (
                <ComboboxItem
                  key={zItemKeygen(item)}
                  className="grid grid-cols-[1rem_1fr]"
                  value={item}
                >
                  <span className="col-start-1">
                    {item.action === "Dialog" && <PlusIcon />}
                  </span>
                  <span className="col-start-2">{zItemLabel(item)}</span>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>

        <CreateDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          handleChange={handleChange}
          values={values}
        />
      </>
    )
  }

  // required to pass down handleChange to add "Create" actioned items to the value
  type CreateDialogProps = Pick<
    AutocompleteComboboxElementProps<S>,
    "handleChange" | "values"
  > & {
    open?: boolean
    onOpenChange?: (open: boolean) => unknown
  }
  function CreateDialog({
    open,
    onOpenChange,
    handleChange,
    values: outerValues,
  }: CreateDialogProps) {
    const dialogForm = useForm({
      validators: {
        onSubmit: zSchema,
      },
      onSubmit: async ({ value }) => {
        const item = {
          action: "Create" as const,
          ...(value as z.infer<S>),
        } as ZActionItem<S>

        handleChange([...outerValues, item])
        onOpenChange?.(false)
        dialogForm.reset()
      },
    })

    return (
      <Dialog
        open={open}
        onOpenChange={(open) => {
          if (!open) {
            dialogForm.reset()
          }
          onOpenChange?.(open)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create new {props.name}</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>
          <form
            id={`${props.name}-create-dialog-form`}
            onSubmit={(e) => {
              e.preventDefault()
              dialogForm.handleSubmit()
            }}
          >
            <FieldGroup>
              {Object.entries(zSchema.shape).map(([k, v], i) => (
                <dialogForm.Field
                  key={k}
                  name={k}
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid

                    // Get field information from registry
                    const meta = zRegistry.get(v)

                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={`${props.name}-form-${k}-create`}>
                          {meta?.label}
                        </FieldLabel>
                        <Input
                          id={`${props.name}-form-${k}-create`}
                          name={field.name}
                          value={(field.state.value as any) ?? ""}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                />
              ))}
            </FieldGroup>
          </form>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="destructive">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" onClick={() => dialogForm.handleSubmit()}>
              <PlusIcon /> Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return {
    AutocompleteCombobox,
  }
}
